/* =========================================================================
   POST /api/landing/lead — THE PUBLIC, UNAUTHENTICATED SUBMIT ENDPOINT.

   The only door into durable storage for a landing application, and the one
   place in this build that accepts input from a stranger. LANDING_BRIEF.md §11
   is normative and its steps are followed, with ONE DELIBERATE REORDERING that
   the intake audit forced and that is justified where it happens:

     0. meter the caller and cap the body    → below (BEFORE the body is read)
     1. validate (Zod, unknown fields rejected)            → `lead-schema.ts`
     2. rate-limit proportionately                         → below
     3. recompute the route SERVER-SIDE                    → `qualification.ts`
     4. freeze the price context                           → `lead-storage.ts`
     5. persist the lead AND its delivery jobs, or neither → `lead-storage.ts`
     6. answer ONLY after the commit                       → below
     7. a retry with the same submission key gets the SAME answer
     8. a failed write is a real retryable error, never a success

   WHY IT IS PUBLIC. A visitor filling in a marketing form has no account and
   cannot be given one; "unauthenticated" is the requirement, not an oversight.
   What stands in for a session is: a strict schema, a proportionate limiter, a
   honeypot, an idempotency key, and a server that recomputes every decision
   that matters. The route reads NO session and calls NO guard.

   WHAT IT NEVER DOES
     - It never trusts a route from the browser. `lead-schema.ts` discards the
       client's preview before this file can see it, and `prepareLandingLead`
       recomputes it from the stored answers (§10: "The server recomputes the
       result. Client previews never unlock a verified booking state").
     - It never logs the application. §11.9: request id, state and
       non-sensitive codes only — see `log()` at the bottom, and note that the
       submission key is NOT logged either: it is a client-chosen string, so
       treating it as safe to print would be a guess about what the client put
       in it.
     - It never answers `saved: true` before the transaction committed, and
       never converts a storage failure into a success.
     - It never repeats the sender's own input back to him. Every failure is
       answered with `reject()` below: one sentence, one stable code, one field
       path, and nothing else. See `safeParseLandingLeadPayload` for why this
       is done here instead of in `handleRoute`.
   ========================================================================= */

import { handleRoute } from "@/lib/auth/guards";
import { ApiError } from "@/lib/api-error";
import {
  authoredError,
  safeParseLandingLeadPayload,
  type LandingRejectionCode,
} from "@/lib/landing/lead-schema";
import { prepareLandingLead, saveLandingLead } from "@/lib/landing/lead-storage";
/* §11.4's `booking_session_if_eligible`. The booking module owns the session —
   it is minted, signed and expired there — and `createBookingSession` is
   exported FOR this route (that file says so at its declaration). It re-reads
   eligibility from the committed row, so this route hands it a lead id and
   nothing else: no route, no email, no decision of its own. */
import { createBookingSession } from "@/lib/landing/booking";
/* ADR-110 — the pages live on the company website, so a browser calls this
   route CROSS-ORIGIN. `withLandingCors` refuses a foreign page before the body
   is read and lets the website read every answer; see `cors.ts`. */
import { landingPreflight, withLandingCors } from "@/lib/landing/cors";

/* ---------------------------------------------------------------------------
   THE BODY SIZE CAP — BEFORE ANYTHING IS PARSED (intake audit (c))
   ---------------------------------------------------------------------------

   THE DEFECT: `await req.json()` read and parsed whatever arrived. A
   20,000,502-byte body was fully buffered and fully parsed before being
   rejected — unauthenticated, unmetered memory and CPU, and the validation it
   then failed happened AFTER all of the expense.

   THE FIX: the declared `Content-Length` is checked first, and then the body is
   read from the stream a chunk at a time and ABANDONED the moment it passes the
   cap, so an unbounded or lying sender is dropped after one chunk instead of
   after twenty megabytes. Nothing is parsed until the whole body is known to
   fit.

   WHY 32 KiB: the largest honest application this schema can accept is about
   two kilobytes — every string field is length-capped in
   `LANDING_LEAD_LIMITS`, the one textarea is capped by the form contract, and
   `price_strings` is capped at twelve lines of 160 characters. 32 KiB is an
   order of magnitude of headroom for a long Arabic note (UTF-8 Arabic costs two
   bytes a character) plus attribution, and still three orders of magnitude
   below what used to be accepted. */
