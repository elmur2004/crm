import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* The session stub, for the same reason as the intake test: `handleRoute` and
   `requireBsAdmin` live in `@/lib/auth/guards`, which imports the NextAuth
   runtime. Here the stub IS consulted — the drain endpoint is guarded, and two
   of the tests below are about exactly that. */
const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn<() => Promise<{ user?: { id: string } } | null>>(),
}));
vi.mock("@/lib/auth/index", () => ({ auth: authMock }));

import { db } from "@/lib/db";
import { resetDb } from "@/tests/db-reset";
import { parseLandingLeadPayload } from "./lead-schema";
import { prepareLandingLead, saveLandingLead } from "./lead-storage";
import {
  BACKOFF_SCHEDULE_MS,
  CLAIM_LEASE_MS,
  LANDING_ADAPTERS,
  MAX_DELIVERY_ATTEMPTS,
  NOT_CONFIGURED_RECHECK_MS,
  crmAdapter,
  drainOutbox,
  outboxSummary,
  requeueDelivery,
  type LandingDeliveryAdapter,
  type LandingDeliveryAttempt,
} from "./outbox";
import { GET as deliverGet, POST as deliverPost } from "@/app/api/landing/deliver/route";
import { PRIVACY_VERSION } from "@/content/landing/form";
import { CONTENT_OFFER } from "@/content/landing/offers";

/* ============================================================================
   THE DELIVERY OUTBOX — §11.5 and §11.6, under test.

   The claims:
     - the CRM destination is an HONEST SEAM: not-configured, job left pending,
       retry budget unspent, nothing written to the CRM;
     - failures back off on the declared schedule, are BOUNDED, and end as
       `abandoned` — a row that is still there for a human;
     - a delivery preserves the lead id and redelivers through the
       destination's own id, so a retry cannot duplicate;
     - two workers racing on one job deliver it once;
     - the drain endpoint is NOT public;
     - no log line carries the applicant's name, number or address.
   ========================================================================== */

const CONTACT = {
  name: "Hossam Fathallah",
  company: "Fathallah Trading",
  company_link: "fathallah.example",
  whatsapp: "+201119998877",
  email: "hossam.fathallah@fathallah.example",
} as const;

let keySeq = 0;

/** A saved, qualified application and its one pending `crm` job, created
 *  through the REAL intake path so the outbox is tested against rows the
 *  product actually writes. */
async function savedLead(): Promise<{ leadId: string; jobId: string }> {
  keySeq += 1;
  const { payload } = parseLandingLeadPayload({
    submission_key: `outbox-key-${keySeq}-000000`,
    offer: "content",
    offer_version: CONTENT_OFFER.offerVersion,
    copy_version: CONTENT_OFFER.copyVersion,
    form_version: CONTENT_OFFER.formVersion,
    privacy_version: PRIVACY_VERSION,
    market: "egypt",
    currency: "EGP",
    need_detail: "monthly_production",
    budget_band: "60000_100000",
    timing: "within_30_days",
    decision_role: "owner",
    price_seen: true,
    interest: "monthly",
    contact: { ...CONTACT },
    request_contact: true,
    price_context: { entry_threshold: 60_000, basis: "per_month", price_strings: ["60,000"] },
  });
  const saved = await saveLandingLead(payload, prepareLandingLead(payload));
  const job = await db.landingLeadDelivery.findFirstOrThrow({
    where: { leadId: saved.lead_id },
  });
  return { leadId: saved.lead_id, jobId: job.id };
}

/** An adapter double. The REAL `crm` adapter is an honest not-configured seam,
 *  so the delivered/failed branches can only be exercised with a stand-in —
 *  which is clearly what this is, and it never touches a CRM table either. */
function fakeAdapter(
  outcomes: Array<Awaited<ReturnType<LandingDeliveryAdapter>>>,
): { adapter: LandingDeliveryAdapter; calls: LandingDeliveryAttempt[] } {
  const calls: LandingDeliveryAttempt[] = [];
  let i = 0;
  const adapter: LandingDeliveryAdapter = async (attempt) => {
    calls.push(attempt);
    const outcome = outcomes[Math.min(i, outcomes.length - 1)];
    i += 1;
    return outcome;
  };
  return { adapter, calls };
}

const failing = { status: "failed", code: "destination_5xx", message: "upstream unavailable" } as const;

async function jobRow(jobId: string) {
  return db.landingLeadDelivery.findUniqueOrThrow({ where: { id: jobId } });
}

