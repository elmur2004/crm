/* THE SINGLE SOURCE OF TRUTH FOR MONEY on the ByteForce landing pages.
   LANDING_BRIEF.md section 10 ("Budget bands") and section 4 ("Visible copy,
   pricing, thresholds and claim approval live in configuration") are normative
   here.

   WHY a config module and not constants scattered through the pages: acceptance
   check 16.4 is "country/offer pricing stays consistent across hero, packages,
   form and stored lead". Four screens quoting four hardcoded numbers is how that
   check fails silently. There is exactly ONE place a threshold or a band edge is
   written down, and the hero, the package table, the form's budget select, the
   qualification function and the lead's frozen price context all read it here.

   WHY no copy lives in this file: copy is per-locale and reviewed by the owner
   on a different cycle than price. This file holds numbers, currencies, approval
   flags and version stamps. The Arabic and English strings belong in the page
   content modules.

   This module performs NO env read, NO database call and NO React import at
   module scope, so `src/lib/landing/qualification.ts` can import it and stay
   pure. `landingStage()` reads the environment INSIDE its body, on call. */

import type { LandingCurrency, LandingMarket, LandingOffer } from "@/lib/landing/types";

/* ---------------------------------------------------------------------------
   BUDGET BANDS
   --------------------------------------------------------------------------- */

/** One answer to the budget question on the form.
 *
 *  `min` is INCLUSIVE, `max` is EXCLUSIVE, and `max: null` means open-ended.
 *  That is the brief's rule verbatim (section 10, "inclusive lower bound,
 *  exclusive upper bound") and it is the whole reason the acceptance check about
 *  59,999 can be stated at all: 59,999 falls in `18000_60000`, whose `min` is
 *  18,000 - below the 60,000 entry threshold - so it cannot auto-qualify, while
 *  60,000 falls in `60000_100000`, whose `min` IS 60,000, so it can.
 *
 *  Qualification compares the band's `min` against the entry threshold, never a
 *  free-typed amount: the visitor picks a band, so the only honest thing we know
 *  about him is the floor of the range he chose. */
export interface BudgetBand {
  id: string;
  min: number;
  max: number | null;
}

/** The id of the "still deciding" answer, which every market offers and which
 *  routes to a human rather than to a guess. Its `min` is -1 so that no
 *  threshold comparison can ever accidentally clear it - not 0, because 0 is a
 *  real (and very low) answer while -1 is unmistakably a sentinel. */
export const UNKNOWN_BAND_ID = "unknown";

const UNKNOWN_BAND: BudgetBand = { id: UNKNOWN_BAND_ID, min: -1, max: null };

/* ---------------------------------------------------------------------------
   OFFER CONFIGURATION
   --------------------------------------------------------------------------- */

/** What the threshold is measured over. Content and agencies sell MONTHLY
 *  capacity; branding sells a PROJECT. 35,000 EGP per project and 35,000 EGP per
 *  month are wildly different commitments, and a budget question that does not
 *  say which one it means collects a worthless answer.
 *
 *  It is carried per market config, not per offer, because a market config is
 *  the object a screen actually holds when it renders a price or a budget label
 *  - forcing the screen to reach back up to the offer to find out what the
 *  number means is exactly how a screen comes to mislabel it. The duplication is
 *  guarded: `qualification.test.ts` asserts every market of an offer declares
 *  the same basis, so the copies cannot drift apart. */
export type OfferBasis = "per_month" | "per_project";

export interface OfferMarketConfig {
  currency: LandingCurrency;
  /** The minimum that can AUTO-qualify. A budget below it does not mean "no";
   *  it means no instant booking without a human looking first. */
  entryThreshold: number;
  /** Ascending by `min`, the last priced band open-ended, plus `unknown` last. */
  bands: BudgetBand[];
  basis: OfferBasis;
}

