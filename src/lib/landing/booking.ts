/* THE BOOKING LAYER for the ByteForce landing pages (LANDING_BRIEF.md §12).

   ONE SENTENCE OF CONTRACT, and everything here exists to keep it:
   a booking is CONFIRMED only by evidence this server verified itself. A
   message from a browser is not evidence. A row on somebody's calendar is not
   evidence. A webhook body with no verifiable signature is not evidence.

   WHY THAT IS A STRUCTURAL PROPERTY AND NOT A PROMISE. `bookingStatus:
   "confirmed"` is written in exactly one private function, `writeConfirmed`,
   and it cannot be called without a `VerifiedBookingEvidence` value. That type
   is branded with a symbol this module never exports, so no caller outside
   this file can construct one; the only two constructors are
   `verifyWebhookSignature` (which returns null when the signing key is unset)
   and `verifyViaProviderApi` (which returns null when the API token is unset).
   `writeConfirmed` ALSO re-asks the credential accessors at write time, so the
   compile-time lock has a runtime lock behind it. On this machine neither
   credential is set, so `confirmed` is unreachable — and
   `booking.integration.test.ts` asserts that directly, because it is the claim
   the founder is relying on.

   WHAT IS VERIFIED AND WHAT IS NOT. The provider is Calendly. The event URL and
   its brand colours are the founder's own (brief §4, 13 October 2026). Nobody
   has yet inspected the live event, the account plan or the webhook signature
   header against the current vendor documentation — the brief says so in §19
   and forbids pretending otherwise. So:
     * VERIFIED by documentation that has been read: the `name` and `email`
       prefill query parameters.
     * UNVERIFIED, and therefore NOT SENT: the custom-question parameters
       `a1`..`a4`. The brief is explicit — "Do not assume a1 to a4 still match:
       verify actual event questions and test the live mapping." They are listed
       below so the mapping work is visible, and `bookingPrefill()` returns them
       as a separate, empty, clearly-labelled bag.
     * UNVERIFIED: the exact spelling of the signature header, the tracking
       parameter that carries the correlation ref back, and the webhook payload
       shape. Each is isolated behind one named constant or one Zod schema, so
       confirming it is an edit in one place.

   NO NEW DEPENDENCY. HMAC, random bytes and timing-safe compare come from
   node:crypto, which `src/lib/services/users.ts` already uses for the
   impersonation token — this file follows that token's shape deliberately. */

