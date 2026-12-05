/* The guard on LANDING_BRIEF.md section 10, "Authoritative routing", and on the
   money table in `src/content/landing/offers.ts`.

   This suite is written to FAIL when the ordering changes, not merely when a
   single outcome changes. Each named test pins one row of the normative table
   AND the rows it must outrank, because the ordering is the part a refactor
   silently breaks: a routing table that returns the right answer for a clean
   input and the wrong reason for a conflicted one is worse than no table, since
   the reason is what a human reads and what the outcome copy renders.

   Two structural guards close the gap a hand-written suite always leaves:
     - `everyDeclaredBand` walks the real config, so a band added to offers.ts is
       exercised the moment it exists, and the coverage assertion at the end of
       this file fails if any declared band escaped the behavioural tests.
     - `qualify is total` walks the full cartesian product of every answer,
       including nulls and forged values, and asserts the function never throws
       and never returns a route/reason pair outside the contract. */

import { describe, expect, it } from "vitest";
import {
  AGENCIES_OFFER,
  BRANDING_OFFER,
  CONTENT_OFFER,
  LANDING_OFFERS,
  marketConfig,
  offerConfig,
  UNKNOWN_BAND_ID,
  type BudgetBand,
  type OfferMarketConfig,
} from "@/content/landing/offers";
import { decisionReady, qualify, type QualificationInput } from "./qualification";
import type {
  LandingDecisionPath,
  LandingDecisionRole,
  LandingMarket,
  LandingOffer,
  LandingRoute,
  LandingRouteReason,
  LandingTiming,
} from "./types";

/* ---------------------------------------------------------------------------
   The declared surface, read from the config rather than retyped here. If this
   file restated the band table, it would agree with itself and prove nothing.
   --------------------------------------------------------------------------- */

const OFFERS: readonly LandingOffer[] = ["content", "agencies", "branding"];
const MARKETS: readonly LandingMarket[] = ["egypt", "gulf", "other"];
const TIMINGS: readonly LandingTiming[] = ["within_30_days", "31_90_days", "later", "exploring"];
const ROLES: readonly LandingDecisionRole[] = ["owner", "joint", "representative", "researching"];
const PATHS: readonly LandingDecisionPath[] = [
  "decision_maker_can_join",
  "internal_process_to_confirm",
];
const ROUTES: readonly LandingRoute[] = ["qualified", "manual_review", "later", "not_fit"];
const REASONS: readonly LandingRouteReason[] = [
  "service",
  "timing",
  "market",
  "budget",
  "budget_unknown",
  "decision_path",
  "pilot_scope",
];

interface DeclaredBand {
  offer: LandingOffer;
  market: LandingMarket;
  config: OfferMarketConfig;
  band: BudgetBand;
}

const DECLARED_BANDS: DeclaredBand[] = OFFERS.flatMap((offer) =>
  MARKETS.flatMap((market) => {
    const config = marketConfig(offer, market);
    if (config === undefined) return [];
    return config.bands.map((band) => ({ offer, market, config, band }));
  }),
);

const bandKey = (offer: LandingOffer, market: LandingMarket, bandId: string) =>
  `${offer}/${market}/${bandId}`;

/** Every (offer, market, band) the config declares. The coverage assertion at
 *  the bottom of this file compares it against what the behavioural tests
 *  actually ran. */
const DECLARED_KEYS = new Set(
  DECLARED_BANDS.map((d) => bandKey(d.offer, d.market, d.band.id)),
);

/* ---------------------------------------------------------------------------
   `q` is the only way the behavioural tests call `qualify`. It records which
   band was exercised, which is what makes the coverage guard real: the
   cartesian totality test deliberately calls `qualify` DIRECTLY, so it cannot
   satisfy coverage on behalf of a band nobody wrote a test for.
   --------------------------------------------------------------------------- */

const exercised = new Set<string>();

function base(over: Partial<QualificationInput> & Pick<QualificationInput, "offer">): QualificationInput {
  const offer = over.offer;
  return {
    market: "egypt",
    need_detail: offerConfig(offer).needs[0],
    budget_band: null,
    timing: "within_30_days",
    decision_role: "owner",
    decision_path: null,
    pilot_requested: false,
    pilot_fee_affordable: null,
    ...over,
  };
}