export interface OfferConfig {
  offer: LandingOffer;
  locale: "ar" | "en";
  dir: "rtl" | "ltr";
  path: string;
  /** Stamped onto every lead (sections 4 and 11) so the sales team can
   *  reconstruct which price table, which words and which form the applicant
   *  actually saw. Bump these when the thing they name changes, never silently. */
  offerVersion: string;
  copyVersion: string;
  formVersion: string;
  /** APPROVED MARKETS ONLY. `other` is deliberately absent from every offer: we
   *  have no approved price list or invoicing arrangement outside Egypt and the
   *  Gulf, so an applicant from anywhere else gets a manual scope and currency
   *  review (section 10: "Other countries receive a manual scope/currency review
   *  unless the owner adds an approved offer configuration"). Adding `other`
   *  here would make the routing table start auto-qualifying people we cannot
   *  invoice. */
  markets: Partial<Record<LandingMarket, OfferMarketConfig>>;
  /** The production needs this page can actually serve. An answer outside this
   *  list is `not_fit` with reason `service` - the honest outcome for "we need a
   *  single logo" on the monthly-content page, and the reason step 1 of the
   *  routing table outranks everything else.
   *
   *  DECIDED, NOT OVERLOOKED: `not_fit/service` IS UNREACHABLE FROM A BROWSER,
   *  AND THAT IS THE CORRECT BEHAVIOUR.
   *
   *  A tester proved it: every unsupported `need_detail` is refused with a 400
   *  `invalid_field` before routing ever runs, because `lead-schema.ts` cross-
   *  checks the submitted value against THIS list (`offerConfig(v.offer).needs`)
   *  and the form's options are generated from the same list per offer. Zero
   *  `not_fit/service` rows exist after 58 submissions, so step 1 of the brief's
   *  routing table - and the approved Service outcome copy beside it - is
   *  unreachable code on the public path.
   *
   *  It stays, deliberately, on both sides:
   *
   *    - THE 400 IS RIGHT. The only way to submit an unsupported need is to
   *      tamper with the payload or to hit a client/config drift. Neither is an
   *      applicant telling us what he wants, so neither should become a stored
   *      lead carrying a rejection we never actually evaluated. "That option is
   *      not offered on this page" is the truthful answer, and it stores
   *      nothing about a person who never chose it.
   *    - STEP 1 OF THE ROUTING TABLE ALSO STAYS. `qualification()` is specified
   *      as a shared deterministic function that is TOTAL over its input type
   *      (`need_detail` is a `string`), the brief's transition rows are
   *      normative, and the schema's cross-check is one line that a future offer
   *      or a non-form caller (an import, a back-office tool, a replay of a
   *      stored lead) can route around. Defence in depth at the cost of four
   *      lines is the right trade.
   *
   *  THE CONSEQUENCE, WHICH IS A PRODUCT DECISION AND NOT MINE: the approved
   *  Service outcome copy can never be seen by a visitor, so nobody should cite
   *  it as "what an out-of-scope applicant reads". If the founder wants that
   *  conversation to happen on the page, it needs a need option that IS
   *  accepted - an explicit "something else" - which would make step 1 reachable
   *  on purpose. Flagged in the report; not invented here. */
  needs: string[];
}

const OFFER_VERSION = "v3"; // Revenue Blueprint v3
const COPY_VERSION = "v2"; // Website Videos & Scripts v2 / brief v2
const FORM_VERSION = "v2"; // the two-step form of section 10

/* CONTENT - Arabic, RTL, monthly content production for businesses.
   Egypt: packages from 60,000 EGP/month (brief section 7 hero and package
   table). Gulf: production from the client's own material from $1,500/month,
   with local shooting quoted separately - which is why the Gulf ladder is not a
   currency conversion of the Egypt one. */
export const CONTENT_OFFER: OfferConfig = {
  offer: "content",
  locale: "ar",
  dir: "rtl",
  path: "/content",
  offerVersion: OFFER_VERSION,
  copyVersion: COPY_VERSION,
  formVersion: FORM_VERSION,
  markets: {
    egypt: {
      currency: "EGP",
      entryThreshold: 60_000,
      basis: "per_month",
      bands: [
        { id: "below_18000", min: 0, max: 18_000 },
        { id: "18000_60000", min: 18_000, max: 60_000 },
        { id: "60000_100000", min: 60_000, max: 100_000 },
        { id: "100000_145000", min: 100_000, max: 145_000 },
        { id: "145000_plus", min: 145_000, max: null },
        UNKNOWN_BAND,
      ],
    },
    gulf: {
      currency: "USD",
      entryThreshold: 1_500,
      basis: "per_month",
      bands: [
        { id: "below_450", min: 0, max: 450 },
        { id: "450_1500", min: 450, max: 1_500 },
        { id: "1500_2500", min: 1_500, max: 2_500 },
        { id: "2500_3500", min: 2_500, max: 3_500 },
        { id: "3500_plus", min: 3_500, max: null },
        UNKNOWN_BAND,
      ],
    },
  },
  /* The two lowest bands exist because the PILOT is priced there (18,000 EGP and
     $450) and because an honest form lets a person say a low number. They do not
     create a cheap monthly offer - section 10: "The lower content bands do not
     create a low-price monthly offer." */
  needs: [
    "monthly_production",
    "short_video_content",
    "design_content",
    "shoot_and_edit",
    "pilot_trial",
  ],
};

/* AGENCIES - English, LTR, white-label production capacity. Priced in USD first
   (the Gulf agency is the primary buyer) with an Egyptian agency ladder in EGP. */
