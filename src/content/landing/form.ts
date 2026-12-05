/* =========================================================================
   THE QUALIFICATION FORM'S FIELD DEFINITIONS — the one description of what is
   asked, in which order, in which step, in both languages.

   LANDING_BRIEF.md §10 ("Qualification form and routing") is normative here
   and every label below is COPIED from its tables, not paraphrased: the
   Arabic column of §10's field table, and the English sentence listing the
   /agencies labels directly underneath it. A label is approved copy. If a
   label reads wrong, it is fixed in the brief first and then here, never the
   other way round.

   WHY DATA AND NOT JSX. Three pages render this form in two languages and two
   directions, the server re-validates every field it defines, and the test
   round walks it to assert the two-step split. Four readers, one list. A
   field declared in a component is a field the server can forget to validate.

   WHAT THIS FILE DOES NOT DO:
     - It does not route. `qualify()` in `src/lib/landing/qualification.ts` is
       the only implementation of §10's ordered table, and it is pure so the
       browser preview and the authoritative server pass agree.
     - It does not price. Budget options come from `marketConfig()` in
       `src/content/landing/offers.ts` at render time (see `budget_band`).
     - It does not validate. It declares the RULES; the Zod schema on the
       server owns enforcement, and `LANDING_FORM_ERRORS` below is the one
       place the wording of a failure lives.
     - It holds no default values and no React import, so the server can
       import it without pulling a component graph behind it.

   ONE MINUTE IS NOT CLAIMED ANYWHERE. §10: "Two labelled steps; no
   unsupported 'under one minute' claim. Measure completion time before
   stating one." Completion time has not been measured on this form, so no
   string in this file — step label, help text or microcopy — states or
   implies one.
   ========================================================================= */

import type { OfferBasis } from "@/content/landing/offers";
import { pilotMentionable, priceGated } from "@/content/landing/offers";
import type { LandingInterest, LandingOffer, LandingRoute } from "@/lib/landing/types";

/* =========================================================================
   TWO APPROVAL GATES ARE READ IN THIS FILE, AND BOTH ARE FLAG-ONLY.

   `pilotMentionable()` and `priceGated()` read `LANDING_APPROVALS` and NOTHING
   ELSE — no `LANDING_STAGE`, no `landingStage()`, no `blockVisibility()`. That
   is a hard requirement, not a style choice: this module is imported by
   `QualificationForm`, which is a CLIENT component, and `LANDING_STAGE` is not
   a NEXT_PUBLIC_ variable. A stage-dependent gate here would answer "staging"
   in the browser while the server answered "production", so the server would
   render a form without the Pilot question and the browser would hydrate one
   WITH it — the gate leaking exactly the thing it was added to hide
   (`ApprovalBadge.tsx` and `PageForm.tsx` both record this trap).

   Consequence, stated plainly: the Pilot question and the Pilot need option are
   hidden in STAGING too, not only in production. For a question that asks a
   visitor to accept a fee, "ask it only once the programme and its credit
   policy are actually approved" is the right rule in both environments, and the
   owner still reviews the full Pilot block (fee, credit note, worked example)
   in staging, where it renders with its approval badge.

   THE GATED VALUES ARE GETTERS, so the switch is live: flipping a flag in
   `LANDING_APPROVALS` changes what this module reports on the next read rather
   than on the next process start. That is what makes the gate testable without
   mocking the module graph.
   ========================================================================= */

/* ---------------------------------------------------------------------------
   FIELD IDS
   --------------------------------------------------------------------------- */

/** Every field this form can ask, and nothing else. A string union rather than
 *  an enum for the house reason (`types.ts`): these ids are what the lead row
 *  and the analytics step events are keyed by, so one spelling, checked at
 *  compile time, on the way in and on the way out.
 *
 *  The ids line up one-for-one with the `LandingLead` columns that store them
 *  (`market`, `needDetail`, `budgetBand`, `timing`, `decisionRole`,
 *  `decisionPath`, `priceSeen`, `name`, `company`, `companyLink`, `whatsapp`,
 *  `email`, `requestContact`, `marketingOptIn`) — deliberately, so a reviewer
 *  can read a stored application against the screen it came from.
 *
 *  NOT IN THIS UNION, and reported rather than invented (see the two consts at
 *  the bottom of this file): the optional short need detail (§10, stored as
 *  `LandingLead.needNote`) and the separate Pilot-fee affordability question
 *  (§10, stored as `LandingLead.pilotFeeAffordable` and read by routing step
 *  7). Both are required by the brief and both are missing from the id list
 *  this contract was specified with, so they are declared as standalone
 *  questions below instead of being smuggled into the union. */
export type LandingFieldId =
  | "market"
  | "need_detail"
  | "budget_band"
  | "timing"
  | "decision_role"
  | "decision_path"
  | "price_seen"
  | "name"
  | "company"
  | "company_link"
  | "whatsapp"
  | "email"
  | "request_contact"
  | "marketing_opt_in";

/* ---------------------------------------------------------------------------
   SHAPES
   --------------------------------------------------------------------------- */

/** One answer. `value` is the stored value and is NEVER translated — it is a
 *  `LandingMarket`, `LandingTiming`, `LandingDecisionRole`,
 *  `LandingDecisionPath` or an offer `needs` entry — while `label` is what the
 *  visitor reads. The database stores the value, the sales team reads the
 *  label, and the two can be changed independently. */
export interface FieldOption {
  value: string;
  label: { ar: string; en: string };
}

/** One field.
 *
 *  `label`/`help` are `{ ar, en }` literals rather than the i18n core's `Msg`
 *  ({ en, ar }) because this contract was specified with Arabic first and nine
 *  modules are being written against it in parallel; the two shapes are
 *  structurally identical, so a component that already holds a `tFor(locale)`
 *  can still read these with `label[locale]`. No existing i18n dictionary is
 *  touched by this file.
 *
 *  `required` is the STATIC requirement. Two fields have a requirement that
 *  depends on the computed route rather than on the field, and both are
 *  documented at their declaration: see `email` (and `emailRequired()`). */
export interface FieldDef {
  id: LandingFieldId;
  /** 1 = the need and the money. 2 = who he is. Two labelled steps (§10). */
  step: 1 | 2;
  kind: "select" | "radio" | "text" | "tel" | "email" | "url" | "checkbox" | "textarea";
  label: { ar: string; en: string };
  help?: { ar: string; en: string };
  required: boolean;
  options?: FieldOption[];
  /** Shown only while `on` holds one of `equals`. Hidden means NOT ASKED and
   *  therefore stored NULL, which is exactly what `decisionPath` is on an
   *  owner's record — `decisionReady()` must never require an answer to a
   *  question the form did not put on the screen. */
  conditional?: { on: LandingFieldId; equals: string[] };
}

/* ---------------------------------------------------------------------------
   STEP LABELS
   --------------------------------------------------------------------------- */

/** The two labelled steps. §10 requires that they be LABELLED and says nothing
 *  about the words, so these two are authored (reported as such), written to
 *  describe the work rather than to promise its speed. */
export const LANDING_FORM_STEPS: { step: 1 | 2; label: { ar: string; en: string } }[] = [
  { step: 1, label: { ar: "الاحتياج والميزانية", en: "Your need and budget" } },
  { step: 2, label: { ar: "بيانات التواصل", en: "Your contact details" } },
];

/* ---------------------------------------------------------------------------
   NEED OPTIONS, PER OFFER
   --------------------------------------------------------------------------- */

/** The production needs each page can actually serve.
 *
 *  THE VALUES ARE NOT FREE. They must equal `offerConfig(offer).needs`
 *  exactly, because routing step 1 answers "no supported production need" by
 *  testing membership of that array: an option whose value is missing from it
 *  renders a choice that is guaranteed to come back `not_fit(service)`, and a
 *  `needs` entry with no option here is a service we sell and never offer.
 *  `needOptionsMatchOffer()` below is the mechanical check; it is a function
 *  and not a module-scope assertion so that a mismatch fails a test instead of
 *  taking three marketing pages down at import time.
 *
 *  The LABELS are authored (reported): §10 says only "service-specific choices
 *  plus optional short detail" and supplies no option text, so these are
 *  written in each page's own voice — Egyptian Arabic on /content and
 *  /branding, English on /agencies — and must be read by the owner with the
 *  rest of the copy. */