import { createHmac, randomUUID, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { ApiError } from "@/lib/api-error";
import { db } from "@/lib/db";
import { TIME_ZONE } from "@/lib/datetime";

/* ========================================================================== */
/* CONFIGURATION — the founder-supplied event, and the hosts we will talk to.  */
/* ========================================================================== */

export const BOOKING_PROVIDER = "calendly" as const;

/** The founder's event URL, with HIS brand colour configuration, exactly as
    supplied on 13 October 2026 (brief §4). `text_color=231f20` is the ink and
    `primary_color=f15c24` the orange — the same pair the contrast rule picks,
    so the provider's own buttons come out orange-on-ink rather than the
    white-on-orange that fails AA at 3.34:1.

    It is a PUBLIC scheduling URL. The brief insists this be described honestly:
    the embed necessarily exposes it, so it is friction reduction, not access
    control. The gate is that `confirmed` needs server verification. */
export const BOOKING_EVENT_URL =
  "https://calendly.com/byteforce/30min?text_color=231f20&primary_color=f15c24";

/** The exact origin a `postMessage` from the embed must have, and the only
    origin the iframe may be sourced from (brief §12: "validate the exact origin
    and expected iframe source"). Handed to the page in the booking config so
    there is ONE spelling of it. */
export const BOOKING_EMBED_ORIGIN = "https://calendly.com";

/** The provider's own widget script. One embed per page (brief §12). */
export const BOOKING_WIDGET_SCRIPT_URL = "https://assets.calendly.com/assets/external/widget.js";

/** The authenticated API origin. Nothing is ever fetched from anywhere else;
    see `providerApiUrl`. */
export const BOOKING_API_ORIGIN = "https://api.calendly.com";

/** The ONLY hosts a provider-supplied URI may name. A webhook body is attacker
    input until proved otherwise, and its `uri` fields are URLs — so every one
    of them goes through `parseProviderUri`, which checks the host against this
    list by EXACT equality. Not `endsWith(".calendly.com")`: that admits
    `calendly.com.evil.test`, which is the whole trick. */
export const PROVIDER_URI_HOSTS: readonly string[] = ["api.calendly.com", "calendly.com"];

/** Scope of the call, for the page's copy. 30 minutes is the brief's figure. */
export const BOOKING_DURATION_MINUTES = 30;

/** Brief §12, "Proposed availability, inherited from the plan" — and the brief
    labels it precisely: "configuration inputs to confirm, not hardcoded
    assumptions about the calendar." The real availability lives in the provider
    account and NOTHING here enforces or re-states it to a visitor. This object
    exists so the owner has one place to compare against what the account
    actually says. `confirmed: false` until somebody has looked. */
export const PROPOSED_AVAILABILITY = {
  confirmed: false,
  timeZone: TIME_ZONE,
  durationMinutes: 30,
  bufferMinutes: 15,
  windows: [
    { days: ["sunday", "tuesday"], from: "15:00", to: "19:00" },
    { days: ["monday", "wednesday"], from: "10:00", to: "14:00" },
  ],
  minimumNoticeHours: 3,
  bookingWindowDays: 7,
} as const;

/** The team's own availability zone. Imported from datetime.ts rather than
    spelled again — ADR-068's rule, and the brief's "avoid hardcoded UTC offsets
    across date changes". */
export const TEAM_TIME_ZONE = TIME_ZONE;

/* ========================================================================== */
/* CREDENTIALS — named accessors, read at CALL TIME, null today.              */
/* ========================================================================== */

/** THE VARIABLES THE OWNER MUST SET. Named here so the launch note can quote
    them and so no call site spells one wrong. Nothing in this file reads a
    `.env` FILE; it reads `process.env` at call time, the convention
    `src/lib/services/push/config.ts` set (never at module load, never at build
    time, never `NEXT_PUBLIC_`). No value is ever logged or returned to a
    browser — only the boolean "is it set". */
export const BOOKING_ENV = {
  /** Webhook signing key from the provider's webhook subscription. Until this
      is set, `POST /api/landing/booking/webhook` refuses EVERY request with 503
      and reads no body at all. */
  webhookSigningKey: "LANDING_CALENDLY_WEBHOOK_SIGNING_KEY",
  /** Personal/organization API token for authenticated reconciliation. Until
      this is set, the verify route reports not-configured and leaves the lead
      pending. */
  apiToken: "LANDING_CALENDLY_API_TOKEN",
  /** The scheduling event type URI the landing pages book. A verified signature
      proves the message came from the provider; THIS proves it is OUR event and
      not another event in the same account (brief §12: "Validate ... event
      type/account"). Without it nothing is ever confirmed. */
  eventTypeUri: "LANDING_CALENDLY_EVENT_TYPE_URI",
  /** The organization URI the event must belong to. Second half of the same
      check; optional when the event type URI is pinned, required by nothing
      else. */
  organizationUri: "LANDING_CALENDLY_ORGANIZATION_URI",
  /** Optional dedicated secret for the booking session token. Falls back to
      `AUTH_SECRET`, which this application already requires. */
  sessionSecret: "LANDING_BOOKING_SESSION_SECRET",
} as const;

function envValue(name: string): string {
  return (process.env[name] ?? "").trim();
}

/** The webhook signing key, or null. THE feature switch for the receiver. */
export function bookingWebhookSigningKey(): string | null {
  return envValue(BOOKING_ENV.webhookSigningKey) || null;
}

/** The authenticated API token, or null. THE feature switch for reconciliation. */
export function bookingApiToken(): string | null {
  return envValue(BOOKING_ENV.apiToken) || null;
}

/** The event type URI the booking must belong to, or null. */
export function bookingEventTypeUri(): string | null {
  return envValue(BOOKING_ENV.eventTypeUri) || null;
}

/** The organization URI the booking must belong to, or null (not required). */
export function bookingOrganizationUri(): string | null {
  return envValue(BOOKING_ENV.organizationUri) || null;
}

/** Can this server verify a booking AT ALL? Both channels need the event-type
    pin as well as their own credential: a signature proves WHO sent the
    message, the pin proves WHICH event it is about, and confirming without
    both would be confirming a booking that might belong to a different
    calendar in the same account. */
export function bookingVerificationConfigured(): boolean {
  if (!bookingEventTypeUri()) return false;
  return Boolean(bookingWebhookSigningKey() || bookingApiToken());
}

/** A one-line, safe-to-serve description of what is wired. Contains no values. */
export function bookingVerificationStatus(): {
  configured: boolean;
  webhookSigningKey: boolean;
  apiToken: boolean;
  eventTypePinned: boolean;
  organizationPinned: boolean;
  missing: string[];
} {
  const webhook = Boolean(bookingWebhookSigningKey());
  const api = Boolean(bookingApiToken());
  const eventType = Boolean(bookingEventTypeUri());
  const missing: string[] = [];
  if (!webhook) missing.push(BOOKING_ENV.webhookSigningKey);
  if (!api) missing.push(BOOKING_ENV.apiToken);
  if (!eventType) missing.push(BOOKING_ENV.eventTypeUri);
  return {
    configured: bookingVerificationConfigured(),
    webhookSigningKey: webhook,
    apiToken: api,
    eventTypePinned: eventType,
    organizationPinned: Boolean(bookingOrganizationUri()),
    missing,
  };
}

/* The session secret is NOT a launch input: a landing page that cannot hand out
   a booking session is a landing page with no calendar, so this falls back to
   `AUTH_SECRET` — already mandatory for this application (users.ts throws 500
   without it) and already the key behind the impersonation token. A dedicated
   variable is accepted for the operator who would rather rotate the two
   separately. */
function sessionSecret(): string {
  const secret = envValue(BOOKING_ENV.sessionSecret) || envValue("AUTH_SECRET");
  if (!secret) {
    throw new ApiError(500, `${BOOKING_ENV.sessionSecret} or AUTH_SECRET is not configured`);
  }
  return secret;
}

/* Domain separation: every HMAC in this file is keyed by the same secret, so
   each one labels what it is signing. Without the label, a session token's
   signature and a correlation ref's signature would be interchangeable
   strings. */
function hmac(label: string, payload: string): string {
  return createHmac("sha256", sessionSecret()).update(`${label}\u0000${payload}`).digest("base64url");
}

function constantTimeEquals(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/* ========================================================================== */
/* THE BOOKING SESSION — expiring, opaque, tied to the saved lead.            */
/* ========================================================================== */

/** THIRTY MINUTES, and here is the reasoning rather than a round number.

    The token's whole life is one sitting: the thank-you screen appears, the
    visitor reads the qualified copy, the embed loads, he picks a day and a
    time, and he fills the provider's own form. On a slow Egyptian mobile
    connection, with V04 playing and a second person being asked "is Tuesday
    ok?", that is minutes, not seconds — five would strand real people, and an
    hour buys nothing, because:

      * it is not the authorization. Eligibility is RE-READ from the database
        when the token is exchanged (`exchangeBookingSession`), so a long-lived
        token cannot outlive a route the reviewer changed.
      * the damage a leaked token can do is bounded to "somebody else can see
        which public Calendly URL to open", which is public anyway.
      * what the expiry actually buys is that a token pasted into a chat, a
        screenshot, a support ticket or a log line is dead before anybody gets
        round to it.

    Thirty minutes is the longest window that is still clearly "this sitting".
    The browser is told `expiresAt` so it can re-request rather than fail. A
    re-POST of the same submission (same `submissionKey`) is idempotent and
    returns a FRESH session, which is the recovery path for a visitor who came
    back an hour later. */
export const BOOKING_SESSION_TTL_MS = 30 * 60 * 1000;

const SESSION_LABEL = "landing-booking-session:v1";
const SESSION_VERSION = "v1";

export type BookingSessionRejection = "malformed" | "bad_signature" | "expired";

/** Mint the opaque token. PURE — no database, no clock beyond the one passed
    in, so the token layer is unit-testable on its own.

    SHAPE: `v1.<base64url(leadId.nonce.expiry)>.<hmac>`. The payload is encoded
    rather than printed, so nothing in the string invites a reader to edit it —
    but let us be exact about what that is worth: base64url is ENCODING, not
    encryption, and the lead id is recoverable from it. That is fine and
    deliberate. The lead id is not a secret (brief §11.4 returns it to the
    browser as `lead_id`), and the security property is the HMAC plus the
    expiry, not the obscurity. What the token carries is a lead id, a random
    nonce and a deadline — NO name, NO email, NO WhatsApp number, NO company,
    no route and no price. There is nothing in it to leak.

    The nonce makes two tokens for the same lead differ, so one cannot be
    mistaken for a stable identifier and cached by anything. */
export function mintBookingSessionToken(leadId: string, now: Date = new Date()): string {
  const expiresAt = now.getTime() + BOOKING_SESSION_TTL_MS;
  const nonce = randomBytes(12).toString("base64url");
  const payload = `${leadId}.${nonce}.${expiresAt}`;
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return `${SESSION_VERSION}.${encoded}.${hmac(SESSION_LABEL, payload)}`;
}

/** Read a token back. PURE. Returns the lead id it names, or a reason code —
    never throws, and never tells the caller anything a log may not carry
    (brief §11.9: "non-sensitive error codes").

    The signature is checked BEFORE the expiry. A tampered token must not be
    able to report itself merely "expired" and so hint that its signature would
    otherwise have passed. */
export function readBookingSessionToken(
  token: string,
  now: Date = new Date(),
): { ok: true; leadId: string; expiresAt: Date } | { ok: false; reason: BookingSessionRejection } {
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== SESSION_VERSION) return { ok: false, reason: "malformed" };
  const [, encoded, signature] = parts as [string, string, string];
  let payload: string;
  try {
    payload = Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return { ok: false, reason: "malformed" };
  }
  /* re-encode and compare: base64url has several spellings of the same bytes
     (padding, stray characters), and accepting an alternative spelling would
     accept a string whose signature was computed over the canonical one. */
  if (Buffer.from(payload, "utf8").toString("base64url") !== encoded) {
    return { ok: false, reason: "malformed" };
  }
  if (!constantTimeEquals(signature, hmac(SESSION_LABEL, payload))) {
    return { ok: false, reason: "bad_signature" };
  }
  const fields = payload.split(".");
  if (fields.length !== 3) return { ok: false, reason: "malformed" };
  const [leadId, , expiry] = fields as [string, string, string];
  const expiresAt = Number(expiry);
  if (!leadId || !Number.isFinite(expiresAt)) return { ok: false, reason: "malformed" };
  if (expiresAt <= now.getTime()) return { ok: false, reason: "expired" };
  return { ok: true, leadId, expiresAt: new Date(expiresAt) };
}

export type BookingEligibility =
  | { eligible: true }
  | { eligible: false; reason: "not_found" | "not_qualified" | "already_booked" };

/** THE ONLY ROUTES A BOOKING MAY BE CONFIRMED UNDER, in one place, because the
    question is asked in three of them: when a calendar is handed out, when a
    browser reports a booking, and - the one that was missing - when a VERIFIED
    event is about to write `confirmed`.

    Brief §12: "Never report them as qualified solely because they exist on the
    calendar." A lead the server routed `not_fit`, `later` or `manual_review`,
    and a lead a REVIEWER has since downgraded, is not a qualified opportunity
    merely because somebody took a slot - so its booking goes to `unmatched`
    for a human instead of to `confirmed`. `routeSource` is deliberately not
    part of the test: a reviewer who corrects a lead UP to qualified has made an
    audited server-side decision, and a reviewer who moves it down has made the
    same kind of decision in the other direction. Only the CURRENT route counts,
    and it is re-read from the database at the moment of the write. */
export const CONFIRMABLE_ROUTES: readonly string[] = ["qualified"];

/** Does this route still allow a confirmed booking? PURE, so the rule itself is
    unit-testable without a database. */
export function routeAllowsConfirmation(route: string | null | undefined): boolean {
  return typeof route === "string" && CONFIRMABLE_ROUTES.includes(route);
}

/** IS THIS LEAD ALLOWED A CALENDAR? Read from the database, every time.

    `route === "qualified"` is the whole test, and the point is WHERE the value
    comes from: `LandingLead.route` is written only by the server's own
    `qualify()` at submission or by an audited reviewer correction. A route
    posted by the page is never stored (the column's own comment says so), so
    "the server routed him qualified" and "this column says qualified" are the
    same fact. `routeSource` is deliberately NOT part of the test: a reviewer
    who corrects a lead to qualified has made a server-side, audited decision,
    and refusing him a calendar would make the review screen useless.

    `already_booked` is not a denial so much as a redirect: a lead whose
    booking is CONFIRMED must reschedule through the provider's own link, or we
    would be handing him a second fresh booking and counting two opportunities
    for one call — the exact mistake brief §12 warns about. Every other booking
    status (none, pending_verification, canceled, unmatched) may book. */
export async function bookingEligibility(leadId: string): Promise<BookingEligibility> {
  const lead = await db.landingLead.findUnique({
    where: { id: leadId },
    select: { route: true, bookingStatus: true },
  });
  if (!lead) return { eligible: false, reason: "not_found" };
  if (!routeAllowsConfirmation(lead.route)) return { eligible: false, reason: "not_qualified" };
  if (lead.bookingStatus === "confirmed") return { eligible: false, reason: "already_booked" };
  return { eligible: true };
}

export type BookingSession = { token: string; expiresAt: Date };

/** Hand a booking session to a saved lead, or null if it may not have one.

    EXPORTED FOR THE LEAD-INTAKE ROUTE (brief §11.4: the submit response is
    `{ saved: true, lead_id, route, booking_session_if_eligible }`). That route
    belongs to another agent; it calls this AFTER its transaction has committed,
    and `null` is its "no calendar" answer. Null rather than a thrown error,
    because an ineligible lead is a normal outcome of a successful submission,
    not a failure of one. */
export async function createBookingSession(leadId: string): Promise<BookingSession | null> {
  const eligibility = await bookingEligibility(leadId);
  if (!eligibility.eligible) return null;
  const now = new Date();
  return {
    token: mintBookingSessionToken(leadId, now),
    expiresAt: new Date(now.getTime() + BOOKING_SESSION_TTL_MS),
  };
}

/* ========================================================================== */
/* PREFILL — what is documented, and what nobody has looked at yet.           */
/* ========================================================================== */

/** The prefill parameters this build is willing to send, because the provider
    documents them as stable for any event. */
export const VERIFIED_PREFILL_PARAMS = ["name", "email"] as const;

/** The custom-question parameters this build DELIBERATELY DOES NOT SEND.

    Brief §12, verbatim: "Do not assume `a1` to `a4` still match: verify actual
    event questions and test the live mapping." Nobody has opened the live
    event. `a1` is the FIRST custom question in the event's own order — not a
    named field — so if the founder has since added, removed or reordered a
    question, a confident mapping writes the WhatsApp number into "What is your
    company?" and the sales team reads a lie off its own screen. An empty
    custom-question bag costs the visitor fifteen seconds of typing; a wrong one
    costs a call.

    WHAT HAS TO HAPPEN TO PROMOTE THESE: open the event in the provider's
    dashboard, list its questions in order, and confirm each position against
    the live form. Then map them here and test one real booking. */
export const UNVERIFIED_PREFILL_PARAMS = ["a1", "a2", "a3", "a4"] as const;

export type BookingPrefill = {
  /** Sent. Documented parameters. */
  verified: { name: string; email: string | null };
  /** NOT sent. Present so the page can say "two questions to answer" instead of
      silently expecting a prefilled form. */
  unverified: {
    customQuestionParams: readonly string[];
    mapped: null;
    reason: string;
  };
};

const UNVERIFIED_PREFILL_REASON =
  "Custom question mapping (a1..a4) is UNVERIFIED: the live event's questions have not been " +
  "inspected, so positional parameters are not sent. Brief §12.";

export function bookingPrefill(lead: { name: string; email: string | null }): BookingPrefill {
  return {
    verified: { name: lead.name, email: lead.email ?? null },
    unverified: {
      customQuestionParams: UNVERIFIED_PREFILL_PARAMS,
      mapped: null,
      reason: UNVERIFIED_PREFILL_REASON,
    },
  };
}

/** The event URL with prefill applied, for the iframe's `data-url`.

    Contact data in THIS url is unavoidable and is what prefill means; brief
    §12's rule is about the MAIN PAGE url, which never carries it. An empty or
    missing value is omitted rather than sent blank, so the provider's own form
    validation still asks for it. */
export function bookingEmbedUrl(lead: { name: string; email: string | null }): string {
  const url = new URL(BOOKING_EVENT_URL);
  const name = lead.name.trim();
  const email = (lead.email ?? "").trim();
  if (name) url.searchParams.set("name", name);
  if (email) url.searchParams.set("email", email);
  return url.toString();
}

/* ---------------------------------------------------------------------------
   THE CORRELATION REF — how a booking finds its lead without carrying its id.

   Brief §13: "Keep source attribution separate from the booking correlation
   token. Do not overwrite `utm_content` with a lead ID." So the ref is its own
   value in its own parameter, and it is NOT the lead id: it is a truncated HMAC
   of it. Stable (a retry produces the same ref, so a reschedule still matches),
   opaque (it names nobody), and one-way (a visitor who reads it out of the
   iframe url learns nothing and cannot forge one for another lead).

   WHICH PARAMETER CARRIES IT IS UNVERIFIED. The provider's documented tracking
   bag has a fixed set of keys, and whether this account's plan echoes any of
   them back inside the webhook payload has not been checked. So the ref is
   computed, named in the booking config, and NOT appended to the embed url by
   default — and the matcher never depends on it: see `matchBookingToLead`,
   where a ref is one of three ways in and the weak ways end in review.
--------------------------------------------------------------------------- */

const CORRELATION_LABEL = "landing-booking-ref:v1";

/** The parameter the ref would travel in, once somebody confirms the account
    echoes it. Marked unverified in the config handed to the page. */
export const BOOKING_CORRELATION_PARAM = "salesforce_uuid";

export function bookingCorrelationRef(leadId: string): string {
  return hmac(CORRELATION_LABEL, leadId).slice(0, 32);
}

/** Does this ref belong to this lead? Constant-time, so a ref cannot be
    guessed character by character. */
export function correlationRefMatches(leadId: string, ref: string): boolean {
  return constantTimeEquals(ref, bookingCorrelationRef(leadId));
}

/* ========================================================================== */
/* THE BOOKING CONFIGURATION the session route hands back.                    */
/* ========================================================================== */

export type BookingConfig = {
  provider: typeof BOOKING_PROVIDER;
  leadId: string;
  /** `data-url` for the single inline widget. */
  embedUrl: string;
  /** The ONLY origin a postMessage may come from, and the only iframe source. */
  embedOrigin: string;
  widgetScriptUrl: string;
  durationMinutes: number;
  teamTimeZone: string;
  prefill: BookingPrefill;
  correlation: {
    ref: string;
    parameter: string;
    verified: false;
    reason: string;
  };
  /** Honest state of the server's ability to confirm anything, so the page
      shows the "we are checking the booking confirmation" copy rather than a
      confirmation it cannot back up. */
  verification: ReturnType<typeof bookingVerificationStatus>;
  sessionExpiresAt: string;
};

const CORRELATION_UNVERIFIED_REASON =
  "The tracking parameter that would carry this ref back in the webhook payload has not been " +
  "verified against the live account plan, so it is not appended to the embed URL. Matching " +
  "falls back to provider ids, and a weak match goes to review. Brief §12/§13.";

/** EXCHANGE: token in, booking configuration out. Eligibility is re-read here,
    not trusted from the token — a token minted for a qualified lead is worth
    nothing once a reviewer has moved him.

    Throws ApiError, which `handleRoute` turns into JSON. 403 for every token
    problem and for an ineligible lead alike: the difference between "your token
    expired" and "you are not qualified" is not something an unauthenticated
    caller gets to learn by trying, and the reason code is logged rather than
    served. */
export async function exchangeBookingSession(token: string): Promise<BookingConfig> {
  const read = readBookingSessionToken(token);
  if (!read.ok) {
    throw new ApiError(403, "This booking session is no longer valid. Please submit again.");
  }
  const lead = await db.landingLead.findUnique({
    where: { id: read.leadId },
    select: { id: true, name: true, email: true, route: true, bookingStatus: true },
  });
  if (!lead || !routeAllowsConfirmation(lead.route) || lead.bookingStatus === "confirmed") {
    throw new ApiError(403, "This booking session is no longer valid. Please submit again.");
  }
  return {
    provider: BOOKING_PROVIDER,
    leadId: lead.id,
    embedUrl: bookingEmbedUrl(lead),
    embedOrigin: BOOKING_EMBED_ORIGIN,
    widgetScriptUrl: BOOKING_WIDGET_SCRIPT_URL,
    durationMinutes: BOOKING_DURATION_MINUTES,
    teamTimeZone: TEAM_TIME_ZONE,
    prefill: bookingPrefill(lead),
    correlation: {
      ref: bookingCorrelationRef(lead.id),
      parameter: BOOKING_CORRELATION_PARAM,
      verified: false,
      reason: CORRELATION_UNVERIFIED_REASON,
    },
    verification: bookingVerificationStatus(),
    sessionExpiresAt: read.expiresAt.toISOString(),
  };
}

/* ========================================================================== */
/* PROVIDER URIs and the API ALLOWLIST.                                       */
/* ========================================================================== */

const UUID_RE = /^[0-9a-zA-Z_-]{8,64}$/;

/** A provider uri (`https://api.calendly.com/scheduled_events/<id>`) reduced to
    its id, or null.

    EVERY identifier that arrives from outside goes through here. The host is
    compared by exact equality against `PROVIDER_URI_HOSTS`, the path's
    collection segment must be the expected one, and the id must look like an
    id. A string that fails any of those is not "probably fine" — it is null,
    and the caller treats the message as unmatched. */
export function parseProviderUri(
  uri: string | null | undefined,
  collection: "scheduled_events" | "invitees" | "event_types" | "organizations",
): string | null {
  if (!uri || typeof uri !== "string") return null;
  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (!PROVIDER_URI_HOSTS.includes(parsed.hostname)) return null;
  const segments = parsed.pathname.split("/").filter(Boolean);
  const at = segments.lastIndexOf(collection);
  if (at === -1) return null;
  const id = segments[at + 1];
  if (!id || !UUID_RE.test(id)) return null;
  return id;
}

/** The paths the reconciliation endpoint is allowed to call, as templates. A
    path not on this list cannot be requested, however it was spelled. */
export const PROVIDER_API_PATHS = [
  "/scheduled_events/:id",
  "/scheduled_events/:id/invitees",
  "/scheduled_event_invitees/:id",
] as const;

export type ProviderApiPath = (typeof PROVIDER_API_PATHS)[number];

/** BUILD a provider API url from an EXPECTED ID. There is no function in this
    file that fetches a url, only one that builds one — which is the point.

    Brief §12: "Do not fetch arbitrary client-supplied URLs; accept expected IDs
    or enforce the provider host/path allowlist." Both, here: the caller passes
    a template off `PROVIDER_API_PATHS` and an id, the id is validated as an id,
    the origin is fixed, and the result is re-checked against the origin before
    it is returned. An attacker-supplied `https://evil.test/...`, an
    `https://api.calendly.com.evil.test/...`, a `//evil.test` and a
    `/scheduled_events/../../tokens` all fail — the first three on the host, the
    last because `..` is not an id. */
export function providerApiUrl(template: ProviderApiPath, id: string): URL {
  if (!PROVIDER_API_PATHS.includes(template)) {
    throw new ApiError(500, "Unsupported booking provider path");
  }
  if (!id || !UUID_RE.test(id)) {
    throw new ApiError(400, "Not a booking provider identifier");
  }
  const url = new URL(BOOKING_API_ORIGIN);
  url.pathname = template.replace(":id", encodeURIComponent(id));
  /* belt beside the braces: whatever the template did, the result must still be
     the pinned origin and must not have grown a traversal. */
  if (url.origin !== BOOKING_API_ORIGIN || url.pathname.includes("..")) {
    throw new ApiError(500, "Refusing a booking provider URL outside the allowlist");
  }
  return url;
}

/** The guard a future fetch call must pass. Exported and tested now, so the day
    somebody writes the fetch there is already a wall in front of it. */
export function assertProviderApiUrl(url: string | URL): URL {
  const parsed = typeof url === "string" ? safeUrl(url) : url;
  if (!parsed) throw new ApiError(400, "Not a booking provider URL");
  if (parsed.origin !== BOOKING_API_ORIGIN) {
    throw new ApiError(400, "Refusing a booking provider URL outside the allowlist");
  }
  const allowed = PROVIDER_API_PATHS.some((template) => {
    const pattern = new RegExp(`^${template.replace(":id", "[0-9a-zA-Z_-]{8,64}")}$`);
    return pattern.test(parsed.pathname);
  });
  if (!allowed) throw new ApiError(400, "Refusing a booking provider path outside the allowlist");
  return parsed;
}

function safeUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/* ========================================================================== */
/* TIMEZONE — the invitee's own named zone, stored, never an offset.          */
/* ========================================================================== */

/** Is this a real IANA zone name?

    Checked against `Intl.supportedValuesOf("timeZone")` — deliberately NOT by
    constructing an `Intl.DateTimeFormat`, because ADR-068's sweep makes
    `src/lib/datetime.ts` the only legal home for a formatter and this file is
    not going to become a second clock. Nothing here formats anything: the
    instant is stored UTC like every other instant in this schema, and the zone
    is stored as its NAME, so the confirmation screen can read "9:00 AM
    (Asia/Dubai)" back to the visitor from data rather than from an offset that
    is wrong twice a year. */
export function isIanaTimeZone(value: string | null | undefined): boolean {
  if (!value || typeof value !== "string") return false;
  /* "UTC" is a real zone name and a provider may send it, but V8 leaves it out
     of supportedValuesOf (which lists the canonical region/city zones only), so
     it is admitted by name. "GMT+2" and "+02:00" are NOT zones and stay out. */
  if (value === "UTC") return true;
  try {
    return Intl.supportedValuesOf("timeZone").includes(value);
  } catch {
    /* an engine without supportedValuesOf: accept only the conservative shape
       of a zone name rather than pretend to validate it. */
    return /^[A-Za-z]+(?:[_+-][A-Za-z0-9]+)*(?:\/[A-Za-z0-9]+(?:[_+-][A-Za-z0-9]+)*){0,2}$/.test(value);
  }
}

export type BookingAppointment = {
  status: string;
  bookingId: string | null;
  /** UTC, as stored. */
  scheduledAt: Date | null;
  /** The invitee's own IANA zone NAME, or null if the provider never told us. */
  timeZone: string | null;
  /** Africa/Cairo — the team's availability zone, for the internal screens. */
  teamTimeZone: string;
  rescheduledFromId: string | null;
};

/** The data a confirmation screen needs, with NO formatting done.

    Rendering is not this file's job and cannot be: `src/lib/datetime.ts`
    formats in Africa/Cairo only, and ADR-068 forbids a second formatter
    anywhere else. So this returns the instant and the zone NAME and stops.
    (See the report: showing the visitor his own zone needs one small addition
    to datetime.ts, a file this agent does not own.) */
export function bookingAppointment(lead: {
  bookingStatus: string;
  bookingId: string | null;
  bookingScheduledAt: Date | null;
  bookingTimezone: string | null;
  bookingRescheduledFromId: string | null;
}): BookingAppointment {
  return {
    status: lead.bookingStatus,
    bookingId: lead.bookingId,
    scheduledAt: lead.bookingScheduledAt,
    timeZone: lead.bookingTimezone,
    teamTimeZone: TEAM_TIME_ZONE,
    rescheduledFromId: lead.bookingRescheduledFromId,
  };
}

/* ========================================================================== */
/* A BROWSER REPORTED A BOOKING. That is a hint, not a fact.                  */
/* ========================================================================== */

export type BrowserReportedIds = {
  /** `event.uri` out of the provider's postMessage, if it carried one. */
  eventUri?: string | null;
  /** `invitee.uri` out of the provider's postMessage, if it carried one. */
  inviteeUri?: string | null;
};

export type PendingOutcome =
  | {
      status: "pending_verification";
      bookingId: string;
      changed: boolean;
      /** which reported identifiers were REFUSED because another application
          already holds them. Server-side only - see the oracle note below: the
          route does not put this in the response. */
      contested: readonly ProviderIdKind[];
    }
  | { status: "unmatched"; reason: "not_qualified" }
  | { status: "confirmed"; bookingId: string | null };

/** Which of the two provider identifiers is being talked about. */
export type ProviderIdKind = "event" | "invitee";

type ProviderIdData = {
  bookingProviderEventId?: string;
  bookingProviderInviteeId?: string;
};

/** Prisma's unique-constraint code, detected the way `lead-storage.ts` already
    detects it rather than by importing a Prisma error class. */
function isUniqueViolation(err: unknown): boolean {
  return (
    err !== null &&
    typeof err === "object" &&
    "code" in err &&
    (err as { code?: unknown }).code === "P2002"
  );
}

/** AN IDENTIFIER BELONGS TO AT MOST ONE APPLICATION, and this is where a claim
    on one is refused.

    THE ATTACK IT CLOSES. The identifiers arrive from a BROWSER - the embed's
    postMessage - and the invitee uuid is the one inside the cancel/reschedule
    link of the provider's own confirmation e-mail, so a forwarded mail is
    enough to learn somebody else's. Before this gate, a second application
    could write the first one's event and invitee ids onto itself, and the next
    genuinely-signed `invitee.created` would then match THAT row: the attacker
    ended `confirmed`, carrying the victim's real appointment time, while the
    person who actually booked stayed `pending_verification`.

    THE RULE. An identifier may be recorded against a lead only if NO OTHER lead
    holds it. A lead may re-record its own (a reload, a second tab, a reschedule
    through the embed), and the database refuses the rest by index - this read
    is the polite half, `@@unique` is the half that holds under a race.

    NOT AN ORACLE. A contested identifier is DROPPED, exactly as an identifier
    that failed the host allowlist has always been dropped, and the caller gets
    the ordinary "we are checking your booking" answer. He learns nothing: the
    response is byte-identical to the one his own fresh booking would have
    produced, and this function performs the same lookup either way, so there is
    not even a missing query to time. An error code here would be a public
    endpoint that answers "yes, that invitee id exists". */
async function claimProviderIds(
  leadId: string,
  ids: { eventId: string | null; inviteeId: string | null },
): Promise<{ data: ProviderIdData; contested: ProviderIdKind[] }> {
  const data: ProviderIdData = {};
  const contested: ProviderIdKind[] = [];

  if (ids.eventId) {
    const holder = await db.landingLead.findUnique({
      where: { bookingProviderEventId: ids.eventId },
      select: { id: true },
    });
    if (!holder || holder.id === leadId) data.bookingProviderEventId = ids.eventId;
    else contested.push("event");
  }
  if (ids.inviteeId) {
    const holder = await db.landingLead.findUnique({
      where: { bookingProviderInviteeId: ids.inviteeId },
      select: { id: true },
    });
    if (!holder || holder.id === leadId) data.bookingProviderInviteeId = ids.inviteeId;
    else contested.push("invitee");
  }
  return { data, contested };
}

/** THE BROWSER'S REPORT, recorded at its true strength and no higher.

    The embed fires `calendly.event_scheduled` into the parent page. The page
    validates the origin and calls this. What we then know is: a browser claims
    a booking happened. We write `pending_verification` — never `confirmed`,
    not even when the message carries plausible provider ids, because anyone who
    can open the page can post that message with any ids they like. This
    function has no access to `writeConfirmed` and could not confirm if it
    wanted to.

    WHAT IS WRITTEN: the status, a `bookingId` of OUR OWN (one booking
    lifecycle, brief §13) and the provider ids IF they survived the host
    allowlist. What is NOT written: `bookingScheduledAt` and `bookingTimezone`.
    The browser message does not carry a trustworthy time, and a confirmation
    screen that read the appointment back off an unverified claim would be the
    same lie in a smaller font. Those two columns are filled only by a verified
    channel.

    IDEMPOTENT: a double report, a reload, a second tab all land on the same
    row with the same status. `changed: false` says the write was a no-op.

    AN INELIGIBLE LEAD GOES TO REVIEW, not to an error and not to silence
    (brief §12: unmatched is recorded, never dropped). `confirmed` is returned
    untouched — a verified booking is never downgraded by a browser. */
export async function recordBookingPending(
  leadId: string,
  providerIds: BrowserReportedIds = {},
): Promise<PendingOutcome> {
  const lead = await db.landingLead.findUnique({
    where: { id: leadId },
    select: { id: true, route: true, bookingStatus: true, bookingId: true },
  });
  if (!lead) throw new ApiError(404, "Application not found");

  if (lead.bookingStatus === "confirmed") {
    return { status: "confirmed", bookingId: lead.bookingId };
  }

  if (!routeAllowsConfirmation(lead.route)) {
    if (lead.bookingStatus !== "unmatched") {
      await db.landingLead.update({
        where: { id: lead.id },
        data: { bookingStatus: "unmatched" },
      });
    }
    return { status: "unmatched", reason: "not_qualified" };
  }

  const eventId = parseProviderUri(providerIds.eventUri, "scheduled_events");
  const inviteeId = parseProviderUri(providerIds.inviteeUri, "invitees");
  /* THE CLAIM GATE. An id another application already holds is refused here and
     dropped - never written, never reported back. See `claimProviderIds`. */
  const claim = await claimProviderIds(lead.id, { eventId, inviteeId });
  const bookingId = lead.bookingId ?? randomUUID();
  const changed = lead.bookingStatus !== "pending_verification" || lead.bookingId !== bookingId;

  try {
    await db.landingLead.update({
      where: { id: lead.id },
      data: {
        bookingStatus: "pending_verification",
        bookingId,
        /* only overwrite an id we actually parsed AND are allowed to hold - a
           later, poorer message must not erase what an earlier, richer one gave
           us, and no message may take an id off another application */
        ...claim.data,
      },
    });
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    /* THE RACE, handled rather than escaping as a 500. Between the read above
       and this write another request claimed one of these ids; the unique index
       refused us, which is exactly what it is for. Retry WITHOUT the provider
       ids: the visitor's own report is still recorded at its true strength, and
       the contested ids are dropped just as the read would have dropped them. */
    await db.landingLead.update({
      where: { id: lead.id },
      data: { bookingStatus: "pending_verification", bookingId },
    });
    const attempted: ProviderIdKind[] = [];
    if (eventId) attempted.push("event");
    if (inviteeId) attempted.push("invitee");
    return { status: "pending_verification", bookingId, changed, contested: attempted };
  }
  return { status: "pending_verification", bookingId, changed, contested: claim.contested };
}

/* ========================================================================== */
/* VERIFIED EVIDENCE — the only thing that may write `confirmed`.             */
/* ========================================================================== */

/* The brand. `verifiedBrand` is declared, used in the type, and NEVER
   exported, so `VerifiedBookingEvidence` is a type no other module can produce
   a value for. Together with the runtime re-check inside `writeConfirmed`,
   that is what "confirmed is unreachable without a credential" means here. */
declare const verifiedBrand: unique symbol;

export type VerifiedBookingEvidence = {
  readonly [verifiedBrand]: true;
  /** Which credential proved it. */
  channel: "webhook_signature" | "provider_api";
  /** When the proof was obtained. */
  at: Date;
};

function mintEvidence(channel: VerifiedBookingEvidence["channel"]): VerifiedBookingEvidence {
  return { channel, at: new Date() } as VerifiedBookingEvidence;
}

/* ---------------------------------------------------------------------------
   WEBHOOK SIGNATURE.

   Implemented in full, behind the credential gate, so wiring a secret later is
   a CONFIG CHANGE AND NOT A REWRITE — and so that the check itself can be
   tested now, by a test that sets the variable itself.

   THE HEADER SPELLING IS UNVERIFIED. Brief §19 records that the vendor's
   webhook-signature documentation URL returned 404 during research, so the
   header name and the scheme below are this build's best reading of the public
   scheme (`t=<unix seconds>,v1=<hex hmac of "t.body">`) and must be checked
   against the current documentation before the key is set. Both the header name
   and the scheme are isolated here; nothing else in the file knows them.
--------------------------------------------------------------------------- */

/** UNVERIFIED spelling — see above. One constant, one edit. */
export const WEBHOOK_SIGNATURE_HEADER = "calendly-webhook-signature";

/** How old a signed message may be. A signature with no freshness window is a
    signature an attacker may replay for ever once he has seen one. */
export const WEBHOOK_REPLAY_WINDOW_MS = 5 * 60 * 1000;

export type WebhookRejection =
  | "not_configured"
  | "missing_signature"
  | "malformed_signature"
  | "stale"
  | "bad_signature";

/** VERIFY, or refuse. Returns evidence only when a key is configured AND the
    signature over the RAW body checks out AND the timestamp is fresh.

    The raw body is required — not a re-serialized object. `JSON.stringify` of a
    parsed payload is not byte-identical to what was sent, and a signature check
    over a re-serialization checks nothing. */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  now: Date = new Date(),
): { ok: true; evidence: VerifiedBookingEvidence } | { ok: false; reason: WebhookRejection } {
  const key = bookingWebhookSigningKey();
  if (!key) return { ok: false, reason: "not_configured" };
  if (!signatureHeader) return { ok: false, reason: "missing_signature" };

  const fields = new Map<string, string>();
  for (const part of signatureHeader.split(",")) {
    const at = part.indexOf("=");
    if (at === -1) continue;
    fields.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
  }
  const timestamp = fields.get("t");
  const provided = fields.get("v1");
  if (!timestamp || !provided) return { ok: false, reason: "malformed_signature" };

  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds)) return { ok: false, reason: "malformed_signature" };
  if (Math.abs(now.getTime() - seconds * 1000) > WEBHOOK_REPLAY_WINDOW_MS) {
    return { ok: false, reason: "stale" };
  }

  const expected = createHmac("sha256", key).update(`${timestamp}.${rawBody}`).digest("hex");
  if (!constantTimeEquals(provided, expected)) return { ok: false, reason: "bad_signature" };
  return { ok: true, evidence: mintEvidence("webhook_signature") };
}