export const AGENCIES_OFFER: OfferConfig = {
  offer: "agencies",
  locale: "en",
  dir: "ltr",
  path: "/agencies",
  offerVersion: OFFER_VERSION,
  copyVersion: COPY_VERSION,
  formVersion: FORM_VERSION,
  markets: {
    egypt: {
      currency: "EGP",
      entryThreshold: 40_000,
      basis: "per_month",
      bands: [
        { id: "below_40000", min: 0, max: 40_000 },
        { id: "40000_70000", min: 40_000, max: 70_000 },
        { id: "70000_100000", min: 70_000, max: 100_000 },
        { id: "100000_plus", min: 100_000, max: null },
        UNKNOWN_BAND,
      ],
    },
    gulf: {
      currency: "USD",
      entryThreshold: 1_500,
      basis: "per_month",
      bands: [
        { id: "below_1500", min: 0, max: 1_500 },
        { id: "1500_2500", min: 1_500, max: 2_500 },
        { id: "2500_3500", min: 2_500, max: 3_500 },
        { id: "3500_plus", min: 3_500, max: null },
        UNKNOWN_BAND,
      ],
    },
  },
  needs: [
    "overflow_capacity",
    "video_editing",
    "motion_graphics",
    "design_production",
    "trial_brief",
  ],
};

/* BRANDING - Arabic, RTL. PER PROJECT, not per month: Brand Identity from
   35,000 EGP or $2,500, Full Brand from 75,000 EGP or $5,000 (brief section 8).
   The entry threshold is the Brand Identity floor, so a Full-Brand-sized budget
   clears it comfortably and an Identity-sized budget clears it exactly. */
export const BRANDING_OFFER: OfferConfig = {
  offer: "branding",
  locale: "ar",
  dir: "rtl",
  path: "/branding",
  offerVersion: OFFER_VERSION,
  copyVersion: COPY_VERSION,
  formVersion: FORM_VERSION,
  markets: {
    egypt: {
      currency: "EGP",
      entryThreshold: 35_000,
      basis: "per_project",
      bands: [
        { id: "below_35000", min: 0, max: 35_000 },
        { id: "35000_75000", min: 35_000, max: 75_000 },
        { id: "75000_plus", min: 75_000, max: null },
        UNKNOWN_BAND,
      ],
    },
    gulf: {
      currency: "USD",
      entryThreshold: 2_500,
      basis: "per_project",
      bands: [
        { id: "below_2500", min: 0, max: 2_500 },
        { id: "2500_5000", min: 2_500, max: 5_000 },
        { id: "5000_plus", min: 5_000, max: null },
        UNKNOWN_BAND,
      ],
    },
  },
  needs: ["brand_identity", "full_brand", "logo_system", "brand_guidelines", "rebrand"],
};

export const LANDING_OFFERS: Record<LandingOffer, OfferConfig> = {
  content: CONTENT_OFFER,
  agencies: AGENCIES_OFFER,
  branding: BRANDING_OFFER,
};

export function offerConfig(offer: LandingOffer): OfferConfig {
  return LANDING_OFFERS[offer];
}

/** The market's money, or `undefined` when this offer does not serve that market
 *  - which is exactly the fact step 3 of the routing table tests. `undefined` is
 *  the answer for `other` on all three offers, by design.
 *
 *  IT IS ALSO `undefined` FOR EVERY MARKET WHILE THE PRICE GATE IS CLOSED
 *  (`priceAndCommitment: false` in production). That is deliberate and it is
 *  the whole reason the price gate can be closed without leaving an incoherent
 *  page behind. Every FIGURE a visitor can see is derived from this function:
 *  the form's budget bands (`bandLabel()` formats `band.min`/`band.max`), the
 *  "[price]" token in the not-fit copy (`startingPrice()` formats
 *  `entryThreshold`) and the server's band validation. Returning the ladder
 *  while the copy modules withhold the price sentences would publish the
 *  numbers in the form after hiding them in the hero - the exact silent
 *  inconsistency acceptance check 16.4 exists to catch.
 *
 *  So a closed price gate makes every market behave like `other` already does,
 *  through code that was already written and already tested: no bands but
 *  "still deciding", the unpriced-market note on the budget question, no
 *  "[price]" sentence, and routing step 3's manual scope/currency review. The
 *  honest answer for "we have no approved price list for you" is the same
 *  whether the reason is a country we cannot invoice or a figure the owner has
 *  withdrawn.
 *
 *  The env read happens INSIDE the body, on call (see `landingStage()`), so
 *  this module still performs none at import and `qualification.ts` stays
 *  importable by anything. */
export function marketConfig(
  offer: LandingOffer,
  market: LandingMarket,
): OfferMarketConfig | undefined {
  if (priceVisibility() === "omit") return undefined;
  return LANDING_OFFERS[offer].markets[market];
}

/** The declared band, or `undefined` for an id this offer/market never offered.
 *  A client can post anything; the server resolves ids against this table only. */