beforeEach(async () => {
  await resetDb();
  authMock.mockReset();
  process.env.AUTH_SECRET ??= "test-secret-for-landing-outbox";
});

afterEach(() => {
  vi.restoreAllMocks();
});

/* ==========================================================================
   1. THE CRM SEAM
   ========================================================================== */

describe("the CRM destination is an honest seam", () => {
  it("reports not-configured, leaves the job pending with a readable error, and spends no attempt", async () => {
    const { jobId } = await savedLead();
    /* The job is queued due NOW by the intake path, so every injected clock in
       this file is anchored to the real present and advanced from there. */
    const now = new Date(Date.now() + 1_000);

    const report = await drainOutbox({ now }); // the REAL adapters
    expect(report).toMatchObject({ attempted: 1, not_configured: 1, delivered: 0, abandoned: 0 });

    const job = await jobRow(jobId);
    expect(job.status).toBe("pending");
    expect(job.attempts).toBe(0); // the retry budget is NOT spent on an unspecified integration
    expect(job.deliveredAt).toBeNull();
    expect(job.externalId).toBeNull();
    expect(job.lastError).toContain("crm_destination_not_configured");
    expect(job.nextAttemptAt.getTime()).toBe(now.getTime() + NOT_CONFIGURED_RECHECK_MS);
  });

  it("never abandons a lead while the integration is unspecified, however often it is drained", async () => {
    const { jobId } = await savedLead();
    for (let i = 0; i < MAX_DELIVERY_ATTEMPTS + 3; i += 1) {
      await drainOutbox({ now: new Date(Date.now() + i * 7_200_000 + 1_000) });
    }
    const job = await jobRow(jobId);
    expect(job.status).toBe("pending");
    expect(job.attempts).toBe(0);
    expect(await db.landingLeadDelivery.count()).toBe(1);
  });

  it("writes nothing to the CRM: the adapter returns a result and touches no table", async () => {
    const { leadId } = await savedLead();
    const before = await db.lead.count();
    const outcome = await crmAdapter({
      job_id: "j",
      destination: "crm",
      attempt: 1,
      external_id: null,
      payload: {} as never,
    });
    expect(outcome.status).toBe("not_configured");
    expect(await db.lead.count()).toBe(before);
    expect(await db.lead.count()).toBe(0);
    /* and the landing row is untouched by the adapter */
    const lead = await db.landingLead.findUniqueOrThrow({ where: { id: leadId } });
    expect(lead.route).toBe("qualified");
  });

  it("is the only destination registered, and the queue holds exactly one job per lead", async () => {
    expect(Object.keys(LANDING_ADAPTERS)).toEqual(["crm"]);
    const { leadId } = await savedLead();
    await expect(
      db.landingLeadDelivery.create({
        data: { leadId, destination: "crm", nextAttemptAt: new Date() },
      }),
    ).rejects.toThrow(); // @@unique([leadId, destination])
    expect(await db.landingLeadDelivery.count()).toBe(1);
  });
});

/* ==========================================================================
   2. BACKOFF, BOUNDED RETRIES, AND ABANDONMENT
   ========================================================================== */