/* ---------------------------------------------------------------------------
   THE WEBHOOK PAYLOAD.

   Shape per the provider's current public documentation for `invitee.created`
   and `invitee.canceled`. UNVERIFIED against the live account: nothing here has
   seen a real delivery. Everything optional is optional, and every uri is
   re-validated by `parseProviderUri` rather than trusted because it parsed.
--------------------------------------------------------------------------- */

const providerUri = z.string().max(500);

export const webhookPayloadSchema = z.object({
  event: z.string().max(100),
  payload: z.object({
    uri: providerUri.optional().nullable(),
    email: z.string().max(320).optional().nullable(),
    name: z.string().max(300).optional().nullable(),
    status: z.string().max(40).optional().nullable(),
    timezone: z.string().max(80).optional().nullable(),
    rescheduled: z.boolean().optional().nullable(),
    old_invitee: providerUri.optional().nullable(),
    new_invitee: providerUri.optional().nullable(),
    scheduled_event: z
      .object({
        uri: providerUri.optional().nullable(),
        start_time: z.string().max(60).optional().nullable(),
        status: z.string().max(40).optional().nullable(),
        event_type: providerUri.optional().nullable(),
      })
      .optional()
      .nullable(),
    tracking: z.record(z.string().max(80), z.string().max(300).nullable()).optional().nullable(),
  }),
});

