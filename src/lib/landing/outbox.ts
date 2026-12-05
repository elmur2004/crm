/* =========================================================================
   THE DELIVERY OUTBOX for landing applications — the worker, the backoff, and
   the CRM destination SEAM.

   LANDING_BRIEF.md §11.5 is normative: "Worker delivers to CRM with
   exponential backoff and bounded retries, preserving the lead ID; failed jobs
   remain in a reviewable queue with alerting and reconciliation", and §11.6:
   "Both destinations use idempotent upserts to avoid duplicated leads."

   WHY AN OUTBOX AT ALL. The visitor's POST must not depend on the destination
   being up. It writes the application and the delivery job in ONE transaction,
   commits, and answers him; carrying the application across is a separate,
   retried, auditable step. A CRM that is down, slow, rate-limiting or NOT YET
   SPECIFIED can therefore never cost the company a lead somebody had already
   typed in. (`prisma/schema.prisma`, model `LandingLeadDelivery`, says the same
   thing from the storage side.)

   THREE INVARIANTS, and the whole file is in service of them:

   1. ONE JOB PER (leadId, destination). Enforced by the table's own
      `@@unique([leadId, destination])`, not by hope — a replayed submission
      cannot enqueue a second delivery and neither can a worker re-reading its
      own queue.

   2. NOTHING IS EVER SILENTLY DROPPED. When the bounded retries run out the
      job becomes `abandoned` and STAYS IN THE TABLE, with the destination's
      own last words in `lastError`. `abandoned` is an honest terminal state,
      not a quiet `delivered`: the whole point of an outbox is that a lead which
      never arrived can be FOUND and carried across by hand. Nothing in this
      file deletes a row, ever.

   3. A RETRY CANNOT DUPLICATE. The lead id goes across unchanged and the
      destination's own id comes back in `externalId`; a redelivery is an UPSERT
      keyed on one of those two, so a worker that crashed between the
      destination's write and our own commit updates the record it already made
      instead of minting a twin.

   =========================================================================
   THE CRM DESTINATION IS A DELIBERATE, DOCUMENTED SEAM — READ THIS BEFORE
   "FIXING" IT.

   The founder said he will specify the integration. §11's own commentary in
   the schema lists what is still unspecified: "which brand, which owner
   bucket, which stage, which fields map where, and whether a `manual_review`
   row crosses at all". None of that can be guessed, and a wrong guess writes
   junk into the company's CRM at the rate the landing pages collect leads.

   So the worker is complete and the adapter is honest: `crmAdapter` returns
   `not_configured`. It does NOT write to the CRM `Lead` table, does not invent
   credentials, does not read an environment variable and does not pretend a
   delivery succeeded. The job stays `pending` with a readable `lastError`, its
   retry budget UNSPENT (see `applyOutcome`), so the day the integration is
   specified every application collected until then delivers on the next drain.
   `REAL_CRM_ADAPTER_REQUIREMENTS` below is the checklist for whoever writes
   the real one.
   ========================================================================= */

import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import type { LandingRoute, LandingRouteReason } from "./types";

/* ---------------------------------------------------------------------------
   DESTINATIONS
   --------------------------------------------------------------------------- */

/** `destination` is a plain string column on purpose (the schema's own note:
 *  "A second destination is a second ROW, never a second column"), so adding a
 *  notification, a sheet or an email later means adding a string and an adapter
 *  here — not a new subsystem.
 *
 *  Today there is exactly one, and `lead-storage.ts` enqueues one job per entry
 *  in this list inside the submission's transaction. */
export const LANDING_DESTINATIONS = ["crm"] as const;
export type LandingDestination = (typeof LANDING_DESTINATIONS)[number];

/* ---------------------------------------------------------------------------
   BACKOFF
   --------------------------------------------------------------------------- */