const MAX_BODY_BYTES = 32 * 1024;

type BodyRead =
  | { ok: true; text: string }
  | { ok: false; reason: "too_large" };

async function readCappedBody(req: Request, maxBytes: number): Promise<BodyRead> {
  /* A declared length over the cap is refused without reading a byte. It is a
     HINT — the sender writes it — so it is a shortcut and never the check. */
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return { ok: false, reason: "too_large" };

  const stream = req.body;
  if (stream === null || typeof stream.getReader !== "function") {
    /* No stream to meter (an environment that buffers the body for us). Then
       the only honest thing is to measure what we were handed. */
    const text = await req.text();
    if (Buffer.byteLength(text, "utf8") > maxBytes) return { ok: false, reason: "too_large" };
    return { ok: true, text };
  }

  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value === undefined) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        /* STOP READING. The sender is told nothing about how far he got. */
        await reader.cancel().catch(() => undefined);
        return { ok: false, reason: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    /* A connection that died mid-body is not a payload we can judge; treat it
       as unreadable and let the malformed-body branch answer it. */
    return { ok: true, text: "" };
  }
  return { ok: true, text: Buffer.concat(chunks).toString("utf8") };
}

/* ---------------------------------------------------------------------------
   THE RATE LIMITER — AND WHAT IT HONESTLY DOES NOT DO
   ---------------------------------------------------------------------------

   WHAT IT IS: fixed windows in ONE Node process's memory. A per-client window,
   a per-submission-key window (so one key cannot be hammered), and a global
   budget on real work that sheds the heaviest caller first.

   WHAT THE INTAKE AUDIT PROVED ABOUT THE OLD ARRANGEMENT (finding (b)), and
   what changed:

     THE GLOBAL WINDOW WAS A PUBLIC KILL SWITCH. It was checked FIRST and
     incremented for EVERY request, process-wide, so 241 cheap requests bought
     ten minutes of total lead-capture outage for everybody — repeatable
     indefinitely, and cheaper than almost any other denial-of-service. A brake
     that denies revenue to protect a database has the trade the wrong way
     round.

     SO THE ORDER IS INVERTED. The per-client window is checked FIRST, before
     the body is even read, and the global counter now counts only requests
     that have ALREADY passed the per-client and per-key brakes — that is,
     requests we are about to do real work for. A flood from one caller
     therefore raises the global counter by at most that caller's own limit
     (10), and cannot reach the global ceiling at all.

     AND THE GLOBAL CEILING SHEDS THE ABUSER, NOT THE VISITOR. Above
     `global.limit` the request is refused ONLY if this client has itself made
     more than `global.fairShare` requests in its own window; a visitor who has
     made one is still served. `global.hardLimit` above that is the one true
     last resort — a circuit breaker for the database and the connection pool —
     and it sheds everybody, which is why it is set far higher than any honest
     traffic and why reaching it is an incident rather than a Tuesday.

   WHAT IT DOES NOT PROTECT AGAINST — stated plainly, because a limiter that is
   described as more than it is becomes an excuse not to add the real thing:

     - A DISTRIBUTED FLOOD. THIS IS THE BIG ONE AND IT IS NOT SOLVED HERE. The
       counters live in this process's heap with NO SHARED STORE. Many IPs, or
       one IP through many proxies, defeat the per-client window completely, and
       fair-share shedding then sheds nobody because every caller looks honest.
       A single Node process with no shared store CANNOT stop a distributed
       flood, and nothing below should be read as claiming otherwise.
     - A SPOOFED CLIENT KEY. `x-forwarded-for` is attacker-controlled unless a
       trusted proxy OVERWRITES it; this build does not know whether it is
       behind one, so the key below is the most honest thing available and not a
       verified identity. Rotating that header rotates the per-client window,
       which is the same hole as the one above wearing a different hat. A
       request with no forwarded header at all falls into a single shared
       "unknown" bucket, which in a non-proxied deployment means legitimate
       visitors share one window.
     - MORE THAN ONE INSTANCE. Every process, container, serverless invocation
       and cold start has its OWN counters, so the effective limit is this limit
       times the number of live instances, and a platform that recycles the
       process resets it.
     - A SLOW DRIP. Plausible submissions arriving under the limit are not
       filtered at all. Nothing here distinguishes a real application from a
       patient script; the honeypot catches careless bots and no more.

   WHAT IT DOES GENUINELY DO, after the change: it bounds the work ONE client
   key can cause (including the work of being rejected — malformed bodies,
   oversized bodies and failed validation are all counted against the caller
   now, because the per-client window is incremented before any of them are
   judged), and it keeps a single caller from denying the endpoint to everybody
   else. It is NOT a WAF, NOT a bot defence and NOT a substitute for one. If
   abuse is observed, the next step is an edge/WAF rule or a shared-store
   limiter — §10's own words about OTP apply here too: add the heavier control
   when demonstrated abuse warrants it.
   --------------------------------------------------------------------------- */