export type WebhookPayload = z.infer<typeof webhookPayloadSchema>;

export type WebhookOutcome =
  | { outcome: "confirmed"; leadId: string; bookingId: string; rescheduledFrom: string | null }
  | { outcome: "canceled"; leadId: string; bookingId: string | null }
  | { outcome: "unchanged"; leadId: string; reason: string }
  | { outcome: "review"; leadId: string; reason: string }
  | { outcome: "unmatched"; reason: string }
  | { outcome: "ignored"; reason: string };

/** Does this event belong to OUR event type and account? A verified signature
    says the provider sent it; this says it is about the call the landing pages
    sell. Returns false when the pin is unset — see `bookingVerificationConfigured`. */
function belongsToOurEvent(payload: WebhookPayload): boolean {
  const pinnedEventType = bookingEventTypeUri();
  if (!pinnedEventType) return false;
  const eventTypeId = parseProviderUri(payload.payload.scheduled_event?.event_type, "event_types");
  const pinnedId = parseProviderUri(pinnedEventType, "event_types");
  if (!eventTypeId || !pinnedId || eventTypeId !== pinnedId) return false;
  const pinnedOrg = bookingOrganizationUri();
  if (!pinnedOrg) return true; // organization pin is optional
  /* the payload does not reliably carry the organization; when the owner has
     pinned one, require the event type uri to have come from the same host set
     — the strongest statement this build can honestly make without a live
     payload to read. Promote to a real comparison once one has been seen. */
  return Boolean(parseProviderUri(pinnedOrg, "organizations"));
}