/** EXPONENTIAL AND BOUNDED (§11.5), written out rather than computed so the
 *  schedule is readable and testable: one minute, five, fifteen, an hour, four
 *  hours, twelve. Six attempts spanning about 17 hours — long enough to ride
 *  out a deploy, a certificate renewal or a provider incident, short enough
 *  that a human hears about a dead destination the same day.
 *
 *  Deliberately NO JITTER: with one worker and a handful of jobs there is no
 *  thundering herd to smear, and a deterministic schedule is one a test can
 *  assert and an operator can predict. If this ever fans out to many workers,
 *  add jitter through an injected clock rather than `Math.random()` in here. */
export const BACKOFF_SCHEDULE_MS: readonly number[] = [
  60_000, // 1 minute
  300_000, // 5 minutes
  900_000, // 15 minutes
  3_600_000, // 1 hour
  14_400_000, // 4 hours
  43_200_000, // 12 hours
];

/** The retry budget. After this many FAILED attempts the job is `abandoned`
 *  and waits for a human. */
export const MAX_DELIVERY_ATTEMPTS = BACKOFF_SCHEDULE_MS.length;

/** How long a `not_configured` destination is left alone before the worker
 *  looks again. An hour, because the thing that changes is a founder's
 *  decision, not a network — and because a drain that re-reads an unspecified
 *  integration every minute just fills the log. */
export const NOT_CONFIGURED_RECHECK_MS = 3_600_000;

/** How long a claimed job is considered "in flight" by another worker. A crash
 *  mid-delivery therefore costs one lease, not a lost lead — and the retry is
 *  safe because of invariant 3 (idempotent upsert on the lead id /
 *  `externalId`). */
export const CLAIM_LEASE_MS = 120_000;

/** The statuses the worker may pick up. `delivered` is done and `abandoned`
 *  waits for a human, so neither is claimable. */
export const RETRYABLE_STATUSES = ["pending", "failed"] as const;

/** The delay before attempt number `attemptsSoFar + 1`'s retry. */
export function nextAttemptDelayMs(attemptsSoFar: number): number {
  const i = Math.min(Math.max(attemptsSoFar, 0), BACKOFF_SCHEDULE_MS.length - 1);
  return BACKOFF_SCHEDULE_MS[i];
}

/* ---------------------------------------------------------------------------
   THE ADAPTER CONTRACT
   --------------------------------------------------------------------------- */

/** What crosses to a destination. Contact data IS included — §11.9: "Server CRM
 *  payloads contain necessary contact data, protected with appropriate access
 *  control and retention" — which is exactly why this object is built here, for
 *  an adapter, and never logged (see `logLine` at the bottom of this file).
 *
 *  `frozenPriceContext` and `attribution` cross as the stored JSON STRINGS,
 *  unparsed: this module does not interpret them, and whatever the destination
 *  does with them it will not be because the outbox reshaped them on the way. */
export interface LandingDeliveryPayload {
  lead_id: string;
  submission_key: string;
  offer: string;
  offer_version: string;
  copy_version: string;
  form_version: string;
  privacy_version: string;
  market: string;
  currency: string;
  need_detail: string | null;
  need_note: string | null;
  budget_band: string;
  timing: string;
  decision_role: string;
  decision_path: string | null;
  price_seen: boolean;
  interest: string | null;
  pilot_requested: boolean;
  pilot_fee_affordable: boolean | null;
  contact: {
    name: string;
    company: string;
    company_link: string | null;
    whatsapp: string;
    email: string | null;
  };
  request_contact: boolean;
  marketing_opt_in: boolean;
  route: LandingRoute;
  route_reason: LandingRouteReason | null;
  route_source: string;
  frozen_price_context: string;
  attribution: string;
  created_at: string;
}

/** One delivery attempt's input.
 *
 *  `external_id` is the id the destination gave us LAST time, or null on a
 *  first attempt. An adapter MUST use it to upsert rather than insert — that is
 *  invariant 3, and it is the adapter's half of it. */
export interface LandingDeliveryAttempt {
  job_id: string;
  destination: string;
  attempt: number;
  external_id: string | null;
  payload: LandingDeliveryPayload;
}