interface Window {
  count: number;
  resetAt: number;
}

const WINDOWS = new Map<string, Window>();
const MAX_TRACKED_KEYS = 20_000;

export const RATE_LIMITS = {
  /** one client, ten minutes — the PRIMARY brake, and the first one checked */
  client: { limit: 10, windowMs: 600_000 },
  /** one submission key, one minute — a legitimate retry loop fits easily */
  submissionKey: { limit: 6, windowMs: 60_000 },
  /** The whole process, ten minutes, counting only work that got past the two
   *  brakes above. `limit` is the soft ceiling: past it, a caller over
   *  `fairShare` is shed and an occasional visitor is not. `hardLimit` is the
   *  database circuit breaker and sheds everybody. */
  global: { limit: 240, fairShare: 2, hardLimit: 1_200, windowMs: 600_000 },
} as const;

/** Count this request in `key`'s window and report where that leaves it. The
 *  caller decides what the count MEANS, because the global rule needs the
 *  per-client count as well as its own. */
function hit(key: string, windowMs: number, now: number): { count: number; retryAfterSeconds: number } {
  const current = WINDOWS.get(key);
  if (current === undefined || current.resetAt <= now) {
    /* Cheap guard against unbounded growth: when the map is large, drop
       everything already expired. A limiter must not become the leak. */
    if (WINDOWS.size > MAX_TRACKED_KEYS) {
      for (const [k, w] of WINDOWS) if (w.resetAt <= now) WINDOWS.delete(k);
    }
    WINDOWS.set(key, { count: 1, resetAt: now + windowMs });
    return { count: 1, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  current.count += 1;
  return { count: current.count, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) };
}

/** The most honest client key available here. See the limiter's note: this is
 *  a hint, not an identity. */
function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first !== undefined && first.length > 0) return first.slice(0, 64);
  const real = req.headers.get("x-real-ip")?.trim();
  if (real !== undefined && real.length > 0) return real.slice(0, 64);
  return "unknown";
}

/** TEST SEAM. The windows are process-global by design, which would make two
 *  tests in one file interfere; this clears them. Not called by the route. */
export function resetLandingRateLimiter(): void {
  WINDOWS.clear();
}

/* ---------------------------------------------------------------------------
   LOGGING (§11.9)
   --------------------------------------------------------------------------- */

/** One structured line: a server-minted request id, the state, and codes that
 *  are facts about the SYSTEM. No name, company, number, address, note, price
 *  string or submission key is ever an argument to this function. */