export const NEED_DETAIL_OPTIONS: Record<LandingOffer, FieldOption[]> = {
  content: [
    {
      value: "monthly_production",
      label: { ar: "إنتاج محتوى شهري منتظم", en: "Regular monthly content production" },
    },
    {
      value: "short_video_content",
      label: { ar: "فيديوهات قصيرة للسوشيال", en: "Short-form video for social" },
    },
    {
      value: "design_content",
      label: { ar: "تصميمات ومحتوى مطبوع أو رقمي", en: "Design content" },
    },
    {
      value: "shoot_and_edit",
      label: { ar: "تصوير ومونتاج", en: "Shooting and editing" },
    },
    /* THE PILOT OPTION IS DECLARED HERE AND WITHHELD BY `needDetailOptions()`.
       It stays in this table because the table is the VOCABULARY — it must
       equal `CONTENT_OFFER.needs` exactly, the server validates `need_detail`
       against that same list, and routing step 7 reads the Pilot path. What is
       gated is whether the option is ever put on a screen; what is not gated is
       whether the engine still understands the value. See `PILOT_NEED_VALUE`
       below. */
    {
      value: "pilot_trial",
      label: { ar: "تجربة Pilot على خامات موجودة", en: "A Pilot on existing material" },
    },
  ],
  agencies: [
    {
      value: "overflow_capacity",
      label: { ar: "تغطية ضغط الإنتاج", en: "Overflow production capacity" },
    },
    { value: "video_editing", label: { ar: "مونتاج فيديو", en: "Video editing" } },
    { value: "motion_graphics", label: { ar: "موشن جرافيك", en: "Motion graphics" } },
    {
      value: "design_production",
      label: { ar: "تنفيذ تصميمات", en: "Design production" },
    },
    {
      value: "trial_brief",
      label: { ar: "بريف تجريبي مدفوع", en: "A paid Trial Brief" },
    },
  ],
  branding: [
    { value: "brand_identity", label: { ar: "هوية بصرية", en: "Brand identity" } },
    { value: "full_brand", label: { ar: "تأسيس براند كامل", en: "Full brand" } },
    { value: "logo_system", label: { ar: "نظام لوجو", en: "Logo system" } },
    {
      value: "brand_guidelines",
      label: { ar: "دليل استخدام الهوية", en: "Brand guidelines" },
    },
    { value: "rebrand", label: { ar: "تطوير هوية قائمة", en: "Rebrand" } },
  ],
};

/** The one need value that names the Pilot. A constant rather than a literal
 *  in two places, because the filter below and the engine's routing step 7 must
 *  agree about which answer means "he asked for the Pilot". */
export const PILOT_NEED_VALUE = "pilot_trial";

/** THE OPTIONS A VISITOR IS ACTUALLY SHOWN, which is not the same list as the
 *  vocabulary above.
 *
 *  WHY THE PILOT OPTION IS WITHHELD. Section 17 says to hide the public Pilot
 *  block while its policy is unapproved, and the block is hidden today. An
 *  option reading "تجربة Pilot على خامات موجودة" on a page that (correctly)
 *  never explains the Pilot, prices it, or says what it credits against, is
 *  an offer the page cannot keep: selecting it used to open a question asking
 *  whether a one-off fee was affordable WITHOUT EVER NAMING THE FEE, because
 *  the fee lives in the block that is hidden. Withholding the option is the
 *  only resolution that does not require publishing an unapproved price.
 *
 *  WHAT IS NOT LOST. `CONTENT_OFFER.needs` still contains `pilot_trial`, the
 *  server still accepts it, `qualify()` still routes
 *  `pilot_requested`/`pilot_fee_affordable` through step 7, and every stored
 *  lead keeps its meaning. The Pilot path is intact and unreachable, which is
 *  the difference between hiding a question and deleting a capability: the day
 *  both Pilot flags turn true, the option, the fee question and the block
 *  appear together. */
export function needDetailOptions(offer: LandingOffer): FieldOption[] {
  if (pilotMentionable()) return NEED_DETAIL_OPTIONS[offer];
  return NEED_DETAIL_OPTIONS[offer].filter((option) => option.value !== PILOT_NEED_VALUE);
}

/** The test hook for the invariant above: every option value is a declared
 *  need, and every declared need has an option. Returns the two differences so
 *  a failure names the value rather than just failing.
 *
 *  IT CHECKS THE VOCABULARY (`NEED_DETAIL_OPTIONS`), NOT THE VISIBLE LIST, and
 *  that is the point: a gated option is still a declared need, while a need
 *  with no option at all is a service we sell and never offer. Reading
 *  `needDetailOptions()` here would make an approval gate look like a
 *  configuration bug. */
export function needOptionsMatchOffer(
  offer: LandingOffer,
  offerNeeds: readonly string[],
): { missingOptions: string[]; unknownOptions: string[] } {
  const values = NEED_DETAIL_OPTIONS[offer].map((o) => o.value);
  return {
    missingOptions: offerNeeds.filter((need) => !values.includes(need)),
    unknownOptions: values.filter((value) => !offerNeeds.includes(value)),
  };
}

/* ---------------------------------------------------------------------------
   BUDGET: LABEL BY BASIS, OPTIONS AT RENDER TIME
   --------------------------------------------------------------------------- */

/** §10: "Per month for retainers, total project for branding". 35,000 per
 *  project and 35,000 per month are different commitments, so a budget
 *  question that does not say which one it means collects a worthless answer —
 *  and a page that labels a project budget "monthly" has actively misled
 *  somebody about a price.
 *
 *  THE RULE FOR EVERY COMPONENT: render `budgetFieldLabel(basis)` with the
 *  basis from `marketConfig(offer, market).basis`. Do NOT render the static
 *  `label` on the `budget_band` field definition — it is basis-neutral and
 *  exists only so the shared `FieldDef` shape stays uniform.
 *
 *  The `per_month` English wording is §10's verbatim /agencies label; the
 *  `per_project` pair and the Arabic variants are authored (reported). */
export const BUDGET_LABEL_BY_BASIS: Record<OfferBasis, { ar: string; en: string }> = {
  per_month: { ar: "الميزانية المتوقعة شهريًا", en: "Monthly production budget" },
  per_project: { ar: "الميزانية المتوقعة للمشروع كامل", en: "Total project budget" },
};

export function budgetFieldLabel(basis: OfferBasis): { ar: string; en: string } {
  return BUDGET_LABEL_BY_BASIS[basis];
}

/** The "still deciding" answer, which §10 requires every market to offer and
 *  names in Arabic verbatim. Its value is `UNKNOWN_BAND_ID` from `offers.ts`
 *  (the literal "unknown"), repeated here as a string rather than imported as
 *  a value; the test round asserts the two agree. (The original reason was
 *  that this module's imports were type-only. That is no longer true — the two
 *  approval predicates at the top are value imports from the same pure module
 *  — so the duplication is now only a duplication. It is left alone rather
 *  than churned, and the assertion that the two agree still guards it.)
 *
 *  It routes to a human (`manual_review`, reason `budget_unknown`), which is
 *  why it must exist: without it the honest answer "we have not decided yet"
 *  has to be faked as a number. */
export const UNKNOWN_BAND_OPTION: FieldOption = {
  value: "unknown",
  label: { ar: "لسه بنحدد", en: "Still deciding" },
};

/* ---------------------------------------------------------------------------
   EMAIL: A RULE, NOT A FLAG
   --------------------------------------------------------------------------- */

/** §10: email is "Required for instant booking path; optional for manual
 *  review". That is a property of the COMPUTED ROUTE, not of the field, so it
 *  cannot be a static `required: true` — which would reject a perfectly good
 *  manual-review application for a field nobody needed — and it cannot be a
 *  static `required: false` either, because a confirmed appointment with no
 *  address to send the confirmation to is a booking we cannot honour.
 *
 *  So: the field declares `required: false`, and both the client and the
 *  server ask this function with the route `qualify()` returned. Qualified is
 *  the only route that loads a calendar (§12: "Load the calendar only after
 *  the server confirms a saved qualified lead"), so it is the only route that
 *  needs the address.
 *
 *  Consequence the form must implement, and the reason this is a function and
 *  not a comment: when the preview route is `qualified` and the address is
 *  empty, the error to show is `email_required_for_booking` — "we need it to
 *  send the confirmation" — and the lead must still be SAVABLE down the
 *  manual-review path rather than becoming unsubmittable. */
export function emailRequired(route: LandingRoute): boolean {
  return route === "qualified";
}

/* ---------------------------------------------------------------------------
   THE FIELDS
   --------------------------------------------------------------------------- */

/** In order, step 1 then step 2. The order IS the screen order.
 *
 *  Step 1 asks about the work and the money; step 2 asks who he is. That
 *  split is not cosmetic: a visitor who turns out not to fit has told us
 *  nothing personal yet, and a visitor who reaches step 2 has already seen a
 *  price and the term that qualifies it. */