function q(over: Partial<QualificationInput> & Pick<QualificationInput, "offer">) {
  const input = base(over);
  if (input.budget_band !== null) {
    exercised.add(bandKey(input.offer, input.market, input.budget_band));
  }
  return qualify(input);
}

/* ---------------------------------------------------------------------------
   The money table itself
   --------------------------------------------------------------------------- */

describe("the band table", () => {
  it("declares the brief's six offer/market pairs and no others", () => {
    expect(
      OFFERS.flatMap((offer) =>
        MARKETS.filter((market) => marketConfig(offer, market) !== undefined).map(
          (market) => `${offer}/${market}`,
        ),
      ),
    ).toEqual([
      "content/egypt",
      "content/gulf",
      "agencies/egypt",
      "agencies/gulf",
      "branding/egypt",
      "branding/gulf",
    ]);
  });

  it("never approves the `other` market, for any offer", () => {
    for (const offer of OFFERS) {
      expect(marketConfig(offer, "other")).toBeUndefined();
    }
  });

  it("pins the entry thresholds and currencies the brief names", () => {
    const entry = (offer: LandingOffer, market: LandingMarket) => {
      const c = marketConfig(offer, market)!;
      return `${c.entryThreshold} ${c.currency} ${c.basis}`;
    };
    expect(entry("content", "egypt")).toBe("60000 EGP per_month");
    expect(entry("content", "gulf")).toBe("1500 USD per_month");
    expect(entry("branding", "egypt")).toBe("35000 EGP per_project");
    expect(entry("branding", "gulf")).toBe("2500 USD per_project");
    expect(entry("agencies", "egypt")).toBe("40000 EGP per_month");
    expect(entry("agencies", "gulf")).toBe("1500 USD per_month");
  });

  it("prices branding PER PROJECT and content/agencies PER MONTH", () => {
    for (const market of ["egypt", "gulf"] as const) {
      expect(marketConfig("branding", market)!.basis).toBe("per_project");
      expect(marketConfig("content", market)!.basis).toBe("per_month");
      expect(marketConfig("agencies", market)!.basis).toBe("per_month");
    }
  });

  it("declares one basis per offer, so the per-market copies cannot drift", () => {
    for (const offer of OFFERS) {
      const bases = new Set(
        Object.values(LANDING_OFFERS[offer].markets).map((m) => m!.basis),
      );
      expect(bases.size).toBe(1);
    }
  });

  it("lists bands ascending, contiguous, open-ended at the top, plus `unknown`", () => {
    for (const offer of OFFERS) {
      for (const market of MARKETS) {
        const config = marketConfig(offer, market);
        if (config === undefined) continue;
        const label = `${offer}/${market}`;
        const bands = config.bands;

        /* `unknown` is last, with the -1 sentinel that no threshold can clear. */
        const unknown = bands[bands.length - 1];
        expect(unknown.id, label).toBe(UNKNOWN_BAND_ID);
        expect(unknown.min, label).toBe(-1);
        expect(unknown.max, label).toBeNull();

        const priced = bands.slice(0, -1);
        expect(priced.length, label).toBeGreaterThanOrEqual(3);
        expect(priced[0].min, label).toBe(0);
        expect(priced[priced.length - 1].max, label).toBeNull();

        /* Inclusive lower bound, EXCLUSIVE upper bound: each band's max is the
           next band's min exactly, so no amount falls between two bands and no
           amount belongs to two. */
        for (let i = 0; i < priced.length - 1; i += 1) {
          expect(priced[i].max, `${label} band ${priced[i].id} max`).toBe(priced[i + 1].min);
          expect(priced[i + 1].min, `${label} ascending`).toBeGreaterThan(priced[i].min);
        }

        /* Some declared band's floor has to reach the threshold, or the offer
           could never auto-qualify anyone. */
        expect(
          priced.some((b) => b.min >= config.entryThreshold),
          `${label} has a qualifying band`,
        ).toBe(true);
      }
    }
  });

  it("stamps offer/copy/form versions on all three offers", () => {
    for (const offer of OFFERS) {
      const c = LANDING_OFFERS[offer];
      expect([c.offerVersion, c.copyVersion, c.formVersion]).toEqual(["v3", "v2", "v2"]);
    }
  });

  it("gives each page its locale, direction and path", () => {
    expect([CONTENT_OFFER.locale, CONTENT_OFFER.dir, CONTENT_OFFER.path]).toEqual([
      "ar",
      "rtl",
      "/content",
    ]);
    expect([AGENCIES_OFFER.locale, AGENCIES_OFFER.dir, AGENCIES_OFFER.path]).toEqual([
      "en",
      "ltr",
      "/agencies",
    ]);
    expect([BRANDING_OFFER.locale, BRANDING_OFFER.dir, BRANDING_OFFER.path]).toEqual([
      "ar",
      "rtl",
      "/branding",
    ]);
  });
});