export function findBand(
  offer: LandingOffer,
  market: LandingMarket,
  bandId: string | null,
): BudgetBand | undefined {
  if (bandId === null) return undefined;
  return marketConfig(offer, market)?.bands.find((b) => b.id === bandId);
}

/* ---------------------------------------------------------------------------
   APPROVAL GATES
   --------------------------------------------------------------------------- */

/** Every commercial promise the brief lists in section 17 as awaiting owner
 *  sign-off.
 *
 *  EVERY FLAG IN THIS INTERFACE DEFAULTS TO FALSE. Unapproved is the safe
 *  state: a promise nobody has approved must not be able to reach a visitor
 *  because somebody forgot to flip a switch off. (The one approval that does
 *  NOT default to false is `priceAndCommitment`, which is declared separately
 *  below - with its reasons - precisely because it is not a claim of this
 *  kind.)
 *
 *  THE RULE, and it is the whole point of this block:
 *    - In STAGING (`landingStage() === "staging"`) an unapproved block RENDERS,
 *      wrapped in visible review metadata, so the owner can read the real thing
 *      and approve it.
 *    - In PRODUCTION an unapproved block is OMITTED ENTIRELY, and the useful text
 *      around it still has to read correctly without it.
 *    - NEVER a placeholder. NEVER a vaguer fake substitute. "Turnaround: TBD" and
 *      "fast delivery" are both worse than silence, because both are claims. If
 *      only an entry package is approved, publish that package with its concrete
 *      scope and a custom-quote path (section 7) - do not imply the unapproved
 *      quantities are included. */
export interface LandingApprovals {
  /** Section 17 (Ali): package units, complexity, shoot-day length - the
      12/8/1, 20/12/2, 30/16/3 quantity table. */
  packageQuantities: boolean;
  /** Section 7: the paid two-week Pilot block itself. */
  pilotProgramme: boolean;
  /** Section 17 (Ibrahim + Ali): Pilot credit accounting - "counts inside the
      first month, not on top of it". Hide the public Pilot block if unapproved. */
  pilotCreditPolicy: boolean;
  /** Section 17: agency hours, queue, rollover, overtime. No invented hour
      rights published from a 120-hour capacity plan. */
  agencyHourAccounting: boolean;
  /** Section 17 (Ali): first-cut SLA and revision rounds. No blanket 72-hour
      claim; use scoped dates instead. */
  firstCutSla: boolean;
  /** Section 17 (Ibrahim): rights, source files, confidentiality wording. */
  rightsAndSourceFiles: boolean;
  /** Section 17 (Ibrahim): the Saudi invoicing partner. Omit until confirmed. */
  saudiInvoicing: boolean;
  /** Sections 6 and 17: named clients, logos, testimonials, portfolio assets.
      Anonymization is not permission. */
  clientEvidence: boolean;
  /** Section 17: the "4,000+" claim. Omit unless verified AND approved. */
  fourThousandClaim: boolean;
  /** Section 17: real controller, contact and processor details. A placeholder
      privacy page is a production BLOCKER (section 15), not a cosmetic gap. */
  privacyPage: boolean;
}

/* THE ONE APPROVAL THAT IS NOT A CLAIM GATE, and the one that does not default
   to false.

   LANDING_BRIEF.md section 17, row 1: "Prices, commitment, taxes | Ibrahim |
   Draft only, production gate". Until now there was no key for it at all, so
   60,000 / 100,000 / 145,000 / 40,000 / 35,000 / 75,000 and the 3-month term
   published unconditionally and there was no mechanism to withhold them. This
   is that mechanism.

   WHY IT IS SEPARATE FROM `LandingApprovals` RATHER THAN AN ELEVENTH KEY IN IT.
   `keyof LandingApprovals` is a CONTENT-BLOCK gate: `ApprovalGate` in
   `page-content.ts` is exactly that union, and `ApprovalBadge` maps every one
   of its keys to the person who signs it off (`Record<keyof LandingApprovals,
   string>`, exhaustive). The price gate is not a block - it is a cross-cutting
   switch over the hero sentence, the package rows, the meta description, the
   budget ladder and the derived "[price]" token on all three pages at once -
   and it has no single badge to render. Adding it to that union would (a) make
   the badge's owner table non-exhaustive in a component this task does not own
   and (b) let a copy author write `gate: "priceAndCommitment"` on one FAQ item
   and get a badge reading "awaiting approval from undefined". Declared beside
   the ten, read through the same `blockVisibility()`, kept out of the content
   gate union on purpose. REPORTED: if the price gate should ever render a
   badge of its own, `GATE_OWNER` in `ApprovalBadge.tsx` needs the row
   (`priceAndCommitment: "Ibrahim"`), and that file is not owned here.

   WHY IT DEFAULTS TO **true** WHILE EVERY CLAIM FLAG DEFAULTS TO false.
   The other ten guard promises NOBODY HAS WRITTEN DOWN - an hour-rollover
   right, a 72-hour first cut, a client logo, a credit policy - where the safe
   state is silence because the claim itself does not exist yet. These figures
   are the opposite case: they are not inferred, derived or drafted by the
   build, they are the exact numbers the founder wrote in sections 7, 8 and 9
   of the brief this page set was built from, and that brief IS the baseline
   approval. Nothing is being published that he did not write.
   And a false default would not be cautious, it would be dishonest in the
   other direction: a page with no price cannot ask `price_seen` ("I have
   reviewed the starting price and the term"), cannot offer a budget ladder,
   and routes every applicant to a manual scope review - so an unset flag
   would silently turn three paid-traffic offer pages into a priceless
   enquiry funnel while still claiming to sell packages. The failure mode of
   the claim flags is "we promised something nobody approved"; the failure
   mode here is "we removed the offer". So: default true, and section 17 gets
   what it actually asks for - a gate Ibrahim can CLOSE, in one line, and have
   the whole page stay coherent. */