export const LANDING_FORM_FIELDS: FieldDef[] = [
  /* ---------------- step 1 ---------------- */

  /** Bound to the CLIENT-SIDE market context (`useMarket()`), which is also
   *  what selects the price sentence the hero and the packages rendered. One
   *  source, so what he was shown and what he submits cannot disagree — and
   *  the acknowledgement he gives in `price_seen` is about a number that was
   *  genuinely on his screen.
   *
   *  §10: "don't infer solely from IP". The context is never seeded from an
   *  IP, a header or a geo service; it defaults to "egypt", may be seeded from
   *  `?market=` on the client only, and THIS CONTROL is how the visitor
   *  corrects it.
   *
   *  `other` is offered because it is true for some visitors and because
   *  routing step 3 has a real answer for it (manual scope and currency
   *  review): no offer declares an `other` market, so there is no approved
   *  price list to show him and a human picks it up. */
  {
    id: "market",
    step: 1,
    kind: "radio",
    label: { ar: "مكان الشركة الرئيسي", en: "Company location" },
    help: {
      ar: "النطاق والسعر يختلفوا حسب السوق، فاختار مكان الشركة الرئيسي.",
      en: "Scope and price differ by market, so choose where the company is based.",
    },
    required: true,
    options: [
      { value: "egypt", label: { ar: "مصر", en: "Egypt" } },
      { value: "gulf", label: { ar: "الخليج", en: "Gulf" } },
      { value: "other", label: { ar: "بلد تانية", en: "Another country" } },
    ],
  },

  /** Routing step 1 reads this and it outranks everything else: a request we
   *  do not sell is not a budget conversation. Options are per offer, from
   *  `needDetailOptions(offer)`, and the optional short detail §10 also asks
   *  for is `NEED_NOTE_QUESTION` at the bottom of this file. */
  {
    id: "need_detail",
    step: 1,
    kind: "select",
    label: { ar: "أهم احتياج عندكم دلوقتي؟", en: "What production support do you need?" },
    required: true,
  },

  /** NO HARDCODED OPTIONS, deliberately. The bands differ per offer AND per
   *  market (six ladders in §10's table), and `offers.ts` is the single source
   *  of money (acceptance check 16.4). The component builds the options from
   *  `marketConfig(offer, market).bands` at render time — formatting each
   *  band's `min`/`max` in that market's currency — and appends
   *  `UNKNOWN_BAND_OPTION`. `findBand()` resolves whatever comes back against
   *  the same table, so a stale or hand-edited band id is treated as unknown
   *  rather than trusted.
   *
   *  Render `budgetFieldLabel(basis)`, never the static label below. */
  {
    id: "budget_band",
    step: 1,
    kind: "select",
    label: { ar: "الميزانية المتوقعة", en: "Expected budget" },
    required: true,
  },

  {
    id: "timing",
    step: 1,
    kind: "radio",
    label: { ar: "ناويين تبدأوا إمتى؟", en: "When would you start?" },
    required: true,
    /* `later` and `exploring` are kept apart although routing treats them
       identically: they are different answers and the sales team reads them
       differently. Both route to `later(timing)`, which is checked BEFORE
       budget so a visitor whose start date is months out is never told his
       budget is too low (acceptance check 16.6). */
    options: [
      { value: "within_30_days", label: { ar: "خلال 30 يوم", en: "Within 30 days" } },
      { value: "31_90_days", label: { ar: "من 31 لـ 90 يوم", en: "31-90 days" } },
      { value: "later", label: { ar: "بعد كده", en: "Later" } },
      { value: "exploring", label: { ar: "لسه بستكشف", en: "Just exploring" } },
    ],
  },

  /** Asked about AUTHORITY, not about a job title. Acceptance check 16.5: "an
   *  authorized representative is not rejected solely for job title" — which
   *  is why `representative` is a first-class answer here and becomes
   *  decision-ready as soon as `decision_path` says how approval happens. */
  {
    id: "decision_role",
    step: 1,
    kind: "radio",
    label: { ar: "دورك في اختيار جهة التنفيذ؟", en: "Your role in selecting a production partner" },
    required: true,
    options: [
      { value: "owner", label: { ar: "بأخد القرار", en: "I make the decision" } },
      { value: "joint", label: { ar: "قرار مشترك", en: "Joint decision" } },
      {
        value: "representative",
        label: { ar: "ممثل مفوّض عن الشركة", en: "Authorized representative" },
      },
      { value: "researching", label: { ar: "بجمع معلومات", en: "Researching options" } },
    ],
  },

  /** CONDITIONAL — shown only to a `representative` (§10). An owner or a joint
   *  decision-maker is never asked, so the column is NULL on his record and
   *  `decisionReady()` must not look for an answer. Someone `researching` is
   *  not asked either: no answer here would make him decision-ready, and
   *  asking would imply otherwise.
   *
   *  Both answers count as a path. A known internal process IS an answer; what
   *  sends a representative to review is silence about the path, not the shape
   *  of it. */
  {
    id: "decision_path",
    step: 1,
    kind: "radio",
    label: { ar: "مين هيشارك في اعتماد النطاق؟", en: "Who approves the scope?" },
    required: true,
    options: [
      {
        value: "decision_maker_can_join",
        label: {
          ar: "صاحب القرار يقدر يحضر المكالمة",
          en: "The decision-maker can join the call",
        },
      },
      {
        value: "internal_process_to_confirm",
        label: {
          ar: "فيه إجراء داخلي للاعتماد",
          en: "There is an internal approval process to confirm",
        },
      },
    ],
    conditional: { on: "decision_role", equals: ["representative"] },
  },

  /** AN ACKNOWLEDGEMENT OF VISIBILITY, NOT OF AFFORDABILITY (§10). The
   *  wording says "I have reviewed", never "I can afford" or "I accept": the
   *  only thing this box can honestly record is that the page put a starting
   *  price and its term in front of him before he answered. Without it,
   *  `interest` is an opinion about nothing — which is exactly why
   *  `LandingLead.priceSeen` is stored beside it.
   *
   *  Required, because an application made without seeing a price is not an
   *  application anybody can act on. The help line keeps it honest: the
   *  budget question, two fields up, is where affordability is actually
   *  asked. */
  /** AND WHAT IT ASKS WHEN THERE IS NO PRICE TO HAVE SEEN.
   *
   *  `price_seen` is required by the server schema and cannot be made
   *  optional from here, so when the price gate is closed the question has to
   *  change rather than disappear: a required checkbox reading "I have
   *  reviewed the starting price and initial term" on a page that publishes no
   *  price asks the visitor to certify something that never happened, and he
   *  cannot submit without lying. The withheld wording states the true fact
   *  instead — the page quotes nothing, the cost is set in the written offer —
   *  and it is still an acknowledgement of what he saw, which is what the
   *  stored `LandingLead.priceSeen` column means. AUTHORED, REPORTED: the
   *  brief supplies no wording for a state it never imagined. */
  {
    id: "price_seen",
    step: 1,
    kind: "checkbox",
    get label() {
      return priceGated(
        {
          ar: "اطلعت على سعر البداية ومدة التعاقد",
          en: "I have reviewed the starting price and initial term",
        },
        {
          ar: "اطلعت على إن الصفحة دي ما بتنشرش سعر بداية دلوقتي",
          en: "I have seen that this page publishes no starting price right now",
        },
      );
    },
    get help() {
      return priceGated(
        {
          ar: "ده إقرار إنك شوفت السعر ومدة التعاقد، مش موافقة على الدفع ولا التزام بالتعاقد.",
          en: "This confirms you have seen the starting price and the term. It is not a commitment to buy.",
        },
        {
          ar: "ما بنسألكش تقر بسعر ما شوفتوش. النطاق والتكلفة ومدة التعاقد بيتحددوا في العرض المكتوب.",
          en: "We are not asking you to confirm a price you were never shown. Scope, cost and term are set in the written offer.",
        },
      );
    },
    required: true,
  },

  /* ---------------- step 2 ---------------- */

  {
    id: "name",
    step: 2,
    kind: "text",
    label: { ar: "الاسم", en: "Name" },
    required: true,
  },

  {
    id: "company",
    step: 2,
    kind: "text",
    label: { ar: "اسم الشركة أو المشروع", en: "Company" },
    required: true,
  },

  /** OPTIONAL, and it accepts a social handle as well as a URL. Acceptance
   *  check 16.5: "A new brand with no website can submit" — and §8's own FAQ
   *  promises it in so many words ("مش مشكلة. اكتب اسم المشروع والمرحلة اللي
   *  وصلت لها؛ الرابط اختياري."). A launching brand is a core buyer of the
   *  branding offer; a required website field would turn the best-fit visitor
   *  away at the last step.
   *
   *  `kind: "url"` describes the DESTINATION, not a browser input type: the
   *  input must not be `<input type="url">`, because that rejects "@handle".
   *  Validation accepts either and normalizes on the server. */
  {
    id: "company_link",
    step: 2,
    kind: "url",
    label: { ar: "الموقع أو رابط الصفحة، لو موجود", en: "Website or profile, if available" },
    help: {
      ar: "لينك الموقع أو حساب السوشيال، أو حتى اليوزرنيم. لو لسه مفيش، سيبها فاضية.",
      en: "A website, a social profile, or just the handle. Leave it empty if there is nothing yet.",
    },
    required: false,
  },

  /** ONE PHONE ENTRY. §10 is explicit: "Do not require a second phone entry …
   *  OTP only if demonstrated invalid-number abuse warrants it." No
   *  confirm-phone field, no verification code, no second channel to re-type.
   *  The number is normalized and SHOWN BACK formatted for review with an edit
   *  path, which catches a typo without charging every honest visitor a second
   *  round trip.
   *
   *  Required because it is the channel the sales team actually works in
   *  (hence `LandingLead.whatsapp` is NOT NULL while `email` is nullable). */
  {
    id: "whatsapp",
    step: 2,
    kind: "tel",
    label: { ar: "رقم التواصل على واتساب", en: "WhatsApp number" },
    help: {
      ar: "بكود الدولة. هنعرضه عليك بعد التنسيق تتأكد منه قبل الإرسال.",
      en: "With country code. We will show it back formatted so you can check it before sending.",
    },
    required: true,
  },

  /** `required: false` HERE AND ENFORCED BY `emailRequired(route)`. See that
   *  function: the address is required for the instant booking path, because
   *  that is where the confirmation is sent, and optional for manual review,
   *  where a human is going to reply on WhatsApp anyway. A static flag could
   *  only be wrong in one of the two directions. */
  {
    id: "email",
    step: 2,
    kind: "email",
    label: {
      ar: "الإيميل اللي يوصلك عليه تأكيد الميعاد",
      en: "Email for your booking confirmation",
    },
    help: {
      ar: "مطلوب لو هتحجز ميعاد مكالمة، لأن التأكيد بيوصل عليه.",
      en: "Needed if you book a call, because the confirmation is sent there.",
    },
    required: false,
  },

  /** REQUEST-SPECIFIC CONSENT, and a different permission from the one below.
   *  This one is "answer this application" — the reason he filled the form in
   *  — and §13 is explicit that it grants nothing further: "Request-contact
   *  permission does not automatically grant unrelated marketing tracking
   *  permission."
   *
   *  It renders with the privacy link, which is why `PRIVACY_VERSION` at the
   *  bottom of this file is a production blocker rather than a cosmetic gap:
   *  a consent checkbox pointing at a page that does not exist is not
   *  consent. */
  {
    id: "request_contact",
    step: 2,
    kind: "checkbox",
    label: { ar: "أوافق على التواصل بخصوص الطلب", en: "Contact me about this request" },
    required: true,
  },

  /** OPTIONAL, UNCHECKED, AND NEVER A CONDITION OF ANYTHING. §10: "Optional,
   *  unchecked; never necessary to submit or book", and acceptance check 16.6
   *  tests exactly that — "Marketing opt-out does not block a request or
   *  booking".
   *
   *  `FieldDef` carries no default value by design, so the unchecked default
   *  is stated here and backed by the column default
   *  (`LandingLead.marketingOptIn @default(false)`): an unticked box is a no,
   *  in the form and in the database. It is also the flag the `later` outcome
   *  checks before offering to send updates — §10: "Add updates only if
   *  marketing opt-in is true". */
  {
    id: "marketing_opt_in",
    step: 2,
    kind: "checkbox",
    label: {
      ar: "أحب يوصلني شغل وتحديثات من ByteForce من وقت للتاني",
      en: "Send me occasional ByteForce work and updates (optional)",
    },
    required: false,
  },
];