/* ---------------------------------------------------------------------------
   decisionReady
   --------------------------------------------------------------------------- */

describe("decisionReady", () => {
  it("is true for an owner or a joint decision maker, with or without a path", () => {
    for (const role of ["owner", "joint"] as const) {
      expect(decisionReady(role, null)).toBe(true);
      for (const path of PATHS) expect(decisionReady(role, path)).toBe(true);
    }
  });

  it("is true for a representative who named ANY decision path", () => {
    /* Including `internal_process_to_confirm`: a known internal process is an
       answer. Acceptance check 16.5 - a representative is not rejected solely
       for his job title. */
    for (const path of PATHS) expect(decisionReady("representative", path)).toBe(true);
  });

  it("is false for a representative who named no path", () => {
    expect(decisionReady("representative", null)).toBe(false);
  });

  it("is NEVER true for `researching`", () => {
    expect(decisionReady("researching", null)).toBe(false);
    for (const path of PATHS) expect(decisionReady("researching", path)).toBe(false);
  });

  it("is false when the role was not answered", () => {
    expect(decisionReady(null, null)).toBe(false);
    for (const path of PATHS) expect(decisionReady(null, path)).toBe(false);
  });
});

/* ---------------------------------------------------------------------------
   The acceptance checks the brief names by name (section 16.5, 16.6)
   --------------------------------------------------------------------------- */