describe("failures back off, are bounded, and end in a row a human can still see", () => {
  it("follows the declared schedule and abandons without deleting", async () => {
    const { jobId } = await savedLead();
    const { adapter, calls } = fakeAdapter([failing]);
    const start = Date.now();

    for (let attempt = 1; attempt <= MAX_DELIVERY_ATTEMPTS; attempt += 1) {
      const now = new Date(start + attempt * 86_400_000); // always past due
      const report = await drainOutbox({ now, adapters: { crm: adapter } });
      const job = await jobRow(jobId);

      expect(job.attempts).toBe(attempt);
      expect(job.lastError).toContain("destination_5xx");
      expect(job.deliveredAt).toBeNull();

      if (attempt < MAX_DELIVERY_ATTEMPTS) {
        expect(report).toMatchObject({ attempted: 1, retrying: 1, abandoned: 0 });
        expect(job.status).toBe("failed");
        /* EXPONENTIAL, and exactly the published schedule */
        expect(job.nextAttemptAt.getTime() - now.getTime()).toBe(
          BACKOFF_SCHEDULE_MS[attempt - 1],
        );
      } else {
        expect(report).toMatchObject({ attempted: 1, abandoned: 1, retrying: 0 });
        expect(job.status).toBe("abandoned");
      }
    }

    expect(calls).toHaveLength(MAX_DELIVERY_ATTEMPTS);

    /* STILL HERE, with its lead and its last words. Nothing is ever dropped. */
    const job = await jobRow(jobId);
    expect(job.status).toBe("abandoned");
    expect(job.lastError).toContain("upstream unavailable");
    expect(await db.landingLeadDelivery.count()).toBe(1);
    expect(await db.landingLead.count()).toBe(1);

    /* and an abandoned job is NOT picked up again by the worker */
    const after = await drainOutbox({
      now: new Date(start + 90 * 86_400_000),
      adapters: { crm: adapter },
    });
    expect(after.attempted).toBe(0);
    expect(calls).toHaveLength(MAX_DELIVERY_ATTEMPTS);
  });

  it("does not attempt a job before its next attempt is due", async () => {
    const { jobId } = await savedLead();
    const { adapter } = fakeAdapter([failing]);
    const now = new Date(Date.now() + 1_000);

    await drainOutbox({ now, adapters: { crm: adapter } });
    const job = await jobRow(jobId);
    expect(job.status).toBe("failed");

    const tooSoon = await drainOutbox({
      now: new Date(now.getTime() + BACKOFF_SCHEDULE_MS[0] - 1_000),
      adapters: { crm: adapter },
    });
    expect(tooSoon.attempted).toBe(0);
    expect((await jobRow(jobId)).attempts).toBe(1);

    const due = await drainOutbox({
      now: new Date(now.getTime() + BACKOFF_SCHEDULE_MS[0]),
      adapters: { crm: adapter },
    });
    expect(due.attempted).toBe(1);
  });

  it("treats an adapter that throws as one failed attempt, not a crashed drain", async () => {
    const { jobId } = await savedLead();
    const thrower: LandingDeliveryAdapter = async () => {
      throw new Error("socket hang up");
    };
    const report = await drainOutbox({ adapters: { crm: thrower } });
    expect(report).toMatchObject({ attempted: 1, retrying: 1 });
    const job = await jobRow(jobId);
    expect(job.status).toBe("failed");
    expect(job.attempts).toBe(1);
    expect(job.lastError).toContain("adapter_threw");
  });
});

/* ==========================================================================
   3. A RETRY CANNOT DUPLICATE
   ========================================================================== */

describe("delivery preserves the lead id and redelivers idempotently", () => {
  it("carries the lead id across and keeps the destination's id for the next attempt", async () => {
    const { leadId, jobId } = await savedLead();
    const { adapter, calls } = fakeAdapter([
      failing,
      { status: "delivered", external_id: "crm-record-1" },
    ]);
    const now = new Date(Date.now() + 1_000);

    await drainOutbox({ now, adapters: { crm: adapter } });
    expect(calls[0].payload.lead_id).toBe(leadId);
    expect(calls[0].external_id).toBeNull();
    expect(calls[0].attempt).toBe(1);

    /* a crashed first attempt that DID reach the destination: the id is known */
    await db.landingLeadDelivery.update({
      where: { id: jobId },
      data: { externalId: "crm-record-1" },
    });

    await drainOutbox({
      now: new Date(now.getTime() + BACKOFF_SCHEDULE_MS[0]),
      adapters: { crm: adapter },
    });
    /* THE UPSERT KEY reached the adapter, so attempt two updates the record
       attempt one made instead of minting a twin */
    expect(calls[1].external_id).toBe("crm-record-1");
    expect(calls[1].attempt).toBe(2);
    expect(calls[1].payload.lead_id).toBe(leadId);

    const job = await jobRow(jobId);
    expect(job.status).toBe("delivered");
    expect(job.externalId).toBe("crm-record-1");
    expect(job.deliveredAt).not.toBeNull();
    expect(job.lastError).toBeNull();
    expect(await db.landingLeadDelivery.count()).toBe(1);
  });

  it("does not attempt a delivered job again", async () => {
    const { jobId } = await savedLead();
    const { adapter, calls } = fakeAdapter([{ status: "delivered", external_id: "crm-2" }]);
    await drainOutbox({ adapters: { crm: adapter } });
    expect((await jobRow(jobId)).status).toBe("delivered");

    const again = await drainOutbox({
      now: new Date(Date.now() + 86_400_000),
      adapters: { crm: adapter },
    });
    expect(again.attempted).toBe(0);
    expect(calls).toHaveLength(1);
  });

  it("delivers once when two workers drain the same job together", async () => {
    await savedLead();
    let inFlight = 0;
    let maxInFlight = 0;
    const calls: string[] = [];
    const slow: LandingDeliveryAdapter = async (attempt) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      calls.push(attempt.job_id);
      await new Promise((r) => setTimeout(r, 25));
      inFlight -= 1;
      return { status: "delivered", external_id: "crm-3" };
    };

    const [a, b] = await Promise.all([
      drainOutbox({ adapters: { crm: slow } }),
      drainOutbox({ adapters: { crm: slow } }),
    ]);

    expect(calls).toHaveLength(1); // the lease is the claim
    expect(maxInFlight).toBe(1);
    expect(a.attempted + b.attempted).toBe(1);
    /* The loser either lost the guarded claim (skipped) or never saw the row,
       because the winner had already pushed `nextAttemptAt` out to its lease.
       Both are the mechanism working; neither is a second delivery. */
    expect(a.skipped + b.skipped).toBeLessThanOrEqual(1);
    expect(await db.landingLeadDelivery.count()).toBe(1);
  });

  it("leaves a destination this build has no adapter for exactly as it is", async () => {
    const { leadId } = await savedLead();
    const other = await db.landingLeadDelivery.create({
      data: { leadId, destination: "sheet", nextAttemptAt: new Date(0) },
    });
    const report = await drainOutbox({ adapters: {} });
    expect(report.skipped).toBe(2);
    expect(report.attempted).toBe(0);
    const row = await jobRow(other.id);
    expect(row.status).toBe("pending");
    expect(row.attempts).toBe(0);
  });
});

