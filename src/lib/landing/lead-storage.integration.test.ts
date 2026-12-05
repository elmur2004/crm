import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* The ONE piece of the request that cannot come from the database: the session.
   This route is PUBLIC and calls no guard — but `handleRoute` lives in
   `@/lib/auth/guards`, which imports the NextAuth runtime, so the house
   precedent (whatsapp-mark.integration.test.ts) stubs it by module path. The
   stub is never consulted by the submit route; it exists only so the import
   graph stays a test-weight one. */
const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn<() => Promise<{ user?: { id: string } } | null>>(),
}));
vi.mock("@/lib/auth/index", () => ({ auth: authMock }));

import { db } from "@/lib/db";
import { resetDb } from "@/tests/db-reset";
import { POST, resetLandingRateLimiter, RATE_LIMITS } from "@/app/api/landing/lead/route";
import { parseLandingLeadPayload, type LandingLeadPayload } from "./lead-schema";
import {
  buildFrozenPriceContext,
  prepareLandingLead,
  readBySubmissionKey,
  saveLandingLead,
  FROZEN_PRICE_CONTEXT_SCHEMA,
} from "./lead-storage";
import { PRIVACY_VERSION } from "@/content/landing/form";
import { CONTENT_OFFER } from "@/content/landing/offers";

/* ============================================================================
   SERVER LEAD INTAKE — the production blocker, under test.

   LANDING_BRIEF.md §11 is the specification and these are its claims, each one
   asserted against the REAL route handler, the REAL Zod schema, the REAL
   qualification function and the REAL Postgres:

     - a qualified application round-trips to a durable row and a delivery job;
     - the price context is FROZEN as what he was shown;
     - a route posted by the browser changes NOTHING;
     - a retry with the same submission key is ONE row, ONE job, ONE answer —
       including when the two attempts race;
     - a failed write is a non-2xx that persisted nothing, never a success;
     - no log line carries the applicant's name, number or address.
   ========================================================================== */

/* THE CONTACT DATA IN THIS FILE IS INVENTED FOR THE TEST and is deliberately
   distinctive, because the last test in the file greps every captured log line
   for these exact strings. */
const CONTACT = {
  name: "Zahraa Marzouk",
  company: "Marzouk Mills",
  company_link: "@marzoukmills",
  whatsapp: "+201002003040",
  email: "zahraa.marzouk@marzoukmills.example",
} as const;

const PRICE_LINE = "يبدأ من 60,000 جنيه شهريًا";

let keySeq = 0;
function freshKey(label: string): string {
  keySeq += 1;
  return `sub-${label}-${keySeq}-0000000000`;
}

/** A complete, VALID /content application from Egypt that the routing table
 *  answers `qualified`: a supported need, a start inside 30 days, an approved
 *  market, a band whose floor reaches the 60,000 entry threshold, and an owner
 *  who can decide. Every test below starts from this and changes one thing. */
function wirePayload(over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    submission_key: freshKey("base"),
    offer: "content",
    offer_version: CONTENT_OFFER.offerVersion,
    copy_version: CONTENT_OFFER.copyVersion,
    form_version: CONTENT_OFFER.formVersion,
    privacy_version: PRIVACY_VERSION,
    market: "egypt",
    currency: "EGP",
    need_detail: "monthly_production",
    need_note: "محتاجين ٨ فيديوهات في الشهر",
    budget_band: "60000_100000",
    timing: "within_30_days",
    decision_role: "owner",
    price_seen: true,
    interest: "monthly",
    contact: { ...CONTACT },
    request_contact: true,
    marketing_opt_in: false,
    price_context: {
      entry_threshold: 60_000,
      basis: "per_month",
      price_strings: [PRICE_LINE],
    },
    attribution: {
      first_touch: { utm_source: "facebook", utm_campaign: "content_q4" },
      last_non_direct_touch: { utm_source: "facebook" },
      landing_variant: "default",
    },
    ...over,
  };
}

let ipSeq = 0;
/** One request. A fresh client key per call, so the per-client window of one
 *  test can never throttle another. */