describe("acceptance boundaries", () => {
  it("content/egypt 60000_100000 with a ready decision path QUALIFIES", () => {
    expect(q({ offer: "content", market: "egypt", budget_band: "60000_100000" })).toEqual({
      route: "qualified",
      reason: null,
    });
  });

  it("59,999 - the 18000_60000 band - does NOT auto-qualify", () => {
    /* The band's floor is 18,000, so the most we honestly know is "at least
       18,000", which does not reach the 60,000 entry threshold. This is the
       inclusive-lower/exclusive-upper rule doing its job. */
    expect(q({ offer: "content", market: "egypt", budget_band: "18000_60000" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
  });

  it("content/egypt 145000_plus qualifies, and below_18000 does not", () => {
    expect(q({ offer: "content", market: "egypt", budget_band: "145000_plus" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "content", market: "egypt", budget_band: "100000_145000" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "content", market: "egypt", budget_band: "below_18000" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
  });

  it("content/gulf 1500_2500 qualifies at the $1,500 threshold; 450_1500 does not", () => {
    expect(q({ offer: "content", market: "gulf", budget_band: "1500_2500" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "content", market: "gulf", budget_band: "450_1500" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
    expect(q({ offer: "content", market: "gulf", budget_band: "below_450" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
    expect(q({ offer: "content", market: "gulf", budget_band: "2500_3500" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "content", market: "gulf", budget_band: "3500_plus" }).route).toBe(
      "qualified",
    );
  });

  it("branding/egypt 35000_75000 qualifies, and the threshold is PER PROJECT", () => {
    expect(q({ offer: "branding", market: "egypt", budget_band: "35000_75000" })).toEqual({
      route: "qualified",
      reason: null,
    });
    expect(q({ offer: "branding", market: "egypt", budget_band: "75000_plus" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "branding", market: "egypt", budget_band: "below_35000" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
    /* The same 35,000 that qualifies a whole branding PROJECT is below the
       content MONTHLY threshold - which is why `basis` exists. */
    expect(marketConfig("branding", "egypt")!.basis).toBe("per_project");
    expect(marketConfig("content", "egypt")!.entryThreshold).toBeGreaterThan(
      marketConfig("branding", "egypt")!.entryThreshold,
    );
  });

  it("branding/gulf 2500_5000 qualifies at $2,500; below_2500 does not", () => {
    expect(q({ offer: "branding", market: "gulf", budget_band: "2500_5000" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "branding", market: "gulf", budget_band: "5000_plus" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "branding", market: "gulf", budget_band: "below_2500" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
  });

  it("agencies/gulf 1500_2500 QUALIFIES", () => {
    expect(q({ offer: "agencies", market: "gulf", budget_band: "1500_2500" })).toEqual({
      route: "qualified",
      reason: null,
    });
    expect(q({ offer: "agencies", market: "gulf", budget_band: "2500_3500" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "agencies", market: "gulf", budget_band: "3500_plus" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "agencies", market: "gulf", budget_band: "below_1500" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
  });

  it("agencies/egypt qualifies from 40,000 EGP up", () => {
    expect(q({ offer: "agencies", market: "egypt", budget_band: "40000_70000" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "agencies", market: "egypt", budget_band: "70000_100000" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "agencies", market: "egypt", budget_band: "100000_plus" }).route).toBe(
      "qualified",
    );
    expect(q({ offer: "agencies", market: "egypt", budget_band: "below_40000" })).toEqual({
      route: "not_fit",
      reason: "budget",
    });
  });

  it("an unknown budget goes to review with reason `budget_unknown`", () => {
    for (const { offer, market } of DECLARED_BANDS.filter((d) => d.band.id === UNKNOWN_BAND_ID)) {
      expect(q({ offer, market, budget_band: UNKNOWN_BAND_ID }), `${offer}/${market}`).toEqual({
        route: "manual_review",
        reason: "budget_unknown",
      });
    }
  });

  it("an unknown budget OUTRANKS a decision-path problem when both are true", () => {
    /* The brief's single "budget unknown OR decision path" branch, split. When a
       representative with no named path ALSO will not state a budget, the
       reviewer needs to see the money question first. */
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: UNKNOWN_BAND_ID,
        decision_role: "representative",
        decision_path: null,
      }),
    ).toEqual({ route: "manual_review", reason: "budget_unknown" });

    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: UNKNOWN_BAND_ID,
        decision_role: "researching",
      }),
    ).toEqual({ route: "manual_review", reason: "budget_unknown" });
  });

  it("an authorized representative WITH a confirmed path qualifies; WITHOUT one goes to review", () => {
    for (const path of PATHS) {
      expect(
        q({
          offer: "content",
          market: "egypt",
          budget_band: "60000_100000",
          decision_role: "representative",
          decision_path: path,
        }),
        path,
      ).toEqual({ route: "qualified", reason: null });
    }

    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: "60000_100000",
        decision_role: "representative",
        decision_path: null,
      }),
    ).toEqual({ route: "manual_review", reason: "decision_path" });
  });

  it("`researching` is never decision-ready, at ANY budget", () => {
    for (const { offer, market, band, config } of DECLARED_BANDS) {
      if (band.id === UNKNOWN_BAND_ID) continue; // covered by the budget_unknown test
      const result = q({ offer, market, budget_band: band.id, decision_role: "researching" });
      const label = `${offer}/${market}/${band.id}`;
      expect(result.route, label).not.toBe("qualified");
      /* Above the threshold the honest reason is the decision, not the money. */
      if (band.min >= config.entryThreshold) {
        expect(result, label).toEqual({ route: "manual_review", reason: "decision_path" });
      }
    }
  });

  it("an unanswered decision role is not treated as a yes", () => {
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: "60000_100000",
        decision_role: null,
      }),
    ).toEqual({ route: "manual_review", reason: "decision_path" });
  });
});

/* ---------------------------------------------------------------------------
   The ordering itself - the part a refactor breaks
   --------------------------------------------------------------------------- */

describe("routing order", () => {
  it("timing later/exploring routes to `later` with reason `timing`", () => {
    for (const timing of ["later", "exploring"] as const) {
      expect(q({ offer: "content", market: "egypt", budget_band: "60000_100000", timing })).toEqual(
        { route: "later", reason: "timing" },
      );
    }
  });

  it("timing OUTRANKS a low budget - a later-stage visitor is never told his budget is short", () => {
    /* Acceptance check 16.6: "`later` copy mentions timing, not low budget." */
    for (const timing of ["later", "exploring"] as const) {
      expect(
        q({ offer: "content", market: "egypt", budget_band: "below_18000", timing }),
        timing,
      ).toEqual({ route: "later", reason: "timing" });
      expect(
        q({ offer: "branding", market: "egypt", budget_band: "below_35000", timing }),
        timing,
      ).toEqual({ route: "later", reason: "timing" });
      expect(
        q({ offer: "agencies", market: "gulf", budget_band: "below_1500", timing }),
        timing,
      ).toEqual({ route: "later", reason: "timing" });
    }
  });

  it("timing OUTRANKS an unapproved market, an unknown budget and a missing decision path", () => {
    expect(
      q({
        offer: "content",
        market: "other",
        budget_band: UNKNOWN_BAND_ID,
        timing: "later",
        decision_role: "researching",
      }),
    ).toEqual({ route: "later", reason: "timing" });
  });

  it("`within_30_days` and `31_90_days` are both NOW and do not route to later", () => {
    for (const timing of ["within_30_days", "31_90_days"] as const) {
      expect(
        q({ offer: "content", market: "egypt", budget_band: "60000_100000", timing }).route,
        timing,
      ).toBe("qualified");
    }
  });

  it("an unsupported need routes to not_fit/service and OUTRANKS everything", () => {
    /* A request we do not sell is not a budget conversation, not a timing
       conversation and not a market conversation. */
    expect(
      q({ offer: "content", market: "egypt", budget_band: "145000_plus", need_detail: "seo_audit" }),
    ).toEqual({ route: "not_fit", reason: "service" });

    expect(
      q({
        offer: "content",
        market: "other",
        budget_band: UNKNOWN_BAND_ID,
        need_detail: "seo_audit",
        timing: "later",
        decision_role: "researching",
        pilot_requested: true,
        pilot_fee_affordable: true,
      }),
    ).toEqual({ route: "not_fit", reason: "service" });
  });

  it("a need borrowed from ANOTHER offer's page is unsupported here", () => {
    /* The offer is fixed to the page (section 10). A branding need posted to the
       content page is not a content job. */
    expect(
      q({ offer: "content", market: "egypt", budget_band: "145000_plus", need_detail: "full_brand" }),
    ).toEqual({ route: "not_fit", reason: "service" });
    expect(
      q({
        offer: "branding",
        market: "egypt",
        budget_band: "75000_plus",
        need_detail: "monthly_production",
      }),
    ).toEqual({ route: "not_fit", reason: "service" });
  });

  it("an unanswered need is unsupported, not favourable", () => {
    expect(
      q({ offer: "content", market: "egypt", budget_band: "145000_plus", need_detail: null }),
    ).toEqual({ route: "not_fit", reason: "service" });
  });

  it("market `other` routes to manual_review/market on every offer", () => {
    for (const offer of OFFERS) {
      expect(q({ offer, market: "other", budget_band: null }), offer).toEqual({
        route: "manual_review",
        reason: "market",
      });
    }
  });

  it("market OUTRANKS budget and decision path, and survives a foreign band id", () => {
    expect(
      q({
        offer: "branding",
        market: "other",
        budget_band: "75000_plus", // a real Egypt band, meaningless in `other`
        decision_role: "researching",
      }),
    ).toEqual({ route: "manual_review", reason: "market" });
  });

  it("budget_unknown OUTRANKS the pilot branch", () => {
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: UNKNOWN_BAND_ID,
        pilot_requested: true,
        pilot_fee_affordable: true,
      }),
    ).toEqual({ route: "manual_review", reason: "budget_unknown" });
  });

  it("decision_path OUTRANKS the pilot branch", () => {
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: "below_18000",
        decision_role: "representative",
        decision_path: null,
        pilot_requested: true,
        pilot_fee_affordable: true,
      }),
    ).toEqual({ route: "manual_review", reason: "decision_path" });
  });
});

/* ---------------------------------------------------------------------------
   The Pilot branch - content only, and affordability is a SEPARATE question
   --------------------------------------------------------------------------- */

describe("pilot scope", () => {
  it("content + pilot_requested + affordable, below the monthly threshold -> manual_review/pilot_scope", () => {
    for (const bandId of ["below_18000", "18000_60000"] as const) {
      expect(
        q({
          offer: "content",
          market: "egypt",
          budget_band: bandId,
          pilot_requested: true,
          pilot_fee_affordable: true,
        }),
        bandId,
      ).toEqual({ route: "manual_review", reason: "pilot_scope" });
    }
    expect(
      q({
        offer: "content",
        market: "gulf",
        budget_band: "below_450",
        pilot_requested: true,
        pilot_fee_affordable: true,
      }),
    ).toEqual({ route: "manual_review", reason: "pilot_scope" });
  });

  it("content + pilot_requested but the pilot fee NOT affordable -> not_fit/budget", () => {
    /* Section 10: "Do not conflate a monthly budget answer with acceptance of a
       one-off Pilot fee." A pilot he cannot pay for is not a path. */
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: "below_18000",
        pilot_requested: true,
        pilot_fee_affordable: false,
      }),
    ).toEqual({ route: "not_fit", reason: "budget" });
  });

  it("an UNANSWERED pilot affordability question is not a yes", () => {
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: "below_18000",
        pilot_requested: true,
        pilot_fee_affordable: null,
      }),
    ).toEqual({ route: "not_fit", reason: "budget" });
  });

  it("affordability alone, without the pilot being requested, is not a path", () => {
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: "below_18000",
        pilot_requested: false,
        pilot_fee_affordable: true,
      }),
    ).toEqual({ route: "not_fit", reason: "budget" });
  });

  it("the pilot branch never fires above the threshold - that is already a qualify", () => {
    expect(
      q({
        offer: "content",
        market: "egypt",
        budget_band: "60000_100000",
        pilot_requested: true,
        pilot_fee_affordable: true,
      }),
    ).toEqual({ route: "qualified", reason: null });
  });

  it("a NON-CONTENT offer never reaches pilot_scope", () => {
    for (const offer of ["agencies", "branding"] as const) {
      for (const { market, band } of DECLARED_BANDS.filter((d) => d.offer === offer)) {
        const result = q({
          offer,
          market,
          budget_band: band.id,
          pilot_requested: true,
          pilot_fee_affordable: true,
        });
        expect(result.reason, `${offer}/${market}/${band.id}`).not.toBe("pilot_scope");
      }
    }
  });
});