/** The three honest answers a destination can give.
 *
 *  - `delivered`: it is over there now, and `external_id` is how we find it
 *    again. Terminal.
 *  - `failed`: it did not arrive and the attempt is worth repeating (a network
 *    error, a 5xx, a rate limit). Spends one attempt from the retry budget.
 *  - `not_configured`: there is nothing to deliver TO yet. Spends NOTHING,
 *    because a retry budget exists to survive an outage, not to run itself
 *    down while a decision is pending. The job stays `pending`.
 *
 *  A permanent rejection (a 4xx that a retry cannot fix) is `failed` with a
 *  code: it burns the budget and lands in `abandoned`, where a human reads the
 *  code. There is deliberately no "give up now" outcome — a destination does
 *  not get to decide that a lead is not worth looking at. */
export type LandingDeliveryOutcome =
  | { status: "delivered"; external_id: string }
  | { status: "failed"; code: string; message: string }
  | { status: "not_configured"; code: string; message: string };

export type LandingDeliveryAdapter = (
  attempt: LandingDeliveryAttempt,
) => Promise<LandingDeliveryOutcome>;

/* ---------------------------------------------------------------------------
   THE CRM ADAPTER — THE SEAM
   --------------------------------------------------------------------------- */

/** WHAT A REAL CRM ADAPTER MUST DO. This list is the specification gap, written
 *  down so the next person does not have to re-derive it from the brief:
 *
 *   1. ANSWER THE FIVE UNSPECIFIED QUESTIONS first (schema §11 commentary):
 *      which brand the row belongs to (`Lead.brand`), which owner bucket
 *      (`ownerType`/`ownerUserId`), which pipeline stage a fresh landing
 *      application enters, which landing field maps to which `Lead` column,
 *      and WHETHER A `manual_review` ROW CROSSES AT ALL or waits for a
 *      reviewer. A guess at any one of them writes junk into the company's
 *      pipeline at the rate the pages collect leads.
 *   2. GO THROUGH THE PIPELINE ENGINE, never straight at the table.
 *      CLAUDE.md rule 5 and the `pipeline-engine` skill: stage changes,
 *      attribution and the activity log belong to the shared engine, so a
 *      landing lead has the same history as a hand-entered one.
 *   3. UPSERT, KEYED ON SOMETHING STABLE. Use `attempt.external_id` when it is
 *      set; otherwise look the destination record up by the landing lead id
 *      carried across in the payload (store it on the CRM row — that is what
 *      makes the second attempt an update). NEVER key on a phone number or an
 *      email: §11 is explicit that repeat applications can be distinct
 *      opportunities and that history must not be overwritten because an
 *      address matches.
 *   4. RETURN THE DESTINATION'S ID in `external_id` on success, so attempt two
 *      can find attempt one's record.
 *   5. READ ITS CONFIGURATION THROUGH THE HOUSE CONVENTION, at call time, and
 *      return `not_configured` — not a throw, not a silent success — when a
 *      required value is absent.
 *   6. PUT NO CONTACT DATA IN `message`. It is persisted in `lastError` and it
 *      is the one string from a delivery attempt that a log line may quote. */
export const REAL_CRM_ADAPTER_REQUIREMENTS = [
  "decide brand, owner bucket, entry stage, field mapping, and manual_review policy",
  "create/update through the pipeline engine, not the Lead table directly",
  "upsert on external_id, else on the landing lead id stored on the CRM row",
  "never upsert on phone or email — a repeat application can be a new opportunity",
  "return the destination's id as external_id",
  "report not_configured instead of throwing or faking a success",
  "keep contact data out of the outcome message",
] as const;

/** THE SEAM ITSELF. Returns `not_configured` on every call, by design and not
 *  by omission: see this file's header. It touches no CRM table, reads no
 *  credential and simulates nothing, so a landing application sits safely in
 *  `pending` with its retry budget intact until the integration is specified.
 *
 *  The message is deliberately readable by a human opening the reconciliation
 *  queue, and deliberately carries no contact data. */
export const crmAdapter: LandingDeliveryAdapter = async () => ({
  status: "not_configured",
  code: "crm_destination_not_configured",
  message:
    "CRM delivery is not configured: the integration (brand, owner bucket, entry stage, field mapping, manual_review policy) is awaiting the founder's specification. The application is stored and this job stays pending.",
});