/* ---------------------------------------------------------------------------
   TWO QUESTIONS THE BRIEF REQUIRES AND THE ID UNION DOES NOT CARRY
   --------------------------------------------------------------------------- */

/** §10 asks for "service-specific choices PLUS OPTIONAL SHORT DETAIL" beside
 *  the need, and `LandingLead.needNote` is the column that stores it. There is
 *  no `need_note` id in `LandingFieldId`, so it is declared here as a
 *  standalone question rather than added to a union nine modules are being
 *  written against. REPORTED as a contract gap.
 *
 *  Short and optional on purpose. §10: "Do not collect detailed project
 *  documents or sensitive client material in this initial form" — one line
 *  about the need, no brief upload, no client files. */
export const NEED_NOTE_QUESTION: {
  id: "need_note";
  step: 1;
  kind: "textarea";
  label: { ar: string; en: string };
  help: { ar: string; en: string };
  required: false;
  maxLength: number;
} = {
  id: "need_note",
  step: 1,
  kind: "textarea",
  label: { ar: "تحب تضيف تفصيلة قصيرة؟", en: "Anything short to add?" },
  help: {
    ar: "سطر أو اتنين عن الاحتياج يكفوا. ما تبعتش ملفات ولا بيانات عملاء.",
    en: "A line or two about the need is enough. Please do not send files or client data.",
  },
  required: false,
  maxLength: 600,
};

/** THE PILOT FEE IS A SEPARATE QUESTION FROM THE MONTHLY BUDGET. §10: "If
 *  Pilot is selected, ask separately whether the one-off Pilot price is
 *  affordable and whether monthly production is a realistic next step. Do not
 *  conflate a monthly budget answer with acceptance of a one-off Pilot fee."
 *  Acceptance check 16.6 tests it, routing step 7 reads it
 *  (`pilot_fee_affordable`), and `LandingLead.pilotFeeAffordable` is NULLABLE
 *  because unasked and "no" are different answers.
 *
 *  Content offer only, conditional on the Pilot interest, and — like the need
 *  note — declared outside `LandingFieldId` because that union has no id for
 *  it. REPORTED as a contract gap.
 *
 *  It stays UNANSWERED unless the Pilot path is actually taken: a null is not
 *  a no, and routing treats only an explicit `true` as a yes. */
export const PILOT_FEE_QUESTION: {
  id: "pilot_fee_affordable";
  step: 1;
  kind: "radio";
  /** WHICH PAGE ASKS IT — and `null` for "no page asks it".
   *
   *  The form's only guard is `offer === PILOT_FEE_QUESTION.offer`, so this
   *  one field is also the question's OFF switch, and it is off whenever the
   *  Pilot may not be mentioned. Without it the question stayed reachable in
   *  staging through the trial block's own CTA (which sets `interest=pilot`),
   *  and reachable in production for anyone who arrived with that interest
   *  already set — asking a visitor to accept a one-off fee whose amount the
   *  page had deliberately withheld. `null` matches no `LandingOffer`, so the
   *  component's existing condition answers false everywhere, with no change
   *  to the component. */
  offer: "content" | null;
  label: { ar: string; en: string };
  help: { ar: string; en: string };
  required: false;
  options: FieldOption[];
} = {
  id: "pilot_fee_affordable",
  step: 1,
  kind: "radio",
  get offer() {
    return pilotMentionable() ? ("content" as const) : null;
  },
  label: {
    ar: "سعر الـPilot لمرة واحدة مناسب لكم؟",
    en: "Is the one-off Pilot fee workable for you?",
  },
  help: {
    ar: "سؤال منفصل عن الميزانية الشهرية، عشان نعرف لو البداية بالتجربة مناسبة.",
    en: "A separate question from the monthly budget, so we know whether starting with the Pilot fits.",
  },
  required: false,
  options: [
    { value: "yes", label: { ar: "أيوه", en: "Yes" } },
    { value: "no", label: { ar: "لأ", en: "No" } },
  ],
};

/* ---------------------------------------------------------------------------
   LENGTH LIMITS
   --------------------------------------------------------------------------- */

/** Authored (reported): §10 sets no lengths for these fields, and a
 *  `too_long` message with no number behind it is not a rule. They are
 *  generous enough not to truncate a real Arabic company name and tight enough
 *  that the column is not a paste target. The server's Zod schema is the
 *  enforcer; if its author picks different numbers, these move to match — one
 *  set of limits, not two. */
export const LANDING_FIELD_MAX_LENGTHS: Partial<Record<LandingFieldId, number>> = {
  name: 80,
  company: 120,
  company_link: 300,
  whatsapp: 32,
  email: 254,
};

/* ---------------------------------------------------------------------------
   ERRORS
   --------------------------------------------------------------------------- */

/** One key per validation rule this form can break. Bilingual, because the
 *  page's language is fixed by its route and an Arabic page must fail in
 *  Arabic.
 *
 *  §10: "Validate required fields; errors remain editable and do not submit."
 *  So every message below is about a field the visitor can still fix, in the
 *  second person, naming what to do. None of them is an outcome: a failed SAVE
 *  is `outcomes.storageFailed` in the page content (his answers stay on the
 *  page), and a route is not an error at all. */
export type LandingFormErrorKey =
  | "required"
  | "too_long"
  | "market_required"
  | "need_detail_required"
  | "need_detail_unsupported"
  | "budget_band_required"
  | "budget_band_invalid"
  | "timing_required"
  | "decision_role_required"
  | "decision_path_required"
  | "price_seen_required"
  | "name_required"
  | "company_required"
  | "company_link_invalid"
  | "whatsapp_required"
  | "whatsapp_invalid"
  | "email_invalid"
  | "email_required_for_booking"
  | "request_contact_required";