async function post(
  body: unknown,
  opts: { ip?: string } = {},
): Promise<{ status: number; json: Record<string, unknown> }> {
  ipSeq += 1;
  const res = await POST(
    new Request("http://localhost/api/landing/lead", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": opts.ip ?? `198.51.100.${ipSeq % 250}`,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
  return { status: res.status, json: (await res.json()) as Record<string, unknown> };
}

function payloadOf(wire: Record<string, unknown>): LandingLeadPayload {
  return parseLandingLeadPayload(wire).payload;
}

beforeEach(async () => {
  await resetDb();
  resetLandingRateLimiter();
  /* The booking module signs its session with AUTH_SECRET (it falls back to it
     by design). Set here so the response's booking seam is exercised rather
     than silently caught. */
  process.env.AUTH_SECRET ??= "test-secret-for-landing-intake";
});

afterEach(() => {
  vi.restoreAllMocks();
});

/* ==========================================================================
   1. THE ROUND TRIP (§11.3, §11.4)
   ========================================================================== */

describe("a qualified application round-trips to durable storage", () => {
  it("saves the lead and its delivery job, and answers only after the commit", async () => {
    const wire = wirePayload();
    const { status, json } = await post(wire);

    expect(status).toBe(201);
    expect(json.saved).toBe(true);
    expect(json.route).toBe("qualified");
    expect(json.reason).toBeNull();
    expect(json.replayed).toBe(false);
    expect(typeof json.lead_id).toBe("string");
    expect(typeof json.request_id).toBe("string");

    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: json.lead_id as string },
      include: { deliveries: true },
    });

    /* the answers, as stored */
    expect(lead.submissionKey).toBe(wire.submission_key);
    expect(lead.offer).toBe("content");
    expect(lead.market).toBe("egypt");
    expect(lead.currency).toBe("EGP");
    expect(lead.budgetBand).toBe("60000_100000");
    expect(lead.needDetail).toBe("monthly_production");
    expect(lead.priceSeen).toBe(true);
    expect(lead.requestContact).toBe(true);
    expect(lead.marketingOptIn).toBe(false);
    expect(lead.name).toBe(CONTACT.name);
    expect(lead.whatsapp).toBe(CONTACT.whatsapp);

    /* the decision, and WHO made it */
    expect(lead.route).toBe("qualified");
    expect(lead.routeReason).toBeNull();
    expect(lead.routeSource).toBe("server");

    /* ONE delivery job, due immediately, nothing attempted yet */
    expect(lead.deliveries).toHaveLength(1);
    expect(lead.deliveries[0].destination).toBe("crm");
    expect(lead.deliveries[0].status).toBe("pending");
    expect(lead.deliveries[0].attempts).toBe(0);
    expect(lead.deliveries[0].deliveredAt).toBeNull();
  });

  it("normalizes the one phone entry and keeps the optional fields optional", async () => {
    const { json } = await post(
      wirePayload({
        contact: {
          name: " Nour  ",
          company: "Nour Studio",
          whatsapp: "+20 100 200-3050",
          /* no email, no company link: a manual-review application must not
             need either (§10, acceptance check 16.5) */
        },
        budget_band: "unknown",
      }),
    );
    const lead = await db.landingLead.findUniqueOrThrow({ where: { id: json.lead_id as string } });
    expect(lead.whatsapp).toBe("+201002003050");
    expect(lead.name).toBe("Nour");
    expect(lead.email).toBeNull();
    expect(lead.companyLink).toBeNull();
    expect(lead.route).toBe("manual_review");
    expect(lead.routeReason).toBe("budget_unknown");
  });

  it("hands a qualified lead the booking session the booking module mints, and an unfit one nothing", async () => {
    const qualified = await post(wirePayload());
    expect(qualified.json.booking).not.toBeNull();
    expect(typeof (qualified.json.booking as { token: string }).token).toBe("string");

    /* not_fit gets no calendar — and still saves */
    const unfit = await post(wirePayload({ budget_band: "below_18000" }));
    expect(unfit.json.saved).toBe(true);
    expect(unfit.json.route).toBe("not_fit");
    expect(unfit.json.booking).toBeNull();
  });
});

/* ==========================================================================
   2. THE FROZEN PRICE CONTEXT (§11.3's "immutable submitted context")
   ========================================================================== */