export const LANDING_ADAPTERS: Record<LandingDestination, LandingDeliveryAdapter> = {
  crm: crmAdapter,
};

/* ---------------------------------------------------------------------------
   THE WORKER
   --------------------------------------------------------------------------- */

const LAST_ERROR_MAX = 500;

export interface DrainOptions {
  /** How many jobs this pass may attempt. Bounded so an endpoint cannot be
   *  made to run for minutes by a backlog. */
  limit?: number;
  /** Injected clock. The worker never calls `new Date()` behind your back, so
   *  a test can prove a 12-hour backoff without waiting 12 hours. */
  now?: Date;
  /** Injected adapters. Production uses `LANDING_ADAPTERS`; a test uses a
   *  double, which is the only legitimate way to exercise the delivered/failed
   *  branches while the real destination is an honest seam. */
  adapters?: Record<string, LandingDeliveryAdapter | undefined>;
}

export interface DrainReport {
  attempted: number;
  delivered: number;
  retrying: number;
  abandoned: number;
  not_configured: number;
  /** Claimed by another worker between the read and the lease, or holding a
   *  destination this build has no adapter for. Neither is an error. */
  skipped: number;
}

export interface OutboxSummary {
  pending: number;
  failed: number;
  delivered: number;
  abandoned: number;
  /** Anything a human still has to care about: due-but-undelivered work and
   *  everything that ran out of attempts. */
  due_now: number;
  oldest_undelivered_at: string | null;
}

function truncateError(code: string, message: string): string {
  return `${code}: ${message}`.slice(0, LAST_ERROR_MAX);
}

/** The payload for one lead row, built from the row and nothing else. */
export function deliveryPayloadFor(lead: {
  id: string;
  submissionKey: string;
  offer: string;
  offerVersion: string;
  copyVersion: string;
  formVersion: string;
  privacyVersion: string;
  market: string;
  currency: string;
  needDetail: string | null;
  needNote: string | null;
  budgetBand: string;
  timing: string;
  decisionRole: string;
  decisionPath: string | null;
  priceSeen: boolean;
  interest: string | null;
  pilotRequested: boolean;
  pilotFeeAffordable: boolean | null;
  name: string;
  company: string;
  companyLink: string | null;
  whatsapp: string;
  email: string | null;
  requestContact: boolean;
  marketingOptIn: boolean;
  route: string;
  routeReason: string | null;
  routeSource: string;
  frozenPriceContext: string;
  attribution: string;
  createdAt: Date;
}): LandingDeliveryPayload {
  return {
    lead_id: lead.id,
    submission_key: lead.submissionKey,
    offer: lead.offer,
    offer_version: lead.offerVersion,
    copy_version: lead.copyVersion,
    form_version: lead.formVersion,
    privacy_version: lead.privacyVersion,
    market: lead.market,
    currency: lead.currency,
    need_detail: lead.needDetail,
    need_note: lead.needNote,
    budget_band: lead.budgetBand,
    timing: lead.timing,
    decision_role: lead.decisionRole,
    decision_path: lead.decisionPath,
    price_seen: lead.priceSeen,
    interest: lead.interest,
    pilot_requested: lead.pilotRequested,
    pilot_fee_affordable: lead.pilotFeeAffordable,
    contact: {
      name: lead.name,
      company: lead.company,
      company_link: lead.companyLink,
      whatsapp: lead.whatsapp,
      email: lead.email,
    },
    request_contact: lead.requestContact,
    marketing_opt_in: lead.marketingOptIn,
    route: lead.route as LandingRoute,
    route_reason: lead.routeReason as LandingRouteReason | null,
    route_source: lead.routeSource,
    frozen_price_context: lead.frozenPriceContext,
    attribution: lead.attribution,
    created_at: lead.createdAt.toISOString(),
  };
}

/** One log line. THE RULE (§11.9): request id, state and a non-sensitive error
 *  code — never the application. The ids here are server-minted or
 *  destination-minted; no name, company, number or address passes through this
 *  function, and the delivery payload is never an argument to it. */