export const LANDING_FORM_ERRORS: Record<LandingFormErrorKey, { ar: string; en: string }> = {
  /** THE GENERIC FAILURE SENTENCE — AND IT IS NO LONGER "THIS FIELD IS
   *  REQUIRED", because the three places that actually read it are not about a
   *  missing answer at all.
   *
   *  REWORDED, AND REPORTED AS AUTHORED. Nothing in the client renders this
   *  key: every field the form validates has its own named message below, and
   *  `message(errors.x)` in `QualificationForm.tsx` only ever reads those. The
   *  three real readers are all in `src/lib/landing/lead-schema.ts`:
   *
   *    1. THE HONEYPOT (`superRefine`, the `path: ["honeypot"]` issue). The
   *       honeypot is a field that must stay EMPTY, and answering a filled one
   *       with "This field is required." told the visitor the exact opposite of
   *       the rule he had broken — the inversion the conversion audit measured.
   *    2. A ZodError with no issues at all (defensive fallback).
   *    3. An issue carrying no message of its own (defensive fallback).
   *
   *  One sentence has to be honest in all three, so it says what is true in all
   *  three: something in the request was not accepted, and the answers are
   *  still here to check. The honeypot ALSO gets its own, specific, visitor-
   *  facing explanation — see `LANDING_SUBMIT_FAILURES.honeypot` at the bottom
   *  of this file, which is what the form actually puts on the screen for it.
   *
   *  REPORTED FOR THE OWNER: `lead-schema.ts` should name a honeypot-specific
   *  key here instead of reusing a generic one. That file is not owned by this
   *  change, so the wording is fixed at the only end this change owns, and the
   *  fix holds for every caller either way. */
  required: {
    ar: "فيه حقل في الطلب ما اتقبلش. راجع إجاباتك وجرّب تاني.",
    en: "A field in this request was not accepted. Please check your answers and try again.",
  },
  too_long: {
    ar: "النص أطول من المسموح. اختصره شوية.",
    en: "This is longer than allowed. Please shorten it.",
  },
  market_required: {
    ar: "اختار مكان الشركة الرئيسي، لأن النطاق والسعر بيختلفوا حسب السوق.",
    en: "Choose where the company is based — scope and price differ by market.",
  },
  need_detail_required: {
    ar: "اختار أهم احتياج عندكم دلوقتي.",
    en: "Choose the production support you need.",
  },
  need_detail_unsupported: {
    ar: "الاحتياج ده مش من ضمن المعروض في الصفحة دي. اختار من الخيارات الموجودة.",
    en: "That need is not part of what this page offers. Please choose from the listed options.",
  },
  budget_band_required: {
    ar: "اختار الميزانية المتوقعة، ولو لسه بتحددوا اختار «لسه بنحدد».",
    en: "Choose an expected budget. If you are still deciding, choose “Still deciding”.",
  },
  budget_band_invalid: {
    ar: "الخيار ده مش من ضمن الميزانيات المتاحة للسوق ده. اختار من القائمة تاني.",
    en: "That option is not one of the budgets available for this market. Please pick again.",
  },
  timing_required: {
    ar: "اختار التوقيت اللي ناويين تبدأوا فيه.",
    en: "Choose when you would start.",
  },
  decision_role_required: {
    ar: "اختار دورك في اختيار جهة التنفيذ.",
    en: "Choose your role in selecting a production partner.",
  },
  decision_path_required: {
    ar: "وضّح مين هيشارك في اعتماد النطاق.",
    en: "Tell us who approves the scope.",
  },
  price_seen_required: {
    ar: "أكّد إنك اطلعت على سعر البداية ومدة التعاقد قبل الإرسال.",
    en: "Please confirm you have reviewed the starting price and initial term.",
  },
  name_required: {
    ar: "اكتب الاسم.",
    en: "Please enter your name.",
  },
  company_required: {
    ar: "اكتب اسم الشركة أو المشروع، ولو لسه مشروع جديد اكتب اسمه المبدئي.",
    en: "Enter the company or project name. A working name is fine if it is new.",
  },
  company_link_invalid: {
    ar: "اكتب لينك صحيح أو يوزرنيم الصفحة، أو سيب الحقل فاضي.",
    en: "Enter a valid link or a profile handle, or leave it empty.",
  },
  whatsapp_required: {
    ar: "اكتب رقم واتساب بكود الدولة.",
    en: "Enter a WhatsApp number with its country code.",
  },
  whatsapp_invalid: {
    ar: "الرقم ده مش مفهوم. اكتبه بكود الدولة، زي ‎+20…‎",
    en: "We could not read that number. Please include the country code, like +20…",
  },
  email_invalid: {
    ar: "الإيميل ده شكله مش صح. راجعه تاني.",
    en: "That email address does not look right. Please check it.",
  },
  email_required_for_booking: {
    ar: "محتاجين الإيميل عشان تأكيد الميعاد يوصلك. لو مش حابب تكتبه، ابعت الطلب وفريقنا هيرجعلك على واتساب.",
    en: "We need an email to send your booking confirmation. If you would rather not, send the request and our team will follow up on WhatsApp.",
  },
  request_contact_required: {
    ar: "محتاجين موافقتك على التواصل بخصوص الطلب عشان نرد عليك.",
    en: "We need your permission to contact you about this request before we can reply.",
  },
};

/* ---------------------------------------------------------------------------
   VERSION STAMPS
   --------------------------------------------------------------------------- */

/** Stamped on every lead (§4, §11's data model) so a reviewer can reconstruct
 *  WHICH form produced an answer. "v2" is the two-step form of §10 and must
 *  equal `offerConfig().formVersion`, which is what the submit route actually
 *  writes to `LandingLead.formVersion`; the test round asserts they agree.
 *  Bump it when a field is added, removed or reworded — never silently. */
export const LANDING_FORM_VERSION = "v2";

/** DELIBERATELY NOT A VERSION NUMBER.
 *
 *  §4 requires a real controller, real contact details and the actual list of
 *  service providers, and §15 lists "placeholder privacy information" among
 *  the PRODUCTION BLOCKERS. None of that has been supplied: there is no
 *  privacy page in this repository, `LANDING_APPROVALS.privacyPage` is false,
 *  and `brand.ts` carries the privacy footer link with `href: null`.
 *
 *  So the consent record says exactly that. `LandingLead.privacyVersion` is
 *  the record of WHICH TEXT a person agreed to, and writing "v1" over an
 *  absent policy would forge a consent record that nobody could later
 *  reconstruct. An approved privacy version is a LAUNCH INPUT (§4's required
 *  configuration table, owners: Ibrahim + web, §17) and a production blocker:
 *  no placeholder privacy page may ship, and this string is what a deploy
 *  check should refuse to see in production. */
export const PRIVACY_VERSION = "unapproved-draft";

/* =========================================================================
   THE SUBMIT-FAILURE CONTRACT — WHICH REJECTIONS A PERSON CAN ACT ON

   WHY THIS LIVES HERE AND NOT IN THE COMPONENT. Three reasons, in order of
   weight:

     1. IT IS WORDING. The header of `LANDING_FORM_ERRORS` already says this
        file is "the one place the wording of a failure lives", and four of the
        five failures below put a sentence on the screen. A second dictionary
        inside a component is how two of them end up disagreeing.
     2. IT IS A RULE, NOT A RENDER. "Can sending the same answers again
        possibly work?" is a property of the SERVER'S ANSWER, not of the DOM. A
        `fetch` wrapper, a server-side reconciliation job and a test can all
        ask the same question of the same function.
     3. IT IS THE ONLY WAY IT CAN BE TESTED AT ALL. `vitest.config.ts` runs
        every `.test.ts` under `src` in the **node** environment: there is no
        jsdom and no React test renderer here. Logic that lives inside a
        component's closure is therefore untestable here, and the audit's
        measurements — a terminal rejection offering a retry, a stale answer
        overwriting a newer one — are exactly the kind of thing that must be
        tested rather than eyeballed. So the decisions are pure functions and
        `QualificationForm.tsx` is left with nothing to decide.

   WHAT THE AUDIT MEASURED, AND WHAT EACH ANSWER IS NOW:

     | server answer                        | kind      | what is offered       |
     | ------------------------------------ | --------- | --------------------- |
     | no answer at all (offline, abort)    | storage   | retry (approved copy) |
     | 5xx / a 2xx that is not a save       | storage   | retry (approved copy) |
     | 429 rate_limited + Retry-After       | throttled | the real wait, then a retry |
     | 400 invalid_field, field=honeypot    | honeypot  | empty that field, send again |
     | 400 invalid_field, a field he can see| field     | fix the field, send again |
     | 409 replay_conflict                  | terminal  | NOTHING to press      |
     | 413 payload_too_large                | terminal  | NOTHING to press      |
     | 400 unknown_field / polluting_key    | terminal  | NOTHING to press      |

   THE RULE THE TABLE ENCODES: a retry is offered when, and only when, sending
   the same answers again can actually succeed. Three of the eight rows cannot,
   and a button that invites them is a lie with a hand on the visitor's wrist.
   ========================================================================= */

/** The form controls a server rejection can honestly point at. The two
 *  questions outside `LandingFieldId` (see above) are included, because the
 *  server validates both. */
export type LandingFailureFieldKey = LandingFieldId | "need_note" | "pilot_fee_affordable";

/** THE WIRE PATH → THE CONTROL ON THE SCREEN.
 *
 *  The server names the field it rejected with the path from ITS OWN schema
 *  (`contact.whatsapp`), never with the sender's string, so this table is a
 *  closed set and an unknown path is a real answer: "no control on this screen
 *  corresponds to that". That answer matters — a rejection of
 *  `offer_version`, `privacy_version`, `submission_key` or `price_context` is
 *  not something a visitor can fix by typing, so it must not be dressed up as
 *  a field error with a cursor in it. It is terminal, and it says so. */