describe("the price context is frozen as what he was shown", () => {
  it("records the server's figures, the page's declaration, and the comparison", async () => {
    const { json } = await post(wirePayload());
    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: json.lead_id as string },
    });
    const frozen = JSON.parse(lead.frozenPriceContext);

    expect(frozen.schema).toBe(FROZEN_PRICE_CONTEXT_SCHEMA);
    expect(frozen.market_served).toBe(true);
    expect(frozen.currency).toBe("EGP");
    expect(frozen.entry_threshold).toBe(60_000);
    expect(frozen.basis).toBe("per_month");
    expect(frozen.budget_band).toEqual({
      id: "60000_100000",
      resolved: true,
      min: 60_000,
      max: 100_000,
    });
    expect(frozen.price_seen).toBe(true);
    /* the one fact only the browser has: the exact line he read */
    expect(frozen.client_declared.price_strings).toEqual([PRICE_LINE]);
    expect(frozen.client_declared.price_strings_declared).toBe(true);
    expect(frozen.server_versions.offer_version).toBe(CONTENT_OFFER.offerVersion);
    expect(frozen.server_versions.privacy_version).toBe(PRIVACY_VERSION);
    expect(frozen.matches_server).toEqual({
      versions: true,
      currency: true,
      entry_threshold: true,
      basis: true,
    });
  });

  it("stores the SERVER's currency and records the disagreement when the page claims another", async () => {
    /* a tampered or stale page claiming dollars and a $1,500 threshold for an
       Egyptian application */
    const { json } = await post(
      wirePayload({
        currency: "USD",
        price_context: { entry_threshold: 1_500, basis: "per_project", price_strings: [] },
      }),
    );
    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: json.lead_id as string },
    });
    const frozen = JSON.parse(lead.frozenPriceContext);

    expect(lead.currency).toBe("EGP"); // offers.ts wins, always
    expect(frozen.currency).toBe("EGP");
    expect(frozen.entry_threshold).toBe(60_000);
    expect(frozen.client_declared.currency).toBe("USD");
    expect(frozen.client_declared.entry_threshold).toBe(1_500);
    expect(frozen.matches_server.currency).toBe(false);
    expect(frozen.matches_server.entry_threshold).toBe(false);
    expect(frozen.matches_server.basis).toBe(false);
    /* and the money claim never reached the route: the band's floor still
       cleared the REAL threshold */
    expect(lead.route).toBe("qualified");
  });

  it("says plainly that an unserved market had no approved price list", () => {
    const frozen = buildFrozenPriceContext(
      payloadOf(wirePayload({ market: "other", budget_band: "60000_100000" })),
    );
    expect(frozen.market_served).toBe(false);
    expect(frozen.currency).toBeNull();
    expect(frozen.entry_threshold).toBeNull();
    expect(frozen.matches_server.currency).toBe(false);
  });
});

/* ==========================================================================
   3. THE CLIENT DOES NOT GET A VOTE (§10, §11.2)
   ========================================================================== */

describe("a route posted by the browser changes nothing", () => {
  it("ignores a manipulated `qualified` on an application the table rejects", async () => {
    const { status, json } = await post(
      wirePayload({
        /* the hand-edited claim */
        route: "qualified",
        route_reason: null,
        /* the answers: a budget whose floor is below the entry threshold */
        budget_band: "18000_60000",
      }),
    );

    expect(status).toBe(201);
    expect(json.route).toBe("not_fit");
    expect(json.reason).toBe("budget");
    expect(json.booking).toBeNull();

    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: json.lead_id as string },
    });
    expect(lead.route).toBe("not_fit");
    expect(lead.routeReason).toBe("budget");
    expect(lead.routeSource).toBe("server");
  });

  it("ignores it on a `later` application too, and keeps the honest reason", async () => {
    const { json } = await post(
      wirePayload({ route: "qualified", timing: "exploring", budget_band: "below_18000" }),
    );
    /* timing outranks budget (acceptance check 16.6): he is never told his
       money is short */
    expect(json.route).toBe("later");
    expect(json.reason).toBe("timing");
  });

  it("drops the client's route before it can reach the payload type at all", () => {
    const parsed = payloadOf(wirePayload({ route: "qualified", route_reason: "service" }));
    expect("route" in parsed).toBe(false);
    expect("route_reason" in parsed).toBe(false);
    expect(prepareLandingLead(parsed).route).toBe("qualified"); // the server's own answer
  });
});

/* ==========================================================================
   4. IDEMPOTENCY (§11.1, §11.3)
   ========================================================================== */

describe("one submission key is one application", () => {
  it("answers a retry with the same lead id, route and reason, and writes nothing", async () => {
    const wire = wirePayload({ submission_key: freshKey("retry") });

    const first = await post(wire);
    const second = await post(wire);
    const third = await post(wire);

    expect(first.status).toBe(201);
    expect(first.json.replayed).toBe(false);
    expect(second.status).toBe(200);
    expect(second.json.replayed).toBe(true);
    expect(second.json.saved).toBe(true);
    expect(second.json.lead_id).toBe(first.json.lead_id);
    expect(second.json.route).toBe(first.json.route);
    expect(second.json.reason).toBe(first.json.reason);
    expect(third.json.lead_id).toBe(first.json.lead_id);

    expect(await db.landingLead.count()).toBe(1);
    expect(await db.landingLeadDelivery.count()).toBe(1);
  });

  it("answers a retry with the FIRST attempt's route even if the answers changed under it", async () => {
    const key = freshKey("stale");
    const first = await post(wirePayload({ submission_key: key }));
    expect(first.json.route).toBe("qualified");

    /* same key, different answers — a tampered replay trying to re-decide */
    const second = await post(
      wirePayload({ submission_key: key, budget_band: "below_18000", timing: "exploring" }),
    );
    expect(second.json.lead_id).toBe(first.json.lead_id);
    expect(second.json.route).toBe("qualified");
    expect(await db.landingLead.count()).toBe(1);

    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: first.json.lead_id as string },
    });
    expect(lead.budgetBand).toBe("60000_100000"); // the first attempt's row, untouched
  });

  it("survives the RACE: two concurrent submits with one key make one row and one job", async () => {
    const wire = wirePayload({ submission_key: freshKey("race") });
    const [a, b] = await Promise.all([post(wire), post(wire)]);

    expect(a.json.saved).toBe(true);
    expect(b.json.saved).toBe(true);
    expect(a.json.lead_id).toBe(b.json.lead_id);
    expect(a.json.route).toBe(b.json.route);
    expect(await db.landingLead.count()).toBe(1);
    expect(await db.landingLeadDelivery.count()).toBe(1);

    /* exactly one of the two did the writing */
    expect([a.json.replayed, b.json.replayed].filter((r) => r === false)).toHaveLength(1);
  });

  it("lets the same person apply twice on purpose, with two keys", async () => {
    const one = await post(wirePayload({ submission_key: freshKey("twice-a") }));
    const two = await post(
      wirePayload({ submission_key: freshKey("twice-b"), offer: "content" }),
    );
    expect(one.json.lead_id).not.toBe(two.json.lead_id);
    expect(await db.landingLead.count()).toBe(2);
    expect(await db.landingLeadDelivery.count()).toBe(2);
  });
});