function logLine(fields: Record<string, string | number | null>): void {
  console.info(`[landing-outbox] ${JSON.stringify({ evt: "delivery", ...fields })}`);
}

/**
 * Drain one pass of the outbox: claim what is due, attempt it, record the
 * outcome. Returns counts, never throws for a single job's failure — one dead
 * destination must not stop the queue behind it.
 *
 * THE CLAIM is optimistic and uses only the columns the table already has: the
 * worker re-writes `nextAttemptAt` to a short lease, guarded by the `status`
 * and `attempts` it just read. If a second worker got there first the guarded
 * update matches no row, and this pass skips the job rather than delivering it
 * twice. (A crash while holding a lease is safe for the same reason a retry is:
 * invariant 3.)
 */
export async function drainOutbox(options: DrainOptions = {}): Promise<DrainReport> {
  const now = options.now ?? new Date();
  const limit = Math.min(Math.max(options.limit ?? 25, 1), 200);
  const adapters: Record<string, LandingDeliveryAdapter | undefined> =
    options.adapters ?? LANDING_ADAPTERS;

  const due = await db.landingLeadDelivery.findMany({
    where: { status: { in: [...RETRYABLE_STATUSES] }, nextAttemptAt: { lte: now } },
    orderBy: { nextAttemptAt: "asc" },
    take: limit,
    include: { lead: true },
  });

  const report: DrainReport = {
    attempted: 0,
    delivered: 0,
    retrying: 0,
    abandoned: 0,
    not_configured: 0,
    skipped: 0,
  };

  for (const job of due) {
    const adapter = adapters[job.destination];
    if (adapter === undefined) {
      /* A destination string with no adapter in THIS build. Left exactly as it
         is — pending and visible — because deleting or failing somebody else's
         queue is not this worker's call. */
      report.skipped += 1;
      logLine({ job_id: job.id, destination: job.destination, state: "no_adapter", code: null });
      continue;
    }

    /* The guard includes `nextAttemptAt` AS READ, which is what makes the lease
       itself the claim: the first worker moves that column, so a second worker
       holding the old value matches no row and stands down. Status and attempts
       are in the guard too, for the case where another pass already finished
       the job between the read and here. */
    const claimed = await db.landingLeadDelivery.updateMany({
      where: {
        id: job.id,
        status: job.status,
        attempts: job.attempts,
        nextAttemptAt: job.nextAttemptAt,
      },
      data: { nextAttemptAt: new Date(now.getTime() + CLAIM_LEASE_MS) },
    });
    if (claimed.count === 0) {
      report.skipped += 1;
      logLine({ job_id: job.id, destination: job.destination, state: "claim_lost", code: null });
      continue;
    }

    report.attempted += 1;
    const attempt: LandingDeliveryAttempt = {
      job_id: job.id,
      destination: job.destination,
      attempt: job.attempts + 1,
      external_id: job.externalId,
      payload: deliveryPayloadFor(job.lead),
    };

    let outcome: LandingDeliveryOutcome;
    try {
      outcome = await adapter(attempt);
    } catch (err) {
      /* AN ADAPTER THAT THROWS IS A FAILED ATTEMPT, not a crashed drain. The
         message is the destination's own words, truncated; nothing from the
         payload is in scope here. */
      outcome = {
        status: "failed",
        code: "adapter_threw",
        message: err instanceof Error ? err.message : "unknown adapter error",
      };
    }

    const applied = await applyOutcome(job, outcome, now);
    report[applied.counter] += 1;
    logLine({
      job_id: job.id,
      destination: job.destination,
      attempt: attempt.attempt,
      state: applied.status,
      code: outcome.status === "delivered" ? null : outcome.code,
    });
  }

  return report;
}

/** Write one outcome to the job. The ONLY place a delivery status changes.
 *
 *  Note what `not_configured` does NOT do: it does not touch `attempts`. A
 *  retry budget is there to survive an outage; spending it on an integration
 *  nobody has specified yet would abandon every application collected before
 *  the decision, which is precisely the silent loss an outbox exists to
 *  prevent. */