export type LeadMatch =
  | { strength: "strong"; leadId: string; how: "provider_event" | "provider_invitee" | "correlation_ref" | "reschedule_predecessor" }
  | { strength: "weak"; leadId: string; how: "email" }
  | { strength: "none" };

/** FIND THE LEAD a booking belongs to, and say how confident that is.

    STRONG: an id this server itself recorded for this lead, or a correlation
    ref only this server could have produced. These may confirm.
    WEAK: the invitee's email address matches a qualified lead's. Plausible, and
    not proof — two people share an inbox, a person books for a colleague, a
    booking is made directly from the public link by someone who never applied.
    A weak match goes to REVIEW (`unmatched`), never to `confirmed`, which is
    brief §12's "never report them as qualified solely because they exist on
    the calendar".
    NONE: nothing. The caller reports it; see the note in the report about the
    one row this build cannot write. */
export async function matchBookingToLead(payload: WebhookPayload): Promise<LeadMatch> {
  const eventId = parseProviderUri(payload.payload.scheduled_event?.uri, "scheduled_events");
  const inviteeId = parseProviderUri(payload.payload.uri, "invitees");
  const oldInviteeId = parseProviderUri(payload.payload.old_invitee, "invitees");

  /* findUnique, NOT findFirst, and that is the point rather than a tidy-up:
     these two columns are `@@unique`, so there is exactly one row to find and
     no "first row wins, order unspecified" for an attacker to race. A second
     row holding the same id cannot exist to be chosen between. */
  if (inviteeId) {
    const byInvitee = await db.landingLead.findUnique({
      where: { bookingProviderInviteeId: inviteeId },
      select: { id: true },
    });
    if (byInvitee) return { strength: "strong", leadId: byInvitee.id, how: "provider_invitee" };
  }
  if (oldInviteeId) {
    const byOld = await db.landingLead.findUnique({
      where: { bookingProviderInviteeId: oldInviteeId },
      select: { id: true },
    });
    if (byOld) {
      return { strength: "strong", leadId: byOld.id, how: "reschedule_predecessor" };
    }
  }
  if (eventId) {
    const byEvent = await db.landingLead.findUnique({
      where: { bookingProviderEventId: eventId },
      select: { id: true },
    });
    if (byEvent) return { strength: "strong", leadId: byEvent.id, how: "provider_event" };
    /* THE LINEAGE LOOKUP, and it is what makes the two-event reschedule safe in
       the created-then-canceled order. Once the replacement has been applied the
       lead no longer carries the PREDECESSOR's ids — they moved into
       `bookingRescheduledFromId`. Without this branch the predecessor's
       cancellation would arrive, match nothing, and be reported as a booking
       off some other calendar. With it, the cancel finds the lead, sees that the
       invitee is not the current one, and is ignored. */
    const byLineage = await db.landingLead.findFirst({
      where: { bookingRescheduledFromId: eventId },
      select: { id: true },
    });
    if (byLineage) {
      return { strength: "strong", leadId: byLineage.id, how: "reschedule_predecessor" };
    }
  }

  /* the correlation ref, if the account echoed one back. Verified by RECOMPUTING
     it for each candidate rather than by looking it up — there is no column for
     it, and recomputation is what makes it unforgeable. */
  const tracking = payload.payload.tracking ?? {};
  const ref = (tracking[BOOKING_CORRELATION_PARAM] ?? "").trim();
  if (ref) {
    /* TWO PASSES, and the second one is deliberate: the qualified leads first
       (the common case, and as reachable as it ever was), then the rest.

       A ref is an HMAC only this server can produce, so finding the lead it
       names is an IDENTITY question, not an eligibility one - and a lead a
       reviewer DOWNGRADED after he booked still has to be findable, or his
       booking vanishes from the system instead of landing in front of a human.
       Whether that lead may be CONFIRMED is decided by `routeAllowsConfirmation`
       at the write, in one place, rather than by hiding the row from the
       matcher here. */
    for (const where of [{ route: "qualified" }, { route: { not: "qualified" } }]) {
      const candidates = await db.landingLead.findMany({
        where,
        select: { id: true },
        orderBy: { createdAt: "desc" },
        take: 500,
      });
      for (const candidate of candidates) {
        if (correlationRefMatches(candidate.id, ref)) {
          return { strength: "strong", leadId: candidate.id, how: "correlation_ref" };
        }
      }
    }
  }

  const email = (payload.payload.email ?? "").trim().toLowerCase();
  if (email) {
    const byEmail = await db.landingLead.findFirst({
      where: { email, route: "qualified" },
      select: { id: true },
      orderBy: { createdAt: "desc" },
    });
    if (byEmail) return { strength: "weak", leadId: byEmail.id, how: "email" };
  }
  return { strength: "none" };
}