/* ==========================================================================
   5. A FAILED WRITE IS NEVER A SUCCESS (§11.7)
   ========================================================================== */

describe("a failed write", () => {
  it("returns a retryable non-2xx and persists nothing", async () => {
    const wire = wirePayload({ submission_key: freshKey("fail") });
    const tx = vi
      .spyOn(db, "$transaction")
      .mockRejectedValueOnce(new Error("connection terminated unexpectedly"));

    const { status, json } = await post(wire);

    expect(tx).toHaveBeenCalled();
    expect(status).toBe(503); // retryable, and NOT 2xx
    expect(json.saved).toBeUndefined();
    expect(typeof json.error).toBe("string");

    /* nothing at all was written — not a lead, not a job */
    expect(await db.landingLead.count()).toBe(0);
    expect(await db.landingLeadDelivery.count()).toBe(0);
    expect(await readBySubmissionKey(wire.submission_key as string)).toBeNull();

    /* and the retry with the SAME key succeeds, which is the whole point of
       returning a retryable error */
    tx.mockRestore();
    const retry = await post(wire);
    expect(retry.status).toBe(201);
    expect(retry.json.saved).toBe(true);
    expect(await db.landingLead.count()).toBe(1);
  });

  it("rolls the delivery job back with the lead when the job insert fails", async () => {
    const wire = wirePayload({ submission_key: freshKey("job-fail") });
    const payload = payloadOf(wire);
    const prepared = prepareLandingLead(payload);

    /* BREAK THE SECOND HALF OF THE TRANSACTION ONLY. The real transaction
       runs, the lead insert really happens inside it, and the delivery insert
       throws — so what is asserted below is Postgres rolling the committed-
       looking lead back, not a mock standing in for it. */
    const realTransaction = db.$transaction.bind(db);
    let jobInsertAttempted = false;
    vi.spyOn(db, "$transaction").mockImplementationOnce(((fn: (tx: unknown) => unknown) =>
      realTransaction(async (tx: unknown) =>
        fn(
          new Proxy(tx as object, {
            get(target, prop, receiver) {
              if (prop === "landingLeadDelivery") {
                return {
                  createMany: async () => {
                    jobInsertAttempted = true;
                    throw new Error("outbox insert failed");
                  },
                };
              }
              return Reflect.get(target, prop, receiver);
            },
          }),
        ),
      )) as never);

    await expect(saveLandingLead(payload, prepared)).rejects.toThrow();
    expect(jobInsertAttempted).toBe(true);
    expect(await db.landingLead.count()).toBe(0); // both or neither
    expect(await db.landingLeadDelivery.count()).toBe(0);
  });
});

/* ==========================================================================
   6. VALIDATION (§11.2) — and the approved copy
   ========================================================================== */