async function applyOutcome(
  job: { id: string; attempts: number },
  outcome: LandingDeliveryOutcome,
  now: Date,
): Promise<{ status: string; counter: keyof DrainReport }> {
  if (outcome.status === "delivered") {
    await db.landingLeadDelivery.update({
      where: { id: job.id },
      data: {
        status: "delivered",
        attempts: job.attempts + 1,
        deliveredAt: now,
        externalId: outcome.external_id,
        lastError: null,
        nextAttemptAt: now,
      },
    });
    return { status: "delivered", counter: "delivered" };
  }

  if (outcome.status === "not_configured") {
    await db.landingLeadDelivery.update({
      where: { id: job.id },
      data: {
        status: "pending",
        lastError: truncateError(outcome.code, outcome.message),
        nextAttemptAt: new Date(now.getTime() + NOT_CONFIGURED_RECHECK_MS),
      },
    });
    return { status: "not_configured", counter: "not_configured" };
  }

  const attempts = job.attempts + 1;
  const exhausted = attempts >= MAX_DELIVERY_ATTEMPTS;
  await db.landingLeadDelivery.update({
    where: { id: job.id },
    data: {
      /* ABANDONED, AND STILL HERE. No delete, no `delivered`, no quiet
         success — a human reads `lastError` and carries the lead across by
         hand, which is the entire reason this table exists. */
      status: exhausted ? "abandoned" : "failed",
      attempts,
      lastError: truncateError(outcome.code, outcome.message),
      nextAttemptAt: exhausted
        ? now
        : new Date(now.getTime() + nextAttemptDelayMs(job.attempts)),
    },
  });
  return exhausted
    ? { status: "abandoned", counter: "abandoned" }
    : { status: "failed", counter: "retrying" };
}

/** The reconciliation view (§11.5's "reviewable queue with alerting"): what is
 *  in the queue, and how old the oldest undelivered application is. That last
 *  number is the one worth alerting on — it answers "is a lead sitting here
 *  that nobody has looked at?" without reading a single contact field. */
export async function outboxSummary(now: Date = new Date()): Promise<OutboxSummary> {
  const grouped = await db.landingLeadDelivery.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const count = (status: string) =>
    grouped.find((g) => g.status === status)?._count._all ?? 0;

  const dueNow = await db.landingLeadDelivery.count({
    where: { status: { in: [...RETRYABLE_STATUSES] }, nextAttemptAt: { lte: now } },
  });
  const oldest = await db.landingLeadDelivery.findFirst({
    where: { status: { not: "delivered" } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });

  return {
    pending: count("pending"),
    failed: count("failed"),
    delivered: count("delivered"),
    abandoned: count("abandoned"),
    due_now: dueNow,
    oldest_undelivered_at: oldest?.createdAt.toISOString() ?? null,
  };
}

/** THE HUMAN'S OTHER HALF OF RECONCILIATION: put an `abandoned` (or stuck)
 *  job back in the queue once the reason it failed has been dealt with. The
 *  retry budget is reset because the operator is asserting that the situation
 *  changed; `externalId` is KEPT, so if a previous attempt did reach the
 *  destination the next one updates that record instead of creating a twin.
 *
 *  A `delivered` job is refused rather than quietly re-sent. */
export async function requeueDelivery(
  jobId: string,
  now: Date = new Date(),
): Promise<{ id: string; status: string }> {
  const job = await db.landingLeadDelivery.findUnique({ where: { id: jobId } });
  if (job === null) throw new ApiError(404, "Delivery job not found");
  if (job.status === "delivered") {
    throw new ApiError(409, "That delivery already succeeded; it will not be sent again");
  }
  const updated = await db.landingLeadDelivery.update({
    where: { id: jobId },
    data: { status: "pending", attempts: 0, nextAttemptAt: now, lastError: job.lastError },
    select: { id: true, status: true },
  });
  logLine({ job_id: jobId, destination: job.destination, state: "requeued", code: null });
  return updated;
}