const FAILURE_FIELD_PATHS: Readonly<Record<string, LandingFailureFieldKey>> = {
  market: "market",
  need_detail: "need_detail",
  need_note: "need_note",
  budget_band: "budget_band",
  timing: "timing",
  decision_role: "decision_role",
  decision_path: "decision_path",
  price_seen: "price_seen",
  pilot_fee_affordable: "pilot_fee_affordable",
  request_contact: "request_contact",
  marketing_opt_in: "marketing_opt_in",
  "contact.name": "name",
  "contact.company": "company",
  "contact.company_link": "company_link",
  "contact.whatsapp": "whatsapp",
  "contact.email": "email",
};

export function landingFailureField(path: string | null | undefined): LandingFailureFieldKey | null {
  if (path === null || path === undefined) return null;
  return FAILURE_FIELD_PATHS[path] ?? null;
}

export type LeadFailureKind = "storage" | "field" | "honeypot" | "throttled" | "terminal";

/** Everything the browser learned from one failed submission, and nothing it
 *  guessed. `status: null` means no answer arrived at all. */
export interface LeadFailureSignal {
  status: number | null;
  /** The stable `code` from the rejection body, when there was one. */
  code?: string | null;
  /** The dotted `field` path from the rejection body, when there was one. */
  field?: string | null;
  /** The `error` sentence from the rejection body, when there was one. */
  message?: string | null;
  /** `Retry-After` (or the body's `retry_after`), in seconds. */
  retryAfterSeconds?: number | null;
  /** True when the answer was a 2xx whose body did not say a lead was stored. */
  unreadable?: boolean;
}

export interface LeadFailure {
  kind: LeadFailureKind;
  /** Can THESE answers, sent again, be saved? `false` is the whole point of
   *  this module: it is what withholds the retry button. */
  retryable: boolean;
  /** Seconds the visitor must wait first. Only ever set for `throttled`. */
  retryAfterSeconds: number | null;
  /** The server's own path, kept for the report and the log. */
  field: string | null;
  /** The control to point at and focus, when the screen has one. */
  fieldKey: LandingFailureFieldKey | null;
  /** The server's sentence — ONLY when it is approved-or-authored copy in the
   *  page's own language. See `usableServerSentence`. */
  serverMessage: string | null;
}

/** The rejection codes whose sentence is written in the VISITOR'S language.
 *
 *  `src/lib/landing/lead-schema.ts` localises every message it produces
 *  (`formError`/`authoredError`, both keyed by the locale the offer implies).
 *  Two sentences in `src/app/api/landing/lead/route.ts` are NOT localised —
 *  `rate_limited` ("Too many requests. Please try again shortly.") and
 *  `malformed_body` ("Invalid request body") are English literals — so showing
 *  the server's words for those two would put an English sentence on an Arabic
 *  page. They are deliberately absent from this set, and both have authored
 *  bilingual copy below instead. */
const LOCALISED_REJECTION_CODES: ReadonlySet<string> = new Set([
  "invalid_field",
  "control_character",
  "unknown_field",
  "polluting_key",
  "invalid_body",
  "payload_too_large",
  "replay_conflict",
]);

const ARABIC_LETTER = /[؀-ۿ]/;

/** The server's sentence, or null when it must not be shown.
 *
 *  TWO GUARDS, BOTH NEEDED. The code allowlist above is the contract; the
 *  script test is the belt — a proxy, a platform error page or a future
 *  un-localised branch can answer with the right code and the wrong language,
 *  and an Arabic page must not suddenly speak English (or the reverse) because
 *  something upstream changed. Neither guard inspects anything the SENDER
 *  wrote: the route's `reject()` never echoes submitted input. */
function usableServerSentence(
  signal: LeadFailureSignal,
  locale: "ar" | "en",
): string | null {
  const message = signal.message;
  if (typeof message !== "string") return null;
  const text = message.trim();
  if (text.length === 0 || text.length > 400) return null;
  if (signal.code === null || signal.code === undefined) return null;
  if (!LOCALISED_REJECTION_CODES.has(signal.code)) return null;
  const arabic = ARABIC_LETTER.test(text);
  return (locale === "ar") === arabic ? text : null;
}

/**
 * Which of the five failures this answer is. Ordered, like the routing table,
 * and total: every input returns, including a status nobody planned for.
 *
 * THE DEFAULT IS `storage`, deliberately. An answer we cannot classify is
 * treated as "it may not have been saved, and trying again may work", which
 * shows the brief's approved storageFailed copy and a retry. That is the safe
 * direction to be wrong in: the opposite default would withhold the retry from
 * somebody whose application really did fail to save.
 */
export function classifyLeadFailure(
  signal: LeadFailureSignal,
  locale: "ar" | "en",
): LeadFailure {
  const serverMessage = usableServerSentence(signal, locale);
  const fieldPath = signal.field ?? null;
  const base = {
    retryAfterSeconds: null as number | null,
    field: fieldPath,
    fieldKey: null as LandingFailureFieldKey | null,
    serverMessage,
  };

  /* NO ANSWER AT ALL. Offline, DNS, a dropped mobile connection, an aborted
     request. The application may or may not have committed; §11.7's answer is
     the same either way, and the submission key makes the retry idempotent. */
  if (signal.status === null) {
    return { ...base, kind: "storage", retryable: true, serverMessage: null };
  }

  /* A 2xx WE CANNOT READ AS A SAVE is a storage failure, not a success
     (`isSavedResponse`, §11.7). */
  if (signal.status >= 200 && signal.status < 300) {
    return { ...base, kind: "storage", retryable: true, serverMessage: null };
  }

  /* THE SERVER COULD NOT STORE IT. 503 from the route's own catch, 500, 502,
     504 from anything in front of it. Retrying is exactly right. */
  if (signal.status >= 500) {
    return { ...base, kind: "storage", retryable: true, serverMessage: null };
  }

  /* METERED. Retryable, but NOT NOW — and "not now" is the whole finding: the
     old screen invited an immediate retry into a 600-second window. */
  if (signal.status === 429 || signal.code === "rate_limited") {
    const seconds =
      typeof signal.retryAfterSeconds === "number" &&
      Number.isFinite(signal.retryAfterSeconds) &&
      signal.retryAfterSeconds > 0
        ? Math.ceil(signal.retryAfterSeconds)
        : null;
    return {
      ...base,
      kind: "throttled",
      retryable: true,
      retryAfterSeconds: seconds,
      /* The route's 429 sentence is an English literal; the authored
         bilingual copy below replaces it and carries the real wait. */
      serverMessage: null,
    };
  }

  if (signal.status === 400 || signal.status === 422) {
    const code = signal.code ?? null;
    if (code === "invalid_field" || code === "control_character") {
      /* THE HONEYPOT. A field that must stay empty came back filled. The
         visitor can be got out of this in one press, so it is the one
         rejection with its own action rather than a plain retry. */
      if (fieldPath === "honeypot") {
        return { ...base, kind: "honeypot", retryable: true, serverMessage: null };
      }
      const fieldKey = landingFailureField(fieldPath);
      if (fieldKey !== null) {
        return { ...base, kind: "field", retryable: true, fieldKey };
      }
      /* A field this screen does not render — a version stamp, the submission
         key, the frozen price context. Nothing he can type will change it. */
      return { ...base, kind: "terminal", retryable: false };
    }
    /* unknown_field, polluting_key, invalid_body, malformed_body, and any code
       this build has not seen: the same body will be refused the same way. */
    return { ...base, kind: "terminal", retryable: false };
  }

  /* 409 replay_conflict, 413 payload_too_large, and the rest of the 4xx range
     (401, 403, 404, 405 — a misrouted or missing endpoint). None of them can
     change their mind about the same request. */
  if (signal.status >= 400 && signal.status < 500) {
    return { ...base, kind: "terminal", retryable: false };
  }

  return { ...base, kind: "storage", retryable: true, serverMessage: null };
}

/* ---------------------------------------------------------------------------
   THE FOUR AUTHORED FAILURE SCREENS

   AUTHORED, REPORTED, BOTH LANGUAGES. §10 supplies outcome copy for the four
   ROUTES and for three failure states, and `storageFailed` — "الطلب ما اتحفظش
   لسه. جرّب الإرسال تاني، وبياناتك لسه موجودة قدامك." — is the one the brief
   wrote for a genuine save failure. It is kept for exactly that and for
   nothing else: it is the only one of these five that is approved copy, and
   using it for a 429 or a 409 is how the audit's "identical screen" happened.

   The four below are new copy in the register the approved outcomes use:
   second person, what happened first, what to do next, and never a promise
   about a channel that does not exist.
   --------------------------------------------------------------------------- */