describe("validation", () => {
  it("rejects an unknown field", async () => {
    const { status } = await post(wirePayload({ internal_score: 92 }));
    expect(status).toBe(400);
    expect(await db.landingLead.count()).toBe(0);
  });

  it("rejects a malformed body", async () => {
    const { status } = await post("{not json");
    expect(status).toBe(400);
  });

  it("refuses a missing consent with the approved Arabic message", async () => {
    const { status, json } = await post(wirePayload({ request_contact: false }));
    expect(status).toBe(400);
    expect(json.error).toBe(
      "محتاجين موافقتك على التواصل بخصوص الطلب عشان نرد عليك.",
    );
    expect(await db.landingLead.count()).toBe(0);
  });

  it("refuses an unacknowledged price with the approved message", async () => {
    const { status, json } = await post(wirePayload({ price_seen: false }));
    expect(status).toBe(400);
    expect(json.error).toBe("أكّد إنك اطلعت على سعر البداية ومدة التعاقد قبل الإرسال.");
  });

  it("fails an ENGLISH page in English", async () => {
    const { json } = await post(
      wirePayload({
        offer: "agencies",
        offer_version: CONTENT_OFFER.offerVersion,
        need_detail: "video_editing",
        budget_band: "40000_70000",
        request_contact: false,
      }),
    );
    expect(json.error).toBe(
      "We need your permission to contact you about this request before we can reply.",
    );
  });

  it("refuses a band this market never offered, and a need this page does not sell", async () => {
    const band = await post(wirePayload({ budget_band: "1500_2500" })); // a Gulf band
    expect(band.status).toBe(400);
    const need = await post(wirePayload({ need_detail: "brand_identity" })); // branding's
    expect(need.status).toBe(400);
    expect(await db.landingLead.count()).toBe(0);
  });

  it("requires the decision path only of a representative, and discards it otherwise", async () => {
    const silent = await post(wirePayload({ decision_role: "representative" }));
    expect(silent.status).toBe(400);

    const answered = await post(
      wirePayload({
        decision_role: "representative",
        decision_path: "internal_process_to_confirm",
      }),
    );
    expect(answered.json.route).toBe("qualified"); // a known process IS an answer

    /* an owner was never asked, so the answer is not stored even if posted */
    const owner = await post(
      wirePayload({ decision_role: "owner", decision_path: "decision_maker_can_join" }),
    );
    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: owner.json.lead_id as string },
    });
    expect(lead.decisionPath).toBeNull();
  });

  it("refuses a number with no country code, and keeps the honest message", async () => {
    const { status, json } = await post(
      wirePayload({ contact: { ...CONTACT, whatsapp: "01002003040" } }),
    );
    expect(status).toBe(400);
    expect(String(json.error)).toContain("+20");
  });

  it("refuses a filled honeypot without pretending to have saved anything", async () => {
    const { status, json } = await post(wirePayload({ honeypot: "http://spam.example" }));
    expect(status).toBe(400);
    expect(json.saved).toBeUndefined();
    expect(await db.landingLead.count()).toBe(0);
  });

  it("drops unexpanded ad macros and unpermitted attribution keys instead of refusing the lead", async () => {
    const { json } = await post(
      wirePayload({
        attribution: {
          first_touch: {
            utm_source: "{{site_source_name}}",
            utm_campaign: "ramadan",
            visitor_email: "leak@example.com",
          },
          last_non_direct_touch: {},
          landing_variant: "b",
        },
      }),
    );
    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: json.lead_id as string },
    });
    const attribution = JSON.parse(lead.attribution);
    expect(attribution.first_touch).toEqual({ utm_campaign: "ramadan" });
    expect(attribution.landing_variant).toBe("b");
    expect(lead.attribution).not.toContain("leak@example.com");
  });

  it("throttles a client that submits too often, and says when to come back", async () => {
    const ip = "203.0.113.77";
    let last = await post(wirePayload(), { ip });
    for (let i = 1; i < RATE_LIMITS.client.limit; i += 1) {
      last = await post(wirePayload(), { ip });
      expect(last.status).toBe(201);
    }
    const blocked = await post(wirePayload(), { ip });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.json.retry_after)).toBeGreaterThan(0);
    expect(await db.landingLead.count()).toBe(RATE_LIMITS.client.limit);
  });
});

/* ==========================================================================
   7. THE LOGS (§11.9)
   ========================================================================== */

describe("the logs", () => {
  it("carry a request id, a state and codes — and no contact data at all", async () => {
    const lines: string[] = [];
    const capture = (...args: unknown[]) => {
      lines.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
    };
    vi.spyOn(console, "info").mockImplementation(capture);
    vi.spyOn(console, "warn").mockImplementation(capture);
    vi.spyOn(console, "error").mockImplementation(capture);
    vi.spyOn(console, "log").mockImplementation(capture);

    const wire = wirePayload({ submission_key: freshKey("logs") });
    await post(wire); // saved
    await post(wire); // replayed
    await post(wirePayload({ request_contact: false })); // refused

    const all = lines.join("\n");
    expect(lines.length).toBeGreaterThan(0);
    expect(all).toContain("request_id");
    expect(all).toContain("[landing-lead]");

    /* THE CLAIM: nothing a person typed is in here. */
    for (const secret of [
      CONTACT.name,
      CONTACT.company,
      CONTACT.whatsapp,
      CONTACT.email,
      "محتاجين ٨ فيديوهات في الشهر",
      PRICE_LINE,
      wire.submission_key as string,
    ]) {
      expect(all).not.toContain(secret);
    }
  });
});