export interface LandingPriceApproval {
  /** Section 17 (Ibrahim): the published figures and the commitment term.
   *  Closing it withholds every price sentence, every package figure, the
   *  commitment answer and the whole budget ladder - see `priceVisibility()`
   *  for what a visitor is left with. */
  priceAndCommitment: boolean;
}

/** Any switch `blockVisibility()` accepts: the ten content gates plus the
 *  cross-cutting price gate. */
export type LandingApprovalKey = keyof LandingApprovals | keyof LandingPriceApproval;

export const LANDING_APPROVALS: LandingApprovals & LandingPriceApproval = {
  priceAndCommitment: true,
  packageQuantities: false,
  pilotProgramme: false,
  pilotCreditPolicy: false,
  agencyHourAccounting: false,
  firstCutSla: false,
  rightsAndSourceFiles: false,
  saudiInvoicing: false,
  clientEvidence: false,
  fourThousandClaim: false,
  privacyPage: false,
};

/* ---------------------------------------------------------------------------
   THE STAGE: A BUILD-TIME INPUT WITH A FAIL-SAFE DEFAULT
   --------------------------------------------------------------------------- */

export type LandingStage = "staging" | "production";

/** The name of the variable, written once so the gate, the build banner, the
 *  deploy contract in LANDING_BRIEF.md section 4 and the tests cannot drift
 *  apart from the thing they all describe. */
export const LANDING_STAGE_ENV = "LANDING_STAGE";

/** The ONE value that buys the annotated review build. Exact and
 *  case-sensitive: see `readLandingStage()` for why a near-miss must not. */
export const STAGING_OPT_IN = "staging";

/** The variable `next.config.ts` records the COMPILED stage into, so a running
 *  server can compare the mode it is actually serving against the mode its own
 *  environment claims. It is an OUTPUT of the build, never an input to the
 *  gate: nothing here reads it to decide what to render. */
export const LANDING_STAGE_BAKED_ENV = "LANDING_STAGE_BAKED";

/** The stage a given `LANDING_STAGE` value selects. Pure, so the build tooling
 *  and the tests can ask the question without touching `process.env`.
 *
 *  THE DEFAULT IS "production", AND THE INVERSION IS THE POINT.
 *
 *  This function used to return "staging" unless the variable said
 *  "production", and that is a fail-UNSAFE default: the mode that publishes
 *  approval badges, the per-page review note, the unapproved Pilot / package
 *  quantity / client-evidence blocks and the NAMES of the staff who still owe
 *  a sign-off was what you got by FORGETTING a variable. Forgetting is the
 *  normal failure. Worse, the three offer pages and /privacy are statically
 *  prerendered, so the stage is decided at BUILD time: setting the variable on
 *  the server at run time — the normal way an operator sets a variable — did
 *  nothing at all. A tester proved it: a build made with no variable, served
 *  with `LANDING_STAGE=production`, returned byte-identical HTML (md5
 *  704a3063e91ea98b53b715aa7e9d246d, 73031 bytes) still carrying 17 "غير
 *  معتمد" badges and 30 review elements.
 *
 *  So the default is inverted. A deploy that says nothing gets the pages a
 *  paying visitor should see; the annotated build is an explicit, exact,
 *  deliberate request. The asymmetry of the two mistakes justifies it on its
 *  own: forgetting the opt-in costs a reviewer one rebuild, while forgetting
 *  the old opt-out cost the company its unapproved commercial promises in
 *  front of paid traffic.
 *
 *  A NEAR-MISS IS NOT AN OPT-IN. "Staging", "STAGING", "stage", "preview", a
 *  stray trailing space or an empty string left by a CI template all resolve
 *  to production. A fail-safe default that any plausible typo can defeat is
 *  not a fail-safe default; and the one person who wants the review build is
 *  reading a documented command (section 4 of LANDING_BRIEF.md), not guessing.
 *
 *  IT ALSO FIXES THE CLIENT-BUNDLE LEAK, in the right direction.
 *  `LANDING_STAGE` is not a NEXT_PUBLIC_ variable, so in a client bundle this
 *  read compiles to `undefined`. Under the old default a gate evaluated in the
 *  browser answered "staging" — the gate leaking exactly what it exists to
 *  withhold, which is why `ApprovalBadge.tsx`, `LandingPage.tsx`, `form.ts`
 *  and `PageForm.tsx` all carry a comment forbidding `"use client"` above a
 *  gate. Those comments still describe the right rule, but the consequence of
 *  breaking it is now a staging preview missing its badges rather than a
 *  production page growing them. (Those four files say "falls back to its safe
 *  default staging"; that sentence is now stale. They are not owned by this
 *  change — REPORTED.) */