function log(fields: Record<string, string | number | boolean | null>): void {
  console.info(`[landing-lead] ${JSON.stringify({ evt: "submit", ...fields })}`);
}

const JSON_HEADERS = { "Cache-Control": "no-store" } as const;

/* ---------------------------------------------------------------------------
   THE ONE SHAPE EVERY FAILURE IS ANSWERED IN (intake audit (f))
   ---------------------------------------------------------------------------

   `error` is the one sentence, in the page's language, and it is the key the
   thank-you screen already reads (`errorMessageOf` in `OutcomePanel.tsx`).
   `code` is stable and machine-readable. `field` names the input to fix, and is
   omitted when there is not one.

   WHAT IS NOT IN IT: the submitted value, the sender's own key names, the Zod
   issue array, the accepted enum values, or anything else that would help
   somebody map this schema from the outside. Building it HERE is what keeps
   `handleRoute` — shared by about forty authenticated endpoints — untouched. */
type RejectionCode = LandingRejectionCode | "malformed_body" | "payload_too_large" | "replay_conflict";

function reject(
  status: number,
  code: RejectionCode,
  message: string,
  field: string | null = null,
): Response {
  return Response.json(
    field === null ? { error: message, code } : { error: message, code, field },
    { status, headers: JSON_HEADERS },
  );
}

function throttled(retryAfterSeconds: number): Response {
  /* 429 built here rather than thrown, because a throttle without a
     Retry-After leaves a retrying client guessing. */
  return Response.json(
    { error: "Too many requests. Please try again shortly.", code: "rate_limited", retry_after: retryAfterSeconds },
    { status: 429, headers: { ...JSON_HEADERS, "Retry-After": String(retryAfterSeconds) } },
  );
}

/* ---------------------------------------------------------------------------
   THE HANDLER
   --------------------------------------------------------------------------- */