/* ==========================================================================
   8. THE PUBLIC DOOR, UNDER ATTACK — the intake audit's six findings.

   Each `it` below was run against the UNFIXED code first and failed there; the
   comment on each one records what the unfixed code did. They are regression
   tests in the strict sense: they describe a lost or denied lead, not a style.
   ========================================================================== */

/** The one thing a Postgres text column cannot hold. */
const NUL = "\u0000";

describe("(a) a control character is an editable 400, never an unfixable 503", () => {
  /* BEFORE THE FIX: 503 "Could not save your request. Please try again." for
     all three, because validation passed the NUL through and the INSERT died
     on `invalid byte sequence for encoding UTF8: 0x00`. The visitor was
     invited to retry an application that could never succeed. */

  it("names `contact.name` and saves nothing", async () => {
    const { status, json } = await post(
      wirePayload({ contact: { ...CONTACT, name: `Zahraa${NUL} Marzouk` } }),
    );
    expect(status).toBe(400);
    expect(status).not.toBe(503);
    expect(json.code).toBe("control_character");
    expect(json.field).toBe("contact.name");
    /* the approved-copy promise: an Arabic page fails in Arabic */
    expect(String(json.error)).toContain("حرف مخفي");
    expect(await db.landingLead.count()).toBe(0);
  });

  it("names `contact.company` and saves nothing", async () => {
    const { status, json } = await post(
      wirePayload({ contact: { ...CONTACT, company: `Marzouk${NUL}Mills` } }),
    );
    expect(status).toBe(400);
    expect(json.code).toBe("control_character");
    expect(json.field).toBe("contact.company");
    expect(await db.landingLead.count()).toBe(0);
  });

  it("names `need_note` and saves nothing", async () => {
    const { status, json } = await post(
      wirePayload({ need_note: `محتاجين ٨ فيديوهات${NUL} في الشهر` }),
    );
    expect(status).toBe(400);
    expect(json.code).toBe("control_character");
    expect(json.field).toBe("need_note");
    expect(await db.landingLead.count()).toBe(0);
  });

  it("refuses every other C0 and C1 character too, in whichever field carries it", async () => {
    for (const ch of ["\u0001", "\u001f", "\u007f", "\u0085", "\u009f"]) {
      const { status, json } = await post(
        wirePayload({ contact: { ...CONTACT, name: `Zahraa${ch}` } }),
      );
      expect(status).toBe(400);
      expect(json.code).toBe("control_character");
    }
    expect(await db.landingLead.count()).toBe(0);
  });

  it("KEEPS the characters Arabic actually needs, and the note's own newlines", async () => {
    /* letters, harakat, tatweel, Arabic-Indic digits, Arabic punctuation,
       a presentation form, ZWNJ/ZWJ, an RTL mark and an emoji — none of which
       is a control character, all of which must still reach the column */
    const arabic = "مَرْزُوق ـ ٨ فيديوهات، تمام؟ ﻻ‌‍‏ 🎬";
    const { status, json } = await post(
      wirePayload({
        contact: { ...CONTACT, company: arabic },
        /* the one textarea: TAB, LF and CR are legitimate here */
        need_note: "سطر أول\nسطر تاني\r\n\tمسافة",
      }),
    );
    expect(status).toBe(201);
    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: json.lead_id as string },
    });
    expect(lead.company).toBe(arabic);
    expect(lead.needNote).toContain("\n");
    expect(lead.needNote).toContain("\t");
  });

  it("DROPS a control character in machine-supplied metadata instead of costing the lead", async () => {
    /* An ad platform's parameter and the page's own price line are not fields
       he typed, so a malformed one must never refuse his application — but it
       must not reach the JSON column either. */
    const { status, json } = await post(
      wirePayload({
        attribution: {
          first_touch: { utm_source: `face${NUL}book`, utm_campaign: "ramadan" },
          last_non_direct_touch: {},
          landing_variant: `b${NUL}`,
        },
        price_context: {
          entry_threshold: 60_000,
          basis: "per_month",
          price_strings: [`${PRICE_LINE}${NUL}`, PRICE_LINE],
        },
      }),
    );
    expect(status).toBe(201);
    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: json.lead_id as string },
    });
    expect(JSON.parse(lead.attribution).first_touch).toEqual({ utm_campaign: "ramadan" });
    expect(JSON.parse(lead.attribution).landing_variant).toBeNull();
    expect(JSON.parse(lead.frozenPriceContext).client_declared.price_strings).toEqual([PRICE_LINE]);
    expect(lead.attribution).not.toContain(NUL);
  });
});