/** THE ONE PLACE `confirmed` IS WRITTEN.

    Private. Takes evidence no other module can construct, and asks the
    credential accessors AGAIN before it writes — because a compile-time brand
    is a promise about code that was type-checked, and this is a promise about
    the process that is running. */
async function writeConfirmed(
  evidence: VerifiedBookingEvidence,
  leadId: string,
  fields: {
    providerEventId: string | null;
    providerInviteeId: string | null;
    scheduledAt: Date | null;
    timeZone: string | null;
    rescheduledFromEventId: string | null;
  },
): Promise<{ bookingId: string }> {
  if (!bookingVerificationConfigured()) {
    throw new ApiError(503, "Booking verification is not configured");
  }
  if (evidence.channel !== "webhook_signature" && evidence.channel !== "provider_api") {
    throw new ApiError(500, "Unknown booking verification channel");
  }
  const existing = await db.landingLead.findUnique({
    where: { id: leadId },
    select: { bookingId: true, route: true },
  });
  if (!existing) throw new ApiError(404, "Application not found");
  /* THE LAST GATE, in the same function that writes the word.

     `applyVerifiedBookingEvent` already sends a lead whose route no longer
     allows confirmation to review, so this should be unreachable - which is
     precisely why it is here. The route is re-read inside the one function that
     can write `confirmed`, next to the credential re-check, so a future caller
     that forgets the rule cannot confirm a downgraded application by
     accident. */
  if (!routeAllowsConfirmation(existing.route)) {
    throw new ApiError(409, "This application's route no longer allows a confirmed booking");
  }
  const bookingId = existing.bookingId ?? randomUUID();
  try {
    await db.landingLead.update({
      where: { id: leadId },
      data: {
        bookingStatus: "confirmed",
        bookingId,
        /* only ever SET an id, never blank one: a payload that happened not to
           carry an invitee uri must not erase the one we matched on. The caller
           has already proved no other application holds either of them. */
        ...(fields.providerEventId ? { bookingProviderEventId: fields.providerEventId } : {}),
        ...(fields.providerInviteeId
          ? { bookingProviderInviteeId: fields.providerInviteeId }
          : {}),
        bookingScheduledAt: fields.scheduledAt,
        bookingTimezone: fields.timeZone,
        /* the lineage column: set when this booking REPLACES one, left alone
           otherwise, so a plain first booking does not claim a predecessor */
        ...(fields.rescheduledFromEventId
          ? { bookingRescheduledFromId: fields.rescheduledFromEventId }
          : {}),
      },
    });
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    /* the race the pre-check cannot close: another application claimed one of
       these ids between the check and the write. The index refused us. 409
       rather than a leaked 500 - the provider retries, and by then the row that
       won is the one the next delivery matches. */
    throw new ApiError(409, "Another application already holds this booking identifier");
  }
  return { bookingId };
}

