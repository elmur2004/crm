/* THE SHARED CONTRACT for the ByteForce marketing landing pages. Every unit of
   this build — the offer content, the form, the qualification function, the
   submit route, the outbox, the review screen — codes against these exact
   names, so this file holds the vocabulary and NOTHING ELSE: no helpers, no
   constants, no Zod schemas, no re-exports. A value belongs beside the thing
   that owns it (the offer configs in `src/content/landing/offers.ts`, the
   routing in `src/lib/landing/qualification.ts`); only the words live here.

   They are string unions rather than TypeScript enums because that is what the
   database stores: the columns on `LandingLead` are Strings with the union
   named beside them, the house convention since the V2 schema. One spelling,
   checked at compile time on the way in and on the way out. */

/** The three landing pages. One offer = one page = one `OfferConfig`. */
export type LandingOffer = "content" | "agencies" | "branding";

/** Where the applicant is buying from. Not a country list — a PRICING and
    APPROVAL bucket: an offer declares the markets it serves, and `other` is the
    honest catch-all that routes to a human instead of to a guess. */
export type LandingMarket = "egypt" | "gulf" | "other";

/** The currency the page quoted in. Decided by the market, never by the
    visitor. */
export type LandingCurrency = "EGP" | "USD";

/** When he wants to start. `later` and `exploring` are both "not now", and the
    routing table treats them identically — kept apart because they are
    different answers and the sales team reads them differently. */
export type LandingTiming = "within_30_days" | "31_90_days" | "later" | "exploring";

/** His authority over the decision. `researching` is never decision-ready. */
export type LandingDecisionRole = "owner" | "joint" | "representative" | "researching";

/** Asked only of a `representative`: can the decision maker join the call, or
    does this have to go through an internal process first? NULL on the record
    whenever the role never raised the question. */
export type LandingDecisionPath = "decision_maker_can_join" | "internal_process_to_confirm";

/** What the server decided to do with the application. */
export type LandingRoute = "qualified" | "manual_review" | "later" | "not_fit";

/** WHY it decided that — one reason per route, and null only for `qualified`
    (there is no reason to record for a yes). `budget` and `budget_unknown` are
    deliberately separate: "below the entry threshold" and "would not say" are
    different facts about a person and lead to different conversations. */
export type LandingRouteReason =
  | "service"
  | "timing"
  | "market"
  | "budget"
  | "budget_unknown"
  | "decision_path"
  | "pilot_scope";

/** What he said he wants, AFTER the page showed him a price. Meaningless on its
    own — it is only an answer if `priceSeen` is true. */
export type LandingInterest =
  | "monthly"
  | "pilot"
  | "trial_brief"
  | "brand_identity"
  | "full_brand"
  | "custom";