describe("(b) the global brake is not a public kill switch", () => {
  /* BEFORE THE FIX: the global window was checked FIRST and incremented for
     EVERY request, so 241 requests from ONE caller took the endpoint down for
     everybody for ten minutes — the honest visitor below got 429 with a
     retry_after of ~597 seconds. Repeatable indefinitely, for the price of 241
     HTTP requests. */

  it("one client flooding does NOT throttle a different client", async () => {
    const attacker = "203.0.113.200";
    let lastAttacker = { status: 0, json: {} as Record<string, unknown> };
    /* 241 — one more than the old global limit of 240 */
    for (let i = 0; i < 241; i += 1) {
      lastAttacker = await post(wirePayload({ submission_key: freshKey("flood") }), {
        ip: attacker,
      });
    }
    /* he is shed — by HIS OWN window, which is the point */
    expect(lastAttacker.status).toBe(429);

    const honest = await post(wirePayload({ submission_key: freshKey("honest") }), {
      ip: "198.51.100.251",
    });
    expect(honest.status).toBe(201);
    expect(honest.json.saved).toBe(true);
    expect(honest.json.retry_after).toBeUndefined();

    /* and the flood cost the database only the abuser's own allowance */
    expect(await db.landingLead.count()).toBe(RATE_LIMITS.client.limit + 1);
  });

  it("counts a REJECTED request against the caller, so a malformed flood is metered too", async () => {
    /* BEFORE THE FIX: validation ran before the limiter, so a flood of
       malformed bodies was answered 400 and never counted at all. */
    const ip = "203.0.113.201";
    for (let i = 0; i < RATE_LIMITS.client.limit; i += 1) {
      const junk = await post("{not json", { ip });
      expect(junk.status).toBe(400);
    }
    const blocked = await post(wirePayload(), { ip });
    expect(blocked.status).toBe(429);
    expect(await db.landingLead.count()).toBe(0);
  });
});

describe("(c) the body is capped before it is read or parsed", () => {
  /* BEFORE THE FIX: `await req.json()` buffered and parsed whatever arrived —
     a 20,000,502-byte body was fully read and fully parsed before being
     rejected 400. */

  it("abandons an unbounded stream after the cap instead of reading it all", async () => {
    let pulled = 0;
    const CHUNKS = 40; // 2.5 MiB in 64 KiB chunks
    const chunk = new Uint8Array(64 * 1024).fill(0x61);
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (pulled >= CHUNKS) {
          controller.close();
          return;
        }
        pulled += 1;
        controller.enqueue(chunk);
      },
    });
    const res = await POST(
      new Request("http://localhost/api/landing/lead", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.210" },
        body: stream,
        /* Node needs this to accept a stream body at all. */
        duplex: "half",
      } as RequestInit & { duplex: "half" }),
    );
    const json = (await res.json()) as Record<string, unknown>;

    expect(res.status).toBe(413);
    expect(json.code).toBe("payload_too_large");
    /* THE PROOF that it was never read: the stream was not drained. */
    expect(pulled).toBeLessThan(CHUNKS);
    expect(await db.landingLead.count()).toBe(0);
  });

  it("refuses an oversized but otherwise VALID body before validating it", async () => {
    const huge = await post(wirePayload({ need_note: "ب".repeat(400_000) }));
    expect(huge.status).toBe(413);
    expect(huge.json.code).toBe("payload_too_large");
    /* not a 400 about length: the cap decided, before the schema saw it */
    expect(huge.json.field).toBeUndefined();
    expect(await db.landingLead.count()).toBe(0);
  });
});