/* ---------------------------------------------------------------------------
   STRUCTURAL GUARD 1 - every declared band, derived from the config
   --------------------------------------------------------------------------- */

describe("every declared band", () => {
  /* Walks the real table. A band added to `offers.ts` is exercised the moment it
     exists, and its expected outcome is derived from the SAME numbers the
     engine reads - not from a list retyped in this file - so this test checks
     the engine's use of the table, while `the band table` above checks the
     table's shape. */
  it.each(
    DECLARED_BANDS.map((d) => ({
      ...d,
      label: `${d.offer}/${d.market}/${d.band.id}`,
    })),
  )("routes $label for a ready buyer starting now", ({ offer, market, band, config }) => {
    const result = q({ offer, market, budget_band: band.id });

    if (band.id === UNKNOWN_BAND_ID) {
      expect(result).toEqual({ route: "manual_review", reason: "budget_unknown" });
    } else if (band.min >= config.entryThreshold) {
      expect(result).toEqual({ route: "qualified", reason: null });
    } else {
      expect(result).toEqual({ route: "not_fit", reason: "budget" });
    }
  });

  it("was exercised in full by the behavioural tests above", () => {
    /* The coverage guard. The cartesian test below calls `qualify` directly and
       cannot contribute here, so adding a band to `offers.ts` without a test
       that routes it turns this red. */
    const missing = [...DECLARED_KEYS].filter((key) => !exercised.has(key)).sort();
    expect(missing).toEqual([]);
    expect(DECLARED_KEYS.size).toBe(30);
  });
});