/* ==========================================================================
   4. RECONCILIATION
   ========================================================================== */

describe("reconciliation", () => {
  it("summarizes the queue and names the oldest undelivered application", async () => {
    const { jobId } = await savedLead();
    await savedLead();
    const { adapter } = fakeAdapter([{ status: "delivered", external_id: "crm-4" }]);
    await drainOutbox({ limit: 1, adapters: { crm: adapter } });

    const summary = await outboxSummary();
    expect(summary.delivered).toBe(1);
    expect(summary.pending).toBe(1);
    expect(summary.oldest_undelivered_at).not.toBeNull();
    expect(summary.pending + summary.delivered).toBe(2);
    expect(await db.landingLeadDelivery.count()).toBe(2);
    expect([jobId]).toHaveLength(1);
  });

  it("requeues an abandoned job with its external id intact, and refuses to resend a delivered one", async () => {
    const { jobId } = await savedLead();
    await db.landingLeadDelivery.update({
      where: { id: jobId },
      data: {
        status: "abandoned",
        attempts: MAX_DELIVERY_ATTEMPTS,
        externalId: "crm-5",
        lastError: "destination_5xx: upstream unavailable",
      },
    });

    const requeued = await requeueDelivery(jobId);
    expect(requeued.status).toBe("pending");
    const job = await jobRow(jobId);
    expect(job.attempts).toBe(0);
    expect(job.externalId).toBe("crm-5"); // so the retry UPDATES, not duplicates
    expect(job.lastError).toContain("destination_5xx");

    await db.landingLeadDelivery.update({
      where: { id: jobId },
      data: { status: "delivered", deliveredAt: new Date() },
    });
    await expect(requeueDelivery(jobId)).rejects.toMatchObject({ status: 409 });
  });
});

/* ==========================================================================
   5. THE ENDPOINT IS NOT PUBLIC
   ========================================================================== */

describe("the drain endpoint", () => {
  async function asUser(roles: string[] | null) {
    if (roles === null) {
      authMock.mockResolvedValue(null);
      return;
    }
    const user = await db.user.create({
      data: {
        name: "Drainer",
        email: `drain-${Math.random().toString(36).slice(2)}@bsystems.example`,
        passwordHash: "x",
        registrationStatus: "approved",
        roles: { create: roles.map((role) => ({ role })) },
      },
    });
    authMock.mockResolvedValue({ user: { id: user.id } });
  }

  it("refuses an anonymous caller with 401", async () => {
    await savedLead();
    await asUser(null);
    expect((await deliverPost(new Request("http://localhost/api/landing/deliver", { method: "POST" }))).status).toBe(401);
    expect((await deliverGet()).status).toBe(401);
    expect((await db.landingLeadDelivery.findFirstOrThrow()).attempts).toBe(0);
  });

  it("refuses a signed-in non-admin with 403", async () => {
    await savedLead();
    await asUser(["bsystems_sales"]);
    const res = await deliverPost(
      new Request("http://localhost/api/landing/deliver", { method: "POST" }),
    );
    expect(res.status).toBe(403);
  });

  it("lets a B-Systems admin drain and read the queue", async () => {
    await savedLead();
    await asUser(["bsystems_admin"]);

    const get = await deliverGet();
    expect(get.status).toBe(200);
    expect((await get.json()).pending).toBe(1);

    const post = await deliverPost(
      new Request("http://localhost/api/landing/deliver", { method: "POST" }),
    );
    expect(post.status).toBe(200);
    const body = (await post.json()) as {
      report: Record<string, number>;
      summary: Record<string, unknown>;
    };
    /* the REAL adapter runs here: the honest seam, through the endpoint */
    expect(body.report.attempted).toBe(1);
    expect(body.report.not_configured).toBe(1);
    expect(body.summary.pending).toBe(1);
  });
});