describe("(d) a submission key is not a capability", () => {
  /* BEFORE THE FIX: the stored row was answered to ANYONE who presented a
     known key, and the route then minted a FRESH booking session from it —
     and exchanging that session discloses the applicant's name and e-mail in
     the embed URL and the prefill. `replayed: true` was an existence oracle on
     top. The key's floor was 8 characters. */

  it("a replay carrying somebody else's answers gets no session, no id and no contact data", async () => {
    const key = freshKey("stolen");
    const first = await post(wirePayload({ submission_key: key }));
    expect(first.status).toBe(201);
    expect(first.json.booking).not.toBeNull();

    const stranger = await post(
      wirePayload({
        submission_key: key,
        contact: {
          name: "Someone Else",
          company: "Other Co",
          whatsapp: "+201119990001",
          email: "someone.else@other.example",
        },
      }),
      { ip: "203.0.113.220" },
    );

    expect(stranger.status).toBe(409);
    expect(stranger.json.code).toBe("replay_conflict");
    expect(stranger.json.booking).toBeUndefined();
    expect(stranger.json.lead_id).toBeUndefined();
    expect(stranger.json.route).toBeUndefined();
    expect(stranger.json.replayed).toBeUndefined();
    expect(stranger.json.saved).toBeUndefined();

    const answered = JSON.stringify(stranger.json);
    for (const secret of [
      CONTACT.name,
      CONTACT.company,
      CONTACT.whatsapp,
      CONTACT.email,
      first.json.lead_id as string,
    ]) {
      expect(answered).not.toContain(secret);
    }

    /* and nothing was written, and nothing was changed */
    expect(await db.landingLead.count()).toBe(1);
    const lead = await db.landingLead.findUniqueOrThrow({
      where: { id: first.json.lead_id as string },
    });
    expect(lead.name).toBe(CONTACT.name);
  });

  it("mints NO booking session on a replay, not even for the applicant himself", async () => {
    const wire = wirePayload({ submission_key: freshKey("replay-booking") });
    const first = await post(wire);
    expect(first.json.booking).not.toBeNull();

    const retry = await post(wire);
    expect(retry.status).toBe(200);
    expect(retry.json.replayed).toBe(true);
    expect(retry.json.booking).toBeNull();
  });

  it("STILL keeps the real visitor's retry idempotent: one row, one job, same id and route", async () => {
    const wire = wirePayload({ submission_key: freshKey("idempotent") });
    const first = await post(wire);
    const second = await post(wire);
    const third = await post(wire);

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(third.status).toBe(200);
    for (const again of [second, third]) {
      expect(again.json.saved).toBe(true);
      expect(again.json.replayed).toBe(true);
      expect(again.json.lead_id).toBe(first.json.lead_id);
      expect(again.json.route).toBe(first.json.route);
      expect(again.json.reason).toBe(first.json.reason);
    }
    expect(await db.landingLead.count()).toBe(1);
    expect(await db.landingLeadDelivery.count()).toBe(1);
  });

  it("raises the server-side entropy floor on the key", async () => {
    /* BEFORE THE FIX: the floor was 8 characters, so "12345678" was a legal
       idempotency key. */
    const short = await post(wirePayload({ submission_key: "12345678" }));
    expect(short.status).toBe(400);
    const twelve = await post(wirePayload({ submission_key: "abcdef123456" }));
    expect(twelve.status).toBe(400);
    const sixteen = await post(wirePayload({ submission_key: "abcdef1234567890" }));
    expect(sixteen.status).toBe(201);
  });
});

describe("(e) the prototype keys", () => {
  /* BEFORE THE FIX: `__proto__` was the ONE unknown key `strictObject` did not
     reject — it was answered 201 and the application was stored — which
     contradicted the schema's own claim that unknown fields are rejected. */

  it("rejects __proto__ and constructor explicitly, at any depth", async () => {
    for (const body of [
      { ...wirePayload(), ["__proto__"]: { polluted: "yes" } },
      { ...wirePayload(), ["constructor"]: { polluted: "yes" } },
      { ...wirePayload(), contact: { ...CONTACT, ["__proto__"]: { polluted: "yes" } } },
      { ...wirePayload(), price_context: { entry_threshold: 1, ["prototype"]: {} } },
    ]) {
      const { status, json } = await post(body);
      expect(status).toBe(400);
      expect(json.code).toBe("polluting_key");
      /* and the refusal does not repeat the key back */
      expect(JSON.stringify(json)).not.toContain("polluted");
    }
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(await db.landingLead.count()).toBe(0);
  });
});

describe("(f) the error body says nothing it was told", () => {
  /* BEFORE THE FIX: `handleRoute` answered a ZodError with the whole issues
     array — which echoed the sender's own key names, listed every accepted
     enum value, and named every field path. */

  it("echoes no input and ships no issues array for an unknown field", async () => {
    const { status, json } = await post(wirePayload({ x_smuggled_field: "ATTACKER-MARKER-9f3a" }));
    expect(status).toBe(400);
    expect(json.code).toBe("unknown_field");
    expect(json.issues).toBeUndefined();
    const answered = JSON.stringify(json);
    expect(answered).not.toContain("ATTACKER-MARKER-9f3a");
    expect(answered).not.toContain("x_smuggled_field");
  });

  it("leaks neither the submitted value nor the list of accepted values", async () => {
    const { status, json } = await post(wirePayload({ timing: "WHENEVER-MARKER-42" }));
    expect(status).toBe(400);
    expect(json.issues).toBeUndefined();
    const answered = JSON.stringify(json);
    expect(answered).not.toContain("WHENEVER-MARKER-42");
    /* the enum's own options are schema internals */
    expect(answered).not.toContain("within_30_days");
    expect(answered).not.toContain("31_90_days");
    /* what it DOES carry: one sentence and one field */
    expect(json.field).toBe("timing");
    expect(typeof json.error).toBe("string");
  });

  it("keeps the shape for every refusal: error, code, and at most a field", async () => {
    const { json } = await post(wirePayload({ request_contact: false }));
    expect(Object.keys(json).sort()).toEqual(["code", "error", "field"]);
    /* and the approved copy is still the sentence (nothing above changed it) */
    expect(json.error).toBe("محتاجين موافقتك على التواصل بخصوص الطلب عشان نرد عليك.");
  });
});