const submit = handleRoute(async (req: Request) => {
  const requestId = crypto.randomUUID();
  const now = Date.now();

  /* --- step 0a: METER THE CALLER, BEFORE READING ANYTHING ----------------
     This runs ahead of §11's step 1 on purpose, and the limiter's note above
     says why: validation is cheap but not free, reading a body is neither, and
     the old order meant a flood of malformed or oversized bodies was never
     counted against anybody. Everything this request costs from here on is
     already attributed to a client key. */
  const client = clientKey(req);
  const clientWindow = hit(`client:${client}`, RATE_LIMITS.client.windowMs, now);
  if (clientWindow.count > RATE_LIMITS.client.limit) {
    log({ request_id: requestId, state: "throttled", code: "rate_limited_client" });
    return throttled(clientWindow.retryAfterSeconds);
  }

  /* --- step 0b: CAP THE BODY, BEFORE PARSING IT -------------------------- */
  const read = await readCappedBody(req, MAX_BODY_BYTES);
  if (!read.ok) {
    log({ request_id: requestId, state: "rejected", code: "payload_too_large", bytes_cap: MAX_BODY_BYTES });
    /* 413, not 400: the sender can fix this one by sending less, and the
       distinction is what makes a misbehaving client diagnosable.

       ARABIC, because the body was never read and so the offer — which is what
       decides the page's language — is not known. `localeForOffer` falls back
       to "ar" for the same reason: two of the three pages are Arabic. */
    return reject(413, "payload_too_large", authoredError("too_large", "ar"));
  }

  /* --- step 1: VALIDATE -------------------------------------------------- */
  let body: unknown;
  try {
    body = JSON.parse(read.text);
  } catch {
    log({ request_id: requestId, state: "rejected", code: "malformed_body" });
    return reject(400, "malformed_body", "Invalid request body");
  }

  /* `safeParse`, NOT a throw: a ZodError reaching `handleRoute` would be
     answered with the whole issues array, which echoes the sender's input and
     lists this schema's enum values (finding (f)). The rejection that comes
     back carries one approved sentence in the page's own language, one stable
     code and one field path. */
  const parsed = safeParseLandingLeadPayload(body);
  if (!parsed.ok) {
    log({
      request_id: requestId,
      state: "rejected",
      code: parsed.rejection.code,
      field: parsed.rejection.field,
    });
    return reject(400, parsed.rejection.code, parsed.rejection.message, parsed.rejection.field);
  }
  const { payload, locale } = parsed;

  /* --- step 2: THE REMAINING WINDOWS ------------------------------------- */
  const keyWindow = hit(
    `submission:${payload.submission_key}`,
    RATE_LIMITS.submissionKey.windowMs,
    now,
  );
  if (keyWindow.count > RATE_LIMITS.submissionKey.limit) {
    log({ request_id: requestId, state: "throttled", code: "rate_limited_submission_key" });
    return throttled(keyWindow.retryAfterSeconds);
  }

  /* THE GLOBAL BUDGET, counted only now — i.e. only for requests that passed
     both brakes above and are about to cost a connection, a read and a
     transaction. That is what makes it a budget on WORK rather than a switch
     any caller can flip. */
  const globalWindow = hit("global", RATE_LIMITS.global.windowMs, now);
  if (globalWindow.count > RATE_LIMITS.global.hardLimit) {
    /* THE LAST RESORT. Everybody is shed, including honest visitors, because
       the alternative is a database nobody can reach. */
    log({ request_id: requestId, state: "throttled", code: "rate_limited_global_hard" });
    return throttled(globalWindow.retryAfterSeconds);
  }
  if (
    globalWindow.count > RATE_LIMITS.global.limit &&
    clientWindow.count > RATE_LIMITS.global.fairShare
  ) {
    /* Over the soft ceiling: shed the callers who are over their fair share and
       serve the ones who are not. A visitor on his first or second request of
       the window still gets through. */
    log({ request_id: requestId, state: "throttled", code: "rate_limited_global_fair_share" });
    return throttled(globalWindow.retryAfterSeconds);
  }

  /* --- steps 3 and 4: RECOMPUTE THE ROUTE, FREEZE THE PRICE -------------- */
  const prepared = prepareLandingLead(payload);

  /* --- step 5: PERSIST, BOTH OR NEITHER ---------------------------------- */
  let saved;
  try {
    saved = await saveLandingLead(payload, prepared);
  } catch (err) {
    /* §11.7 — A REAL RETRYABLE ERROR, NEVER A SUCCESS. The cause is logged as
       a code; the application is not logged at all, and nothing is written. The
       client keeps the visitor's answers on the page (they are in memory only,
       §11.8) and may retry with the SAME submission key. */
    log({
      request_id: requestId,
      state: "storage_failed",
      offer: payload.offer,
      code: err instanceof ApiError ? `api_error_${err.status}` : "storage_unavailable",
    });
    if (err instanceof ApiError) throw err;
    throw new ApiError(503, "Could not save your request. Please try again.");
  }

  /* --- step 5b: A REPLAY THAT IS NOT THE APPLICANT (intake audit (d)) -----

     THE DEFECT: a submission key is a client-chosen string, and knowing one was
     enough to be answered as its applicant — with the lead id, the route, and a
     FRESHLY MINTED booking session whose exchange discloses the applicant's
     name and e-mail in the embed URL and the prefill. With an old floor of
     eight characters and a guessable browser fallback, that was a capability
     anybody could go looking for, and `replayed: true` told him when he had
     found one.

     THE REPLAY RULES NOW, and why each one:

       1. A REPLAY MUST CARRY THE APPLICANT'S OWN CONTACT DETAILS. The body of a
          genuine retry is the same body — the form re-posts every answer — so
          the honest visitor passes this with nothing extra to do, while a
          stranger holding only the key cannot, because he would have to supply
          the very name, number and e-mail the answer could disclose. This is
          not a password; it is the plain observation that there is nothing left
          to leak to somebody who already has it.
       2. A REPLAY THAT FAILS RULE 1 IS ANSWERED 409 AND TOLD NOTHING. No lead
          id, no route, no reason, no `replayed` flag, no booking — and nothing
          is written, because the row already exists and is untouched.
       3. NO REPLAY GETS A BOOKING SESSION, not even a verified one. A session
          is minted once, on the commit, for the response that reports it.
          REPORTED COST, because it is real: a visitor whose first answer was
          lost in transit retries, is correctly told his application is saved,
          and is shown the manual WhatsApp path instead of the calendar. That is
          the approved fallback for every non-booking route, so he is answered
          and followed up either way; the alternative — minting sessions on
          demand for anybody who repeats a key — is the hole itself.
       4. EVERYTHING ELSE STAYS IDEMPOTENT. Same row, same delivery job, same
          lead id, same route, same reason (§11.1). One application.

     ABOUT THE EXISTENCE ORACLE, honestly: a 409 still distinguishes a key that
     has been used from one that has not. That is now ALL it distinguishes — the
     answer carries nothing about whom, and no capability — and the alternative
     of inventing a cheerful response for a stranger would mean answering
     `saved: true` to a request that saved nothing, which §11.7 forbids more
     strongly than it worries about a used-token probe. */
  if (saved.replayed && !saved.contact_matches) {
    log({ request_id: requestId, state: "replay_refused", code: "submission_key_conflict" });
    return reject(409, "replay_conflict", authoredError("replay_conflict", locale));
  }

  /* --- step 6: ANSWER, AFTER THE COMMIT ---------------------------------- */

  /* THE BOOKING SESSION, AFTER THE COMMIT AND NEVER BEFORE. §12: "Load the
     calendar only after the server confirms a saved qualified lead", and
     §11.4's response field is `booking_session_if_eligible` — so the session is
     minted here, from the lead id alone, by the module that owns it.
     `createBookingSession` re-reads eligibility from the committed row and
     answers null when a calendar may not be offered, which is a normal outcome
     of a successful submission.

     IT CANNOT FAIL THE SUBMISSION. The application is already durably stored;
     turning a booking problem (an unset signing secret, a provider decision we
     have not made) into a 5xx would tell the visitor his answers were lost when
     they were not, and would invite him to submit them again. So a throw here
     is caught, logged as a code, and answered as `booking: null` — the
     thank-you screen simply shows the manual path. */
  let booking: { token: string; expires_at: string } | null = null;
  let bookingCode: string | null = null;
  if (saved.replayed) {
    /* Rule 3 above: minted once, on the commit, and never again. */
    bookingCode = "replay_no_new_session";
  } else {
    try {
      const session = await createBookingSession(saved.lead_id);
      booking =
        session === null
          ? null
          : { token: session.token, expires_at: session.expiresAt.toISOString() };
      if (session === null) bookingCode = "not_eligible";
    } catch (err) {
      bookingCode = err instanceof ApiError ? `unavailable_${err.status}` : "unavailable";
    }
  }

  log({
    request_id: requestId,
    state: saved.replayed ? "replayed" : "saved",
    offer: payload.offer,
    market: payload.market,
    lead_id: saved.lead_id,
    route: saved.route,
    reason: saved.reason,
    locale,
    delivery_jobs: saved.delivery_jobs,
    booking: booking === null ? (bookingCode ?? "none") : "session",
  });

  return Response.json(
    {
      saved: true,
      lead_id: saved.lead_id,
      route: saved.route,
      reason: saved.reason,
      /* step 7's visible half: a replay is answered with the FIRST attempt's
         id, route and reason, and says so. */
      replayed: saved.replayed,
      /* `booking_session_if_eligible` (§11.4), under the name the thank-you
         screen reads. Null means "no calendar for this application" — not an
         error, and never a reason to doubt `saved: true`. */
      booking,
      request_id: requestId,
    },
    { status: saved.replayed ? 200 : 201, headers: JSON_HEADERS },
  );
});

export const POST = withLandingCors(submit);
export const OPTIONS = landingPreflight;