/* ---------------------------------------------------------------------------
   STRUCTURAL GUARD 2 - totality
   --------------------------------------------------------------------------- */

describe("qualify is total", () => {
  it("never throws and always returns a valid route/reason pair, over the full product of answers", () => {
    const ALL_BAND_IDS: (string | null)[] = [
      ...new Set(DECLARED_BANDS.map((d) => d.band.id)),
      null, // unanswered
      "forged_band_id", // a tampered or stale client post
    ];
    const NEEDS = (offer: LandingOffer): (string | null)[] => [
      offerConfig(offer).needs[0], // supported here
      offerConfig(offer === "content" ? "branding" : "content").needs[0], // another page's need
      null,
    ];
    const ROUTE_SET = new Set<string>(ROUTES);
    const REASON_SET = new Set<string>(REASONS);
    const ALLOWED: Record<LandingRoute, Set<string | null>> = {
      qualified: new Set([null]),
      later: new Set(["timing"]),
      not_fit: new Set(["service", "budget"]),
      manual_review: new Set(["market", "budget_unknown", "decision_path", "pilot_scope"]),
    };

    const violations: string[] = [];
    let seen = 0;
    const observed = new Set<string>();

    for (const offer of OFFERS) {
      for (const need_detail of NEEDS(offer)) {
        for (const market of MARKETS) {
          for (const budget_band of ALL_BAND_IDS) {
            for (const timing of [...TIMINGS, null]) {
              for (const decision_role of [...ROLES, null]) {
                for (const decision_path of [...PATHS, null]) {
                  for (const pilot_requested of [true, false]) {
                    for (const pilot_fee_affordable of [true, false, null]) {
                      const input: QualificationInput = {
                        offer,
                        market,
                        need_detail,
                        budget_band,
                        timing,
                        decision_role,
                        decision_path,
                        pilot_requested,
                        pilot_fee_affordable,
                      };
                      seen += 1;
                      let result;
                      try {
                        result = qualify(input);
                      } catch (error) {
                        violations.push(`THREW ${String(error)} on ${JSON.stringify(input)}`);
                        continue;
                      }
                      if (!ROUTE_SET.has(result.route)) {
                        violations.push(`bad route ${result.route} on ${JSON.stringify(input)}`);
                        continue;
                      }
                      if (result.reason !== null && !REASON_SET.has(result.reason)) {
                        violations.push(`bad reason ${result.reason} on ${JSON.stringify(input)}`);
                        continue;
                      }
                      /* reason is null if and only if the route is `qualified`,
                         and each route carries only reasons it can honestly
                         produce. */
                      if (!ALLOWED[result.route].has(result.reason)) {
                        violations.push(
                          `route ${result.route} cannot carry reason ${String(result.reason)} on ${JSON.stringify(input)}`,
                        );
                        continue;
                      }
                      if ((result.reason === null) !== (result.route === "qualified")) {
                        violations.push(`null-reason/qualified mismatch on ${JSON.stringify(input)}`);
                        continue;
                      }
                      observed.add(`${result.route}:${String(result.reason)}`);
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    expect(violations.slice(0, 5)).toEqual([]);
    expect(seen).toBe(291_600);
    /* All eight rows of the table are reachable. A row that no input can reach
       is dead code pretending to be a rule. */
    expect([...observed].sort()).toEqual([
      "later:timing",
      "manual_review:budget_unknown",
      "manual_review:decision_path",
      "manual_review:market",
      "manual_review:pilot_scope",
      "not_fit:budget",
      "not_fit:service",
      "qualified:null",
    ]);
  });

  it("is deterministic - the same input gives the same answer every time", () => {
    const input = base({
      offer: "content",
      market: "egypt",
      budget_band: "60000_100000",
      decision_role: "representative",
      decision_path: "internal_process_to_confirm",
    });
    const first = qualify(input);
    for (let i = 0; i < 50; i += 1) expect(qualify({ ...input })).toEqual(first);
  });
});