/* ==========================================================================
   6. THE LOGS (§11.9)
   ========================================================================== */

describe("the outbox logs", () => {
  it("carry job ids, states and codes — and no contact data", async () => {
    const lines: string[] = [];
    const capture = (...args: unknown[]) => {
      lines.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
    };
    const { jobId } = await savedLead();
    vi.spyOn(console, "info").mockImplementation(capture);
    vi.spyOn(console, "warn").mockImplementation(capture);
    vi.spyOn(console, "error").mockImplementation(capture);
    vi.spyOn(console, "log").mockImplementation(capture);

    await drainOutbox(); // the real seam
    const { adapter } = fakeAdapter([failing]);
    await drainOutbox({
      now: new Date(Date.now() + NOT_CONFIGURED_RECHECK_MS + CLAIM_LEASE_MS + 1_000),
      adapters: { crm: adapter },
    });
    await requeueDelivery(jobId);

    const all = lines.join("\n");
    expect(all).toContain("[landing-outbox]");
    expect(all).toContain("not_configured");
    for (const secret of [
      CONTACT.name,
      CONTACT.company,
      CONTACT.whatsapp,
      CONTACT.email,
      CONTACT.company_link,
    ]) {
      expect(all).not.toContain(secret);
    }
  });
});

/* ============================================================================
   THE OUTBOX SIDE OF IDEMPOTENCY — asserted again after the intake audit.

   The audit's finding (d) changed what a REPLAYED submission key is answered
   with (no new booking session, and a refusal when the body is not the
   applicant's). It must not have changed what a replay WRITES, because the
   whole promise of §11.1 is one row and ONE DELIVERY JOB however many times a
   flaky phone network repeats the POST. These are guarantee tests, not
   regression tests: they held before the audit's fixes and they hold after.
   ========================================================================== */

describe("a replayed submission key creates no second delivery job", () => {
  it("re-saving the same application leaves exactly one pending job", async () => {
    const { payload } = parseLandingLeadPayload({
      submission_key: `outbox-replay-key-000001`,
      offer: "content",
      offer_version: CONTENT_OFFER.offerVersion,
      copy_version: CONTENT_OFFER.copyVersion,
      form_version: CONTENT_OFFER.formVersion,
      privacy_version: PRIVACY_VERSION,
      market: "egypt",
      currency: "EGP",
      need_detail: "monthly_production",
      budget_band: "60000_100000",
      timing: "within_30_days",
      decision_role: "owner",
      price_seen: true,
      interest: "monthly",
      contact: { ...CONTACT },
      request_contact: true,
      price_context: { entry_threshold: 60_000, basis: "per_month", price_strings: ["60,000"] },
    });

    const first = await saveLandingLead(payload, prepareLandingLead(payload));
    const second = await saveLandingLead(payload, prepareLandingLead(payload));
    const third = await saveLandingLead(payload, prepareLandingLead(payload));

    expect(first.replayed).toBe(false);
    expect(second.replayed).toBe(true);
    expect(third.replayed).toBe(true);
    for (const again of [second, third]) {
      expect(again.lead_id).toBe(first.lead_id);
      expect(again.route).toBe(first.route);
      expect(again.reason).toBe(first.reason);
      expect(again.delivery_jobs).toBe(1);
    }

    expect(await db.landingLead.count()).toBe(1);
    expect(await db.landingLeadDelivery.count()).toBe(1);
    const job = await db.landingLeadDelivery.findFirstOrThrow({
      where: { leadId: first.lead_id },
    });
    expect(job.status).toBe("pending");
    expect(job.attempts).toBe(0);

    /* and one drain still sees one job */
    const summary = await outboxSummary();
    expect(summary.pending).toBe(1);
  });
});