function parseInstant(value: string | null | undefined): Date | null {
  if (!value) return null;
  const at = new Date(value);
  return Number.isNaN(at.getTime()) ? null : at;
}

/** APPLY a verified event. Idempotent in both directions.

    RESCHEDULING IS ONE OPPORTUNITY, NOT TWO. The provider can emit a created
    AND a canceled event for the same move, in either order, and counting both
    would show the sales team a cancellation beside a booking that is actually
    live. So:

      * `invitee.created` carrying `old_invitee`: the predecessor's event id goes
        into `bookingRescheduledFromId` and the lead stays CONFIRMED with the new
        ids. One booking lifecycle, one `bookingId`, a traceable lineage.
      * `invitee.canceled` for an invitee that is NOT the lead's current one: it
        is the predecessor of a reschedule we have already applied. IGNORED.
      * `invitee.canceled` for the current invitee: canceled, once. Applying it
        twice changes nothing. */
export async function applyVerifiedBookingEvent(
  evidence: VerifiedBookingEvidence,
  payload: WebhookPayload,
): Promise<WebhookOutcome> {
  if (payload.event !== "invitee.created" && payload.event !== "invitee.canceled") {
    return { outcome: "ignored", reason: `unsupported_event:${payload.event}` };
  }
  if (!belongsToOurEvent(payload)) {
    return { outcome: "ignored", reason: "event_type_not_ours_or_not_pinned" };
  }

  const match = await matchBookingToLead(payload);
  if (match.strength === "none") {
    return { outcome: "unmatched", reason: "no_lead_correlates" };
  }

  const inviteeId = parseProviderUri(payload.payload.uri, "invitees");
  const eventId = parseProviderUri(payload.payload.scheduled_event?.uri, "scheduled_events");
  const oldInviteeId = parseProviderUri(payload.payload.old_invitee, "invitees");

  if (match.strength === "weak") {
    /* a calendar entry we cannot tie to an application with certainty. Recorded
       for a human, never counted. Idempotent: already `unmatched` is a no-op. */
    const lead = await db.landingLead.findUnique({
      where: { id: match.leadId },
      select: { bookingStatus: true },
    });
    if (lead?.bookingStatus === "confirmed") {
      return { outcome: "unchanged", leadId: match.leadId, reason: "confirmed_not_downgraded" };
    }
    if (lead?.bookingStatus !== "unmatched") {
      /* the same claim gate as everywhere else: a weak match must not take an
         identifier off the application that actually holds it */
      const claim = await claimProviderIds(match.leadId, { eventId, inviteeId });
      await db.landingLead.update({
        where: { id: match.leadId },
        data: { bookingStatus: "unmatched", ...claim.data },
      });
    }
    return { outcome: "review", leadId: match.leadId, reason: "weak_match_email_only" };
  }

  const lead = await db.landingLead.findUnique({
    where: { id: match.leadId },
    select: {
      id: true,
      route: true,
      bookingStatus: true,
      bookingId: true,
      bookingProviderEventId: true,
      bookingProviderInviteeId: true,
      bookingRescheduledFromId: true,
    },
  });
  if (!lead) return { outcome: "unmatched", reason: "lead_vanished" };

  if (payload.event === "invitee.created") {
    /* ELIGIBILITY IS RE-CHECKED HERE, ON THE STRONG PATH TOO - and that last
       clause is the fix. A strong match says WHICH application a booking
       belongs to; it says nothing about whether that application is still a
       qualified opportunity. A lead the server routed `not_fit`, `later` or
       `manual_review`, or one a reviewer has downgraded since the slot was
       taken, goes to `unmatched` for a human. Brief §12: never report them as
       qualified solely because they exist on the calendar. */
    if (!routeAllowsConfirmation(lead.route)) {
      if (lead.bookingStatus === "confirmed") {
        /* a verified booking is never DOWNGRADED by this path - the reviewer's
           own route change is already the flag a human reads. Reported for the
           operator, written nowhere. */
        return {
          outcome: "review",
          leadId: lead.id,
          reason: "route_downgraded_after_confirmation",
        };
      }
      if (lead.bookingStatus !== "unmatched") {
        const claim = await claimProviderIds(lead.id, { eventId, inviteeId });
        await db.landingLead.update({
          where: { id: lead.id },
          data: { bookingStatus: "unmatched", ...claim.data },
        });
      }
      return { outcome: "review", leadId: lead.id, reason: "route_not_confirmable" };
    }

    /* AND THE IDENTIFIERS MUST BE THIS APPLICATION'S TO HOLD. A match by
       correlation ref, or by one of the two ids, does not prove the OTHER id is
       free: an application that claimed a stranger's event id and carries its
       own ref would otherwise have that id confirmed onto it. Contested means
       two applications are fighting over one calendar entry, which is a human's
       question - so it goes to review and writes nothing. */
    const claimed = await claimProviderIds(lead.id, { eventId, inviteeId });
    if (claimed.contested.length > 0) {
      return {
        outcome: "review",
        leadId: lead.id,
        reason: `identifier_held_by_another_lead:${claimed.contested.join("+")}`,
      };
    }
    const timeZone = isIanaTimeZone(payload.payload.timezone) ? payload.payload.timezone! : null;
    const scheduledAt = parseInstant(payload.payload.scheduled_event?.start_time);
    /* a replacement: either the payload names the invitee it replaced, or we
       matched BY that invitee. Either way the predecessor is the event id we
       currently hold. */
    const isReschedule = Boolean(oldInviteeId) || match.how === "reschedule_predecessor";
    const predecessor = isReschedule ? lead.bookingProviderEventId : null;

    if (
      lead.bookingStatus === "confirmed" &&
      lead.bookingProviderInviteeId === inviteeId &&
      lead.bookingProviderEventId === eventId
    ) {
      return { outcome: "unchanged", leadId: lead.id, reason: "already_confirmed" };
    }

    const { bookingId } = await writeConfirmed(evidence, lead.id, {
      providerEventId: eventId,
      providerInviteeId: inviteeId,
      scheduledAt,
      timeZone,
      rescheduledFromEventId: predecessor && predecessor !== eventId ? predecessor : null,
    });
    return {
      outcome: "confirmed",
      leadId: lead.id,
      bookingId,
      rescheduledFrom: predecessor && predecessor !== eventId ? predecessor : null,
    };
  }

  /* invitee.canceled */
  if (inviteeId && lead.bookingProviderInviteeId && lead.bookingProviderInviteeId !== inviteeId) {
    /* the predecessor of a reschedule we already applied — the other half of
       the provider's two-event move. Counting it would cancel a live call. */
    return {
      outcome: "unchanged",
      leadId: lead.id,
      reason: "cancellation_of_rescheduled_predecessor",
    };
  }
  if (lead.bookingStatus === "canceled") {
    return { outcome: "unchanged", leadId: lead.id, reason: "already_canceled" };
  }
  await db.landingLead.update({
    where: { id: lead.id },
    data: { bookingStatus: "canceled" },
  });
  return { outcome: "canceled", leadId: lead.id, bookingId: lead.bookingId };
}