export const LANDING_SUBMIT_FAILURES = {
  /** The server rejected one answer the visitor can see and change. */
  field: {
    heading: {
      ar: "فيه إجابة محتاجة تعديل",
      en: "One answer needs a change",
    },
    body: {
      ar: "الطلب ما اتبعتش. فيه إجابة واحدة السيرفر ما قبلهاش، والسبب مكتوب جنبها تحت. عدّلها وابعت تاني — باقي إجاباتك زي ما هي.",
      en: "The request was not sent. One answer was not accepted, and the reason is shown with it below. Change that answer and send again — the rest are untouched.",
    },
  },
  /** The honeypot came back filled. */
  honeypot: {
    heading: {
      ar: "فيه حقل مخفي اتعبّى",
      en: "A hidden field was filled in",
    },
    /* THE INVERSION THE AUDIT FOUND IS GONE FROM THIS SENTENCE: it says the
       field must stay EMPTY, which is the actual rule, and it does not ask the
       visitor to find a field he is not supposed to be able to see. */
    body: {
      ar: "فيه حقل مخفي في الفورم المفروض يفضل فاضي، وهو مش فاضي. ده بيحصل لو الصفحة ظهرت من غير التنسيق بتاعها. اضغط الزر اللي تحت: هنفضّيه ونبعت طلبك تاني بنفس إجاباتك.",
      en: "A hidden field in this form is meant to stay empty, and it is not. That happens when the page loads without its styling. Press the button below: we will empty it and send your request again with the same answers.",
    },
    action: {
      ar: "فضّي الحقل وابعت تاني",
      en: "Empty that field and send again",
    },
  },
  /** Too many attempts from this connection, or on this reference. */
  throttled: {
    heading: {
      ar: "محاولات كتير في وقت قصير",
      en: "Too many attempts in a short time",
    },
    /* "[wait]" is replaced by `waitLabel()`. It is the one token in this
       object, and `submitFailureCopy()` is the only thing that fills it. */
    body: {
      ar: "الطلب ما اتبعتش. استنى [wait] وابعت تاني. إجاباتك كلها لسه قدامك، فمش محتاج تكتبها من الأول.",
      en: "The request was not sent. Wait [wait] and send it again. Every answer is still on this page, so you do not need to retype anything.",
    },
    ready: {
      ar: "خلصت المدة. تقدر تبعت تاني دلوقتي.",
      en: "The wait is over. You can send it again now.",
    },
  },
  /** The same body will be refused again. */
  terminal: {
    heading: {
      ar: "الطلب ما اتبعتش، والإرسال تاني مش هيفرق",
      en: "The request was not sent, and sending it again will not change that",
    },
    /* Used when the server's own sentence cannot be shown (not localised, or
       no body at all). It explains the state without naming an internal. */
    body: {
      ar: "السيرفر رفض الطلب ده، ونفس الإرسال هيترفض تاني. اعمل تحديث للصفحة واملأ الطلب من الأول — ولو اترفض تاني، إحنا عندنا مشكلة في الصفحة نفسها ومحتاجين نصلحها.",
      en: "The server refused this request, and sending the same thing again would be refused the same way. Reload the page and fill the request in again — and if it is refused again, the problem is on our side and we need to fix it.",
    },
    /* The honest cost of "reload", said before he pays it. */
    note: {
      ar: "إجاباتك باقية على الصفحة دي لحد ما تعمل تحديث، فانسخ أي حاجة محتاجها قبل كده.",
      en: "Your answers stay on this page until you reload it, so copy anything you need first.",
    },
  },
} as const;

/** The wait, in words, for the throttled sentence.
 *
 *  AUTHORED. Arabic counts in three shapes, and "1 دقايق" is the kind of
 *  detail that tells a visitor nobody read the page: one is "دقيقة", two is
 *  "دقيقتين", three to ten take the plural "دقايق", and eleven and up go back
 *  to the singular noun. Digits stay Latin, like every other number in the
 *  approved copy ("خلال 30 يوم").
 *
 *  `null` (no `Retry-After`, or an unreadable one) is answered with a vague
 *  wait rather than an invented number. */
export function waitLabel(seconds: number | null, locale: "ar" | "en"): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) {
    return locale === "ar" ? "شوية" : "a little while";
  }
  if (seconds < 60) {
    return locale === "ar" ? "أقل من دقيقة" : "less than a minute";
  }
  const minutes = Math.ceil(seconds / 60);
  if (locale === "en") return minutes === 1 ? "1 minute" : minutes + " minutes";
  if (minutes === 1) return "دقيقة";
  if (minutes === 2) return "دقيقتين";
  if (minutes <= 10) return minutes + " دقايق";
  return minutes + " دقيقة";
}

/** How long to wait before re-offering the send when the server metered us
 *  without saying for how long. A minute is longer than the route's own
 *  per-key window (60s) and shorter than its per-client one, so it is the
 *  smallest honest guess; the copy says "شوية" rather than claiming it. */
export const LANDING_THROTTLE_FALLBACK_SECONDS = 60;

export interface SubmitFailureCopy {
  heading: string;
  body: string;
  note: string | null;
}

/**
 * The words for one failure, or `null` for `storage` — which means "use the
 * page's own approved `outcomes.storageFailed`". The brief wrote that copy for
 * a save that failed, and this module will not paraphrase it.
 */
export function submitFailureCopy(
  failure: LeadFailure,
  locale: "ar" | "en",
  waitElapsed = false,
): SubmitFailureCopy | null {
  switch (failure.kind) {
    case "storage":
      return null;
    case "field":
      return {
        heading: LANDING_SUBMIT_FAILURES.field.heading[locale],
        body: LANDING_SUBMIT_FAILURES.field.body[locale],
        /* The server's sentence belongs ON the field, beside the control the
           visitor has to change, and `QualificationForm` renders it there. */
        note: null,
      };
    case "honeypot":
      return {
        heading: LANDING_SUBMIT_FAILURES.honeypot.heading[locale],
        body: LANDING_SUBMIT_FAILURES.honeypot.body[locale],
        note: null,
      };
    case "throttled":
      return {
        heading: LANDING_SUBMIT_FAILURES.throttled.heading[locale],
        body: LANDING_SUBMIT_FAILURES.throttled.body[locale].replace(
          "[wait]",
          waitLabel(failure.retryAfterSeconds, locale),
        ),
        note: waitElapsed ? LANDING_SUBMIT_FAILURES.throttled.ready[locale] : null,
      };
    case "terminal":
      return {
        heading: LANDING_SUBMIT_FAILURES.terminal.heading[locale],
        /* The server's own sentence when it is usable — it is more specific
           than anything this module can say ("an application is already
           recorded under this reference") — and the authored fallback when it
           is not. */
        body: failure.serverMessage ?? LANDING_SUBMIT_FAILURES.terminal.body[locale],
        note: LANDING_SUBMIT_FAILURES.terminal.note[locale],
      };
  }
}

/** What the failure panel may offer.
 *
 *    retry           the approved storage retry, or a metered one whose wait
 *                    has actually passed
 *    clear_and_retry empty the honeypot and send the same answers again
 *    fix_field       no button: the named field and the Send button are the
 *                    action, and they are already on the screen
 *    wait            no button, because pressing one now cannot work
 *    none            no button, because pressing one can never work
 */
export type SubmitFailureAction = "retry" | "clear_and_retry" | "fix_field" | "wait" | "none";

export function submitFailureAction(
  failure: LeadFailure,
  waitElapsed = false,
): SubmitFailureAction {
  switch (failure.kind) {
    case "storage":
      return "retry";
    case "honeypot":
      return "clear_and_retry";
    case "field":
      return "fix_field";
    case "throttled":
      return waitElapsed ? "retry" : "wait";
    case "terminal":
      return "none";
  }
}

/** True when this failure may show a button that sends the same answers now.
 *  The regression test for the audit's finding 3 is one line of this. */
export function offersRetryNow(failure: LeadFailure, waitElapsed = false): boolean {
  const action = submitFailureAction(failure, waitElapsed);
  return action === "retry" || action === "clear_and_retry";
}

/* =========================================================================
   THE SUBMIT GATE — ONE APPLICATION PER PRESS, AND THE NEWEST ANSWER WINS

   THE AUDIT'S FINDING 4, in one sentence: eight clicks in a single tick
   produced eight POSTs, the LAST answer rendered, and a visitor whose
   application was committed and qualified was shown "your request has not been
   saved yet" because a duplicate attempt came back 429 after the save.

   Three defects, three guards, and all three live here rather than in a React
   closure so that they can be run in a test:

     1. NO IN-FLIGHT LOCK. `state.kind === "sending"` cannot stop a second
        click in the SAME TICK, because React has not re-rendered yet and the
        closure still sees the old state. `inFlight` is a plain mutable field
        on an object held in a ref, so it is true on the very next statement —
        before any await, before any render. Eight clicks, one POST.

     2. LAST-RESPONSE-WINS. Every attempt takes a sequence number, and an
        answer is only rendered while it is still the newest attempt's. A late
        answer from a superseded attempt is dropped, not drawn.

     3. A SAVE COULD BE DISPLACED. `settled` latches on the first answer that
        reports a stored lead, and nothing afterwards — no late rejection, no
        duplicate's 429, no retry — may overwrite it. A saved application is a
        fact about the database, and the screen does not get to un-say it.

   It is deliberately NOT a React hook: it holds no state React needs to know
   about, it must be readable and writable synchronously inside one event, and
   a hook could not be tested in a node environment.
   ========================================================================= */