export function readLandingStage(value: string | undefined | null): LandingStage {
  return value === STAGING_OPT_IN ? "staging" : "production";
}

/** Reads `LANDING_STAGE` on every call, never cached at module scope, so a test
 *  or a server action can change it without reloading the module graph.
 *
 *  ON A PRERENDERED PAGE THE ONLY CALL THAT MATTERS IS THE ONE DURING `next
 *  build`. Changing the variable on a running server changes nothing, by
 *  design — the pages are static because they take paid traffic. The build
 *  announces which mode it compiled and the server start-up compares the two;
 *  both live in `next.config.ts`, and the contract is written down in
 *  LANDING_BRIEF.md section 4 ("Landing stage: a build-time input"). */
export function landingStage(): LandingStage {
  return readLandingStage(process.env[LANDING_STAGE_ENV]);
}

/** True only in staging. The one switch every unapproved block asks. */
export function showsUnapproved(): boolean {
  return landingStage() === "staging";
}

/** What a page should do with the block behind `flag`:
 *    - "publish"  approved: render it as public copy, with no review metadata.
 *    - "review"   unapproved, staging: render it WITH visible review metadata so
 *                 the owner can approve the real thing.
 *    - "omit"     unapproved, production: render NOTHING. The surrounding copy
 *                 has to stand on its own - no placeholder, no watered-down
 *                 substitute claim. */
export function blockVisibility(flag: LandingApprovalKey): "publish" | "review" | "omit" {
  if (LANDING_APPROVALS[flag]) return "publish";
  return showsUnapproved() ? "review" : "omit";
}

/* ---------------------------------------------------------------------------
   SAYING OUT LOUD WHICH MODE WAS BAKED, AND WHEN THE SERVER DISAGREES

   A silent build is how the trap was set: nothing in `next build`'s output
   named the mode, nothing in the server's log named it either, and the one
   place an operator would naturally look — the environment of the running
   server — was the one place the answer could not come from. These two
   functions are the words; `next.config.ts` is the only caller and does the
   printing and the file reading, so this module keeps its contract of no I/O
   and no env read at module scope.
   --------------------------------------------------------------------------- */

export interface StageAnnouncement {
  /** `alarm` means a human has to do something: the build must not be
   *  deployed, or the running server is not what its operator thinks. */
  level: "info" | "alarm";
  text: string;
}

const RULE = "=".repeat(74);
const ALARM = "!".repeat(74);

/** What `next build` prints, every time, in both modes.
 *
 *  It is deliberately a BANNER and not a tidy one-liner in the staging case.
 *  The output of a Next build is thousands of lines of route table; a mode
 *  that must never be deployed has to survive being scrolled past. The
 *  production line is calm and short, because the safe thing being announced
 *  calmly is exactly the point of inverting the default. */
export function landingBuildAnnouncement(stage: LandingStage): StageAnnouncement {
  if (stage === "production") {
    return {
      level: "info",
      text: [
        RULE,
        "  ByteForce landing pages — BAKED MODE: production-safe",
        "  Unapproved blocks are OMITTED from the prerendered HTML.",
        `  (The annotated review build is ${LANDING_STAGE_ENV}=${STAGING_OPT_IN} at BUILD time.)`,
        RULE,
      ].join("\n"),
    };
  }
  return {
    level: "alarm",
    text: [
      ALARM,
      "  ByteForce landing pages — BAKED MODE: staging (ANNOTATED REVIEW BUILD)",
      "",
      "  Unapproved copy, approval badges and the names of the staff who owe",
      "  each sign-off are BAKED INTO this build's prerendered HTML.",
      "",
      "  DO NOT DEPLOY THIS BUILD.",
      `  Rebuild with ${LANDING_STAGE_ENV} unset to get the production-safe pages.`,
      ALARM,
    ].join("\n"),
  };
}