/* ========================================================================== */
/* RECONCILIATION through the authenticated API.                              */
/* ========================================================================== */

export type ReconcileResult =
  | { status: "not_configured"; leadId: string; bookingStatus: string; missing: string[] }
  | { status: "nothing_to_verify"; leadId: string; bookingStatus: string }
  /** credentials ARE wired, the url is built and walled — and the live call has
      never been made from this machine, so it says so instead of pretending. */
  | { status: "call_not_implemented"; leadId: string; bookingStatus: string; url: string }
  | { status: "verified"; leadId: string; outcome: WebhookOutcome };

/** The second constructor of evidence — and the reason it returns null today.

    Mirrors `verifyWebhookSignature`: the credential accessor is asked first, and
    with no token there is no evidence and therefore no path to `confirmed`. */
function verifyViaProviderApi(): VerifiedBookingEvidence | null {
  if (!bookingApiToken()) return null;
  if (!bookingEventTypeUri()) return null;
  return mintEvidence("provider_api");
}

/** RECONCILE one pending lead against the provider's own record of the truth.

    WITH NO CREDENTIAL IT CHANGES NOTHING. It reports `not_configured`, names
    the variables that are missing, and leaves the lead exactly as pending as it
    was — which is the honest state for a booking somebody told us about and
    nobody has proved.

    WHEN A TOKEN IS WIRED, the request it would make is already written and
    already walled: the url comes from `providerApiUrl` built out of the
    scheduled-event id WE RECORDED, never out of anything a caller passed. The
    fetch itself is the one line this machine cannot write honestly, because
    nothing here has ever spoken to the live API and a plausible-looking call
    that has never run once is exactly the "simulated check reported as passed"
    that brief §12 forbids. It is marked, not faked. */
export async function reconcileBooking(leadId: string): Promise<ReconcileResult> {
  const lead = await db.landingLead.findUnique({
    where: { id: leadId },
    select: {
      id: true,
      bookingStatus: true,
      bookingProviderEventId: true,
      bookingProviderInviteeId: true,
    },
  });
  if (!lead) throw new ApiError(404, "Application not found");

  const evidence = verifyViaProviderApi();
  if (!evidence) {
    return {
      status: "not_configured",
      leadId: lead.id,
      bookingStatus: lead.bookingStatus,
      missing: bookingVerificationStatus().missing,
    };
  }
  if (!lead.bookingProviderEventId) {
    return { status: "nothing_to_verify", leadId: lead.id, bookingStatus: lead.bookingStatus };
  }

  /* THE WALLED CALL. Built from a recorded id; the url is re-asserted against
     the allowlist immediately, so a future edit that interpolates something
     else still cannot leave the provider's origin. */
  const url = assertProviderApiUrl(
    providerApiUrl("/scheduled_events/:id", lead.bookingProviderEventId),
  );
  return {
    status: "call_not_implemented",
    leadId: lead.id,
    bookingStatus: lead.bookingStatus,
    url: url.toString(),
  };
}