export interface SubmitGate {
  /** A request is out and its answer has not been dealt with yet. */
  inFlight: boolean;
  /** The sequence number of the newest attempt. 0 = none yet. */
  latest: number;
  /** An answer reporting a stored lead has been accepted. Final. */
  settled: boolean;
}

export function newSubmitGate(): SubmitGate {
  return { inFlight: false, latest: 0, settled: false };
}

/** True when a press would actually send something. Lets the UI disable a
 *  button for the same reason the gate would refuse it. */
export function canBeginAttempt(gate: SubmitGate): boolean {
  return !gate.inFlight && !gate.settled;
}

/**
 * Claim the gate for one attempt and return its sequence number, or `null`
 * when this press must do nothing at all.
 *
 * SYNCHRONOUS BY CONTRACT. The caller must invoke this before its first
 * `await`, and must pass the returned number to `acceptAnswer`.
 */
export function beginAttempt(gate: SubmitGate): number | null {
  if (!canBeginAttempt(gate)) return null;
  gate.inFlight = true;
  gate.latest += 1;
  return gate.latest;
}

/**
 * May this attempt's answer be rendered?
 *
 * `false` means "drop it silently": it belongs to a superseded attempt, or a
 * save has already been recorded and may not be displaced. `true` releases the
 * lock (and latches `settled` for a save) so the screen can be updated.
 *
 * A STALE ANSWER DOES NOT RELEASE THE LOCK. The newer attempt owns it, and
 * unlocking here is how a third request would get out while a second was still
 * in flight.
 */
export function acceptAnswer(gate: SubmitGate, seq: number, saved: boolean): boolean {
  if (seq !== gate.latest) return false;
  if (gate.settled) return false;
  gate.inFlight = false;
  if (saved) gate.settled = true;
  return true;
}

/* =========================================================================
   THE PILOT INVITATION — A CTA MAY NOT PRESELECT SOMETHING THE FORM CANNOT ASK

   THE AUDIT'S FINDING 5. /content's Pilot CTA preselected `interest=pilot`
   correctly, and then the form — correctly, under `pilotMentionable()` — hid
   both the `pilot_trial` need option AND the separate "is the one-off Pilot fee
   affordable?" question, because publishing either would mean naming a fee
   nobody has approved. Routing step 7 reads `pilot_fee_affordable === true`,
   so with the question unasked it can never fire, and a visitor who pressed
   "ناقش بداية بالـPilot" and then chose the 18,000-60,000 band was answered
   with step 8: "الميزانية اللي اخترتها أقل من بداية الباقات الحالية."

   The page invited him to start at 18,000 and then told him 18,000 was too
   little. §10 is explicit that these are two different questions ("Do not
   conflate a monthly budget answer with acceptance of a one-off Pilot fee"),
   and the engine keeps them apart faithfully — the defect is upstream of the
   engine, in a page that issued an invitation it could not honour.

   THE RESOLUTION: while the Pilot may not be mentioned, the INVITATION DOES
   NOT EXIST. Not the link, not the preselect. The block itself still renders
   for the owner in staging (that is what the review build is for) with its
   heading, its fee, its credit note and its worked example — but its CTA is
   not a door into the form. Nothing in the engine changes, step 7 stays
   implemented and tested, and the day both flags turn true the invitation, the
   need option and the fee question come back together.
   ========================================================================= */

/** May a CTA preselect this interest?
 *
 *  `pilot` is the only gated one, and it is gated on exactly the predicate
 *  that governs the question it leads to, so the invitation and the question
 *  can never disagree again. Every other interest maps to a need option that
 *  is always on the screen. */
export function interestInvitable(interest: LandingInterest): boolean {
  return interest !== "pilot" || pilotMentionable();
}

/**
 * `pilot_requested` for one application, as the FORM computes it.
 *
 * WHY THE GATE IS READ HERE TOO, and not only on the CTA. A tab opened before
 * the fix, a cached page, a hand-written POST: any of them can present
 * `interest=pilot` to a form that never asked the fee question. Claiming
 * `pilot_requested: true` on such an application would record a Pilot request
 * the page never made and the visitor never confirmed, and it would route
 * identically either way (step 7 needs an explicit `true` from a question that
 * was not asked). So while the Pilot may not be mentioned, no application
 * claims to be a Pilot request.
 *
 * `interest` ITSELF IS NOT REWRITTEN. It records which button was pressed,
 * which is a true fact about where the visitor came from and useful to the
 * person who reads the lead. What is withheld is the QUALIFICATION CLAIM.
 */
export function pilotRequestedFor(input: {
  offer: LandingOffer;
  interest: LandingInterest | null;
  need_detail: string | null;
}): boolean {
  if (input.offer !== "content") return false;
  if (!pilotMentionable()) return false;
  return input.interest === "pilot" || input.need_detail === PILOT_NEED_VALUE;
}

/** The notice a visitor sees when he arrives with a Pilot interest the form
 *  cannot serve — a stale tab, a cached page, a shared link with the anchor
 *  still in it. UNREACHABLE FROM ANY PAGE THIS BUILD RENDERS (no CTA sets that
 *  interest while the Pilot is unmentionable), and it exists so that the one
 *  visitor who gets here is told BEFORE he answers that the thing he pressed
 *  is not open, and what the form below actually asks about — instead of
 *  finding out from a budget rejection at the end.
 *
 *  AUTHORED, REPORTED. It names the Pilot to somebody who has already read the
 *  word on the page he came from; it never prices it, scopes it or promises
 *  it, and it invents no contact channel — it points at the one field that
 *  reaches a human, the optional short detail. */
export const PILOT_UNAVAILABLE_NOTICE = {
  ar: "الـPilot مش مفتوح للتقديم دلوقتي، لأن نطاقه وطريقة حسابه لسه مش معتمدين. الفورم اللي تحت بيسأل عن الإنتاج الشهري وميزانيته، والطلب هيتراجع على كده. لو الـPilot هو اللي يناسبكم، اكتبها في «تحب تضيف تفصيلة قصيرة؟» وهنرجعلكم بخصوصها.",
  en: "The Pilot is not open for applications right now: its scope and how it is credited are not approved yet. The form below asks about monthly production and its budget, and that is what this request will be reviewed against. If the Pilot is what suits you, say so in “Anything short to add?” and we will come back to you about it.",
} as const;

/* =========================================================================
   NO JAVASCRIPT, NO APPLICATION — AND THE PAGE HAS TO SAY SO

   THE AUDIT'S FINDING 7. With JavaScript off, all three pages render in full —
   hero, price, packages, FAQ, four to six thousand characters of real copy —
   and there is NO WAY TO APPLY and NO EXPLANATION. Step 2 keeps its `hidden`
   attribute, "كمّل" is a `type="button"` whose handler never attached, the
   `<form>` has no `action` and no `method`, and Enter does nothing. A visitor
   presses a button that cannot work, twice, and leaves.

   WHAT THIS COPY DOES NOT DO: invent a way out. §5 forbids a floating WhatsApp
   shortcut and a raw calendar link, `brand.ts` carries both footer channels
   with `href: null, approved: false`, and there is no approved contact channel
   to fall back to. So the notice says what is true — this form needs
   JavaScript, the rest of the page does not, and here is what to do — and
   stops there. The day a channel is approved, `renderableFooterLinks()` is
   where it appears and this notice can name it.

   IT IS RENDERED INSIDE `<noscript>`, which is the only mechanism that is
   guaranteed to work in exactly the case it describes. REPORTED LIMIT: a
   `<noscript>` block does NOT cover the other half of the finding's sentence —
   a visitor whose bundle loaded and threw. Covering that honestly needs a
   notice that is visible by default and hidden by an inline script, i.e. a
   script tag in the markup and a DOM mutation on an element React owns; see
   the report.
   ========================================================================= */

export const LANDING_NO_SCRIPT = {
  heading: {
    ar: "الطلب محتاج جافاسكريبت",
    en: "This request form needs JavaScript",
  },
  body: {
    ar: "الجافاسكريبت مقفول في المتصفح ده، والفورم ده ما بيشتغلش من غيره: الزراير مش هتستجيب والطلب مش هيتبعت. باقي الصفحة — الباقات والسعر والأسئلة — كلها شغالة وتقدر تقراها زي ما هي.",
    en: "JavaScript is turned off in this browser, and this form does not work without it: the buttons will not respond and nothing will be sent. The rest of the page — the packages, the price and the questions — works and is yours to read.",
  },
  action: {
    ar: "شغّل الجافاسكريبت للموقع ده واعمل تحديث للصفحة، وبعدها الطلب هيتبعت عادي.",
    en: "Turn JavaScript on for this site and reload the page, and the request will send normally.",
  },
  /* The honest end of it: we are not going to print a number we have not
     approved, and we say that rather than leaving a gap where a contact
     channel should be. */
  noChannel: {
    ar: "مفيش قناة تواصل معتمدة منشورة على الصفحة دي لسه، فما بنعرضش رقم أو إيميل مش متأكدين منه.",
    en: "No approved contact channel is published on this page yet, and we will not show a number or an address we cannot stand behind.",
  },
} as const;