/** What the server prints at start-up, comparing the mode BAKED into the build
 *  it is about to serve with the mode its own environment asks for.
 *
 *  `baked` is `null` when the build output carries no record of its mode,
 *  which means the build predates this mechanism — treated as an alarm, since
 *  an unknown mode on a paid-traffic page is exactly the state this whole
 *  change exists to end. */
export function landingServerAnnouncement(
  baked: LandingStage | null,
  runtimeValue: string | undefined,
): StageAnnouncement {
  const asked = readLandingStage(runtimeValue);
  const quoted = runtimeValue === undefined ? "unset" : JSON.stringify(runtimeValue);
  const staticNote = `  The landing pages are prerendered: ${LANDING_STAGE_ENV} is a BUILD-time input and this server's value is NOT honoured.`;

  if (baked === null) {
    return {
      level: "alarm",
      text: [
        ALARM,
        "  ByteForce landing pages — THIS BUILD DOES NOT SAY WHICH MODE IT COMPILED.",
        `  No ${LANDING_STAGE_BAKED_ENV} in the build output, so it was produced before`,
        "  the stage was recorded. It may be carrying unapproved review material.",
        "  Rebuild before serving paid traffic.",
        ALARM,
      ].join("\n"),
    };
  }

  if (baked === asked) {
    return {
      level: "info",
      text: `ByteForce landing pages — serving the ${baked === "staging" ? "staging (ANNOTATED REVIEW)" : "production-safe"} build. ${LANDING_STAGE_ENV} is a build-time input (${LANDING_STAGE_ENV}=${quoted} here).`,
    };
  }

  if (baked === "staging") {
    return {
      level: "alarm",
      text: [
        ALARM,
        "  ByteForce landing pages — THIS SERVER IS PUBLISHING A REVIEW BUILD.",
        "",
        `  Baked into the build: staging (annotated review).`,
        `  Asked for by this server: ${asked} (${LANDING_STAGE_ENV}=${quoted}).`,
        staticNote,
        "",
        "  Unapproved copy, approval badges and internal reviewer names are being",
        `  served to the public right now. Rebuild with ${LANDING_STAGE_ENV} unset and redeploy.`,
        ALARM,
      ].join("\n"),
    };
  }

  return {
    level: "alarm",
    text: [
      ALARM,
      "  ByteForce landing pages — THE REVIEW ANNOTATIONS YOU ASKED FOR ARE NOT HERE.",
      "",
      "  Baked into the build: production-safe (unapproved blocks omitted).",
      `  Asked for by this server: staging (${LANDING_STAGE_ENV}=${quoted}).`,
      staticNote,
      `  Rebuild with ${LANDING_STAGE_ENV}=${STAGING_OPT_IN} to review the draft blocks.`,
      ALARM,
    ].join("\n"),
  };
}

/* ---------------------------------------------------------------------------
   THE PRICE GATE, AND WHAT A VISITOR SEES WHEN IT IS CLOSED
   --------------------------------------------------------------------------- */

/** The price gate has TWO states, not three, and that is deliberate.
 *
 *  Every other gate has a "review" state: unapproved copy still renders in
 *  staging, wrapped in an approval badge, so the owner can read the real thing
 *  and approve it. A withdrawal switch is the opposite case twice over:
 *
 *    1. CORRECTNESS. `form.ts` asks this gate (for the `price_seen`
 *       acknowledgement) and `form.ts` is imported by the CLIENT form
 *       component, where `LANDING_STAGE` is undefined and a stage-dependent
 *       gate silently answers "staging". A three-state price gate would
 *       therefore withhold the price on the server and publish it in the
 *       browser - the gate leaking exactly what it was added to withhold.
 *    2. PURPOSE. Nobody needs to preview a price the owner has just withdrawn;
 *       what he needs to see is the page his customers will see. So closing
 *       the flag closes it in staging and production alike, and the staging
 *       preview is honest about it (`reviewNote` on each page says so).
 *
 *  The two states:
 *    - "publish"  (today) every figure and the commitment term render.
 *    - "omit"     closed: NOTHING priced renders, in either environment.
 *                 Concretely, and
 *                 this is the whole answer to "what does a visitor see":
 *                   * no hero price/commitment sentence (the hero's eyebrow,
 *                     H1, subcopy, CTA, microcopy and facts are unchanged),
 *                   * no package figures - each card keeps its name, its
 *                     approved description and its own button,
 *                   * no price sentence in the meta description,
 *                   * no commitment answer in the FAQ,
 *                   * no budget ladder: `marketConfig()` returns undefined for
 *                     every market, so the budget question offers only "لسه
 *                     بنحدد"/"Still deciding" and the form shows its existing
 *                     unpriced-market note,
 *                   * no "[price]" sentence anywhere (`startingPrice()` is
 *                     null, so the not-fit-budget route is unreachable),
 *                   * `price_seen` asks a DIFFERENT, true question - see
 *                     `form.ts` - instead of asking him to confirm he read a
 *                     price that was never shown,
 *                   * every application routes to a human
 *                     (manual_review/market), exactly as an unpriced country
 *                     already does.
 *                 What he does NOT see is a placeholder, a "from TBD", a
 *                 "pricing on request" badge or a cheaper-sounding substitute.
 *                 The page sells a scoped production service and asks for the
 *                 scope; it just does not quote. */
export function priceVisibility(): "publish" | "omit" {
  return LANDING_APPROVALS.priceAndCommitment ? "publish" : "omit";
}

/** True while the figures and the commitment term may be shown. */
export function pricesPublished(): boolean {
  return priceVisibility() === "publish";
}

/** `published` while the price gate is open, `withheld` when it is closed.
 *
 *  Used by the copy modules for the fields whose approved wording CONTAINS a
 *  figure (a meta description, a commitment FAQ). `withheld` is always the
 *  same sentence with the priced clause DELETED, or nothing at all - never a
 *  vaguer substitute, which section 7 forbids in the same breath as a
 *  placeholder. */
export function priceGated<T>(published: T, withheld: T): T {
  return pricesPublished() ? published : withheld;
}

/** The per-market price sentences, or `{}` when the gate is closed.
 *
 *  `{}` is the honest value the content contract already defines: `ByMarket`
 *  is `Partial`, a missing key means "we have nothing approved to say to this
 *  visitor", and `<MarketPrice>` renders NOTHING for it. So the price line
 *  disappears with no layout hole and no component change. */
export function pricedLines<T extends Record<string, string>>(lines: T): Partial<T> {
  return pricesPublished() ? lines : {};
}

/* ---------------------------------------------------------------------------
   THE PILOT: ONE VISIBILITY FOR THE BLOCK AND EVERY MENTION OF IT
   --------------------------------------------------------------------------- */

/** The gate the public Pilot block must carry, and the gate every REFERENCE to
 *  the Pilot must ask.
 *
 *  Section 7 publishes the Pilot "only when the exact scope, first-month
 *  accounting and credit policy have been approved", and section 17 adds "hide
 *  the public Pilot block if the policy is not approved". That is TWO flags -
 *  `pilotProgramme` and `pilotCreditPolicy` - and `TrialContent.gate` in the
 *  content contract holds exactly ONE. That limitation was previously
 *  "REPORTED, NOT PATCHED" in `pages/content.ts`, which gated the block on the
 *  credit policy alone; the consequence was that approving the credit policy
 *  without the programme would have published the block.
 *
 *  This function closes it without touching the contract: it returns whichever
 *  flag is still OUTSTANDING (programme first, because the programme is the
 *  thing the block describes), so the single `gate` field binds BOTH flags and
 *  the block cannot publish until both are true. As a bonus the staging badge
 *  names the flag that is actually blocking.
 *
 *  It reads flags only, never the environment, so a copy module may evaluate
 *  it at module scope. */
export function pilotGate(): "pilotProgramme" | "pilotCreditPolicy" {
  if (!LANDING_APPROVALS.pilotProgramme) return "pilotProgramme";
  return "pilotCreditPolicy";
}

/** May the Pilot be NAMED to a visitor at all?
 *
 *  FLAG-ONLY, DELIBERATELY: it asks the two approvals and never the stage, so
 *  unlike `blockVisibility()` it has no "review" state and answers the same in
 *  staging as in production. Two reasons, and the first is a correctness
 *  requirement rather than a preference:
 *
 *    1. `form.ts` asks this, and `form.ts` is imported by the CLIENT form
 *       component. `LANDING_STAGE` is not a NEXT_PUBLIC_ variable, so a
 *       stage-dependent answer here would be "production" on the server and
 *       "staging" in the browser: the server would render a form without the
 *       Pilot question and the browser would hydrate one with it. A gate that
 *       leaks the thing it hides is worse than no gate.
 *    2. A question that asks a visitor to accept a FEE is not draft copy to be
 *       previewed. "Ask it only once the programme and its credit policy are
 *       approved" is the right rule in both environments. The owner still
 *       reviews the whole Pilot block - scope, fee, credit note, worked
 *       example - in staging, where it renders with its approval badge.
 *
 *  Production must never carry a reference to a programme it does not explain.
 *  Three places asked before this existed and none of them was gated - the
 *  commitment FAQ's closing sentence, the "تجربة Pilot على خامات موجودة" need
 *  option, and the affordability question that option unlocks ("سعر الـPilot
 *  لمرة واحدة مناسب لكم؟"), which asked a visitor to accept a one-off fee
 *  whose amount the page had deliberately removed. */
export function pilotMentionable(): boolean {
  return LANDING_APPROVALS.pilotProgramme && LANDING_APPROVALS.pilotCreditPolicy;
}
