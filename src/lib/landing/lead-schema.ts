/* =========================================================================
   THE WIRE SCHEMA for POST /api/landing/lead — the only door into durable
   storage, and therefore the only place that decides what a landing
   application IS.

   LANDING_BRIEF.md §11 is normative: "Server validates, rate-limits
   proportionately and computes route", and §11's own data-model JSON is the
   payload this file describes (snake_case on the wire, camelCase in the
   column, which is why every field below names its `LandingLead` column).

   FOUR RULES THIS FILE EXISTS TO ENFORCE:

   1. UNKNOWN FIELDS ARE REJECTED. Every object is a `strictObject`. A field
      nobody declared is either a client that has drifted from this contract or
      somebody probing for one that is trusted — and both are worth a 400 while
      they are still cheap. The two exceptions are deliberate and named: the
      client's own `route`/`route_reason` preview (accepted and DISCARDED, see
      below) and the honeypot. `strictObject` turned out to let ONE unknown key
      through — `__proto__`, proven against zod 4.4.3 — so `screenBodyKeys()`
      refuses that name, `constructor` and `prototype` explicitly before Zod
      runs, and the claim in this paragraph is now true as written.

   2. THE CLIENT DOES NOT GET A VOTE ON THE ROUTE. §10: "The server recomputes
      the result. Client previews never unlock a verified booking state." The
      payload may carry the preview — the page computes one to show the visitor
      what will happen — and this schema THROWS IT AWAY. `LandingLeadPayload`
      has no route field at all, so a route cannot reach the database through
      this type even by accident; `routeSource` on the row stays "server"
      because the server's own `qualify()` is the only thing that writes it.

   3. THE CLIENT DOES NOT GET A VOTE ON THE MONEY either. `price_context`
      carries what the PAGE displayed, and it is recorded as client-declared
      next to the server's own figures (see `buildFrozenPriceContext` in
      `lead-storage.ts`). `offers.ts` remains the single source of money:
      currency, entry threshold, basis and band edges are read from it on the
      server, and a mismatch is RECORDED, never resolved in the client's
      favour.

   4. EVERY MESSAGE IS APPROVED COPY, IN THE PAGE'S LANGUAGE. The strings come
      from `LANDING_FORM_ERRORS` in `src/content/landing/form.ts` — the one
      place the wording of a failure lives — and the locale comes from the
      offer (`/content` and `/branding` are Arabic, `/agencies` is English), so
      an Arabic page fails in Arabic. That is why the schema is a FACTORY and
      not a const: a Zod message is baked in at construction, and there are two
      languages. `parseLandingLeadPayload()` does the two-phase parse (read the
      offer, then build the localized schema) so a caller never has to.

      THREE FAILURES HAVE NO APPROVED STRING YET, because they did not exist
      when that dictionary was approved: a control character in a free-text
      field, an unknown key, and a prototype-reaching key. Their copy is
      AUTHORED in `LANDING_AUTHORED_ERRORS` below, in both languages, declared
      as authored, and waiting for approval.

   5. A FAILURE TELLS THE SENDER NOTHING HE DID NOT ALREADY KNOW.
      `safeParseLandingLeadPayload()` reduces any failure to one sentence, one
      stable code and one field path — never the submitted value, never the
      list of accepted enum values, never the raw Zod issues. See the long note
      at that function for why this is not fixed in `handleRoute`.

   WHAT THIS FILE DOES NOT DO: it does not route (that is `qualification.ts`,
   the only implementation of §10's table), it does not write (that is
   `lead-storage.ts`), and it reads no environment variable, so it can be
   imported by a test, a route handler or a worker alike.
   ========================================================================= */

import { z } from "zod";
import {
  LANDING_FIELD_MAX_LENGTHS,
  LANDING_FORM_ERRORS,
  NEED_NOTE_QUESTION,
  type LandingFormErrorKey,
} from "@/content/landing/form";
import { findBand, marketConfig, offerConfig, UNKNOWN_BAND_ID } from "@/content/landing/offers";
import { normalizePhone } from "@/lib/auth/phone";
import type {
  LandingCurrency,
  LandingDecisionPath,
  LandingDecisionRole,
  LandingInterest,
  LandingMarket,
  LandingOffer,
  LandingTiming,
} from "./types";

/* ---------------------------------------------------------------------------
   LOCALE AND MESSAGES
   --------------------------------------------------------------------------- */

export type LandingLocale = "ar" | "en";

/** The approved message for one broken rule, in the page's language. */
export function formError(key: LandingFormErrorKey, locale: LandingLocale): string {
  return LANDING_FORM_ERRORS[key][locale];
}

/** The offers' own locales, read from the config rather than restated, so a
 *  page that changes language changes its error language with it. A body whose
 *  `offer` is unreadable has no locale to speak of; `"ar"` is the fallback
 *  because two of the three pages are Arabic. */
export function localeForOffer(offer: unknown): LandingLocale {
  if (offer === "content" || offer === "agencies" || offer === "branding") {
    return offerConfig(offer).locale;
  }
  return "ar";
}

/* ---------------------------------------------------------------------------
   LIMITS
   --------------------------------------------------------------------------- */

/** Lengths for the things §10 sets no number for and the form does: the field
 *  maxima come from `LANDING_FIELD_MAX_LENGTHS` and the note from
 *  `NEED_NOTE_QUESTION.maxLength`, imported rather than copied so there is one
 *  set of limits and not two (that file says so in as many words).
 *
 *  The rest are this file's own, and they are there to stop a column being
 *  used as a paste target: an id is an id, a version stamp is a short token,
 *  and a price string is a line of UI text. */
export const LANDING_LEAD_LIMITS = {
  /* THE FLOOR IS AN ENTROPY FLOOR, raised from 8 to 16 by the intake audit
     (finding (d)). The key is CLIENT-CHOSEN, so this can only bound the worst
     case: 16 characters of `[A-Za-z0-9_-]` is ~95 bits IF the client drew them
     randomly, and the browser generator (`mintSubmissionKey`) draws a
     `crypto.randomUUID()`. It is NOT a proof of anything — a client may still
     send sixteen zeroes — which is why a replay is additionally matched against
     the stored contact in `lead-storage.ts` and why a replay mints no booking
     session. The floor exists so that an HONEST client's key cannot be short
     enough to collide or be walked by accident. */
  submissionKey: { min: 16, max: 128 },
  version: 40,
  needDetail: 64,
  budgetBand: 64,
  needNote: NEED_NOTE_QUESTION.maxLength,
  name: LANDING_FIELD_MAX_LENGTHS.name ?? 80,
  company: LANDING_FIELD_MAX_LENGTHS.company ?? 120,
  companyLink: LANDING_FIELD_MAX_LENGTHS.company_link ?? 300,
  whatsapp: LANDING_FIELD_MAX_LENGTHS.whatsapp ?? 32,
  email: LANDING_FIELD_MAX_LENGTHS.email ?? 254,
  /** One displayed price line, and how many of them a page may freeze. */
  priceString: 160,
  priceStrings: 12,
  /** One attribution value (§13: "validate maximum length"). */
  attributionValue: 200,
  landingVariant: 64,
} as const;

/* ---------------------------------------------------------------------------
   NORMALIZERS
   --------------------------------------------------------------------------- */

/** ONE PHONE ENTRY, NORMALIZED ONCE (§10: no second phone field, no OTP unless
 *  abuse warrants it). `normalizePhone` is the house normalizer — the same one
 *  the portal login uses — so "+20 100 123-4567" and "+201001234567" are one
 *  number here as they are there.
 *
 *  JUDGEMENT CALL, REPORTED: a country code is REQUIRED. The field's own help
 *  text says "With country code", the approved `whatsapp_invalid` message says
 *  "include the country code, like +20…", and the alternative — prefixing a
 *  bare `01…` with +20 — would be the server guessing a nationality from a
 *  string, which is wrong the moment a Gulf visitor types a local number. A
 *  missing code is an EDITABLE error with instructions, not a silent guess. */
export function normalizeWhatsapp(raw: string): string {
  const p = normalizePhone(raw);
  return p.startsWith("+") ? p : p.replace(/^\++/, "+");
}

export function isValidWhatsapp(raw: string): boolean {
  return /^\+\d{8,15}$/.test(normalizeWhatsapp(raw));
}

/** OPTIONAL, AND A HANDLE IS AS GOOD AS A URL (§8's FAQ and acceptance check
 *  16.5: "A new brand with no website can submit"). So this accepts three
 *  shapes and stores them as typed, trimmed:
 *    - an absolute http(s) URL,
 *    - a bare domain or path ("byteforce.com/work"),
 *    - a social handle ("@byteforce").
 *  It does NOT fetch anything, does not expand anything and does not promise
 *  the destination exists. Anything with whitespace, a control character or a
 *  non-web scheme (`javascript:`, `data:`) is refused — a link a human will
 *  later click is not a free-text field. */
export function isValidCompanyLink(raw: string): boolean {
  const v = raw.trim();
  if (v.length === 0) return false;
  /* C1 joined C0 here with the intake audit: `\u0085` (NEL) and friends are as
     unwelcome in a link a human will click as `\u0000` is. */
  if (/[\s\u0000-\u001f\u007f-\u009f<>"']/.test(v)) return false;
  if (/^@[A-Za-z0-9._-]{1,60}$/.test(v)) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v);
  return /^[A-Za-z0-9._-]+\.[A-Za-z]{2,}(\/[^\s]*)?$/.test(v);
}

/* ---------------------------------------------------------------------------
   CONTROL CHARACTERS — the lead that could never be saved (intake audit (a))
   ---------------------------------------------------------------------------

   THE DEFECT: `isValidCompanyLink` refused control characters and nothing else
   did, so a `\u0000` pasted into the name, the company or the note travelled
   through validation untouched and died at the INSERT, where Postgres answers
   "invalid byte sequence for encoding UTF8: 0x00". The route handled that
   correctly — 503, nothing written, no false success — but the message invites
   a retry that can never succeed, so the application was lost for good. Anyone
   copying out of a tool that emits a stray NUL lost his application.

   THE FIX: refuse the character at VALIDATION time, where it is an editable 400
   that names the field, and refuse it in EVERY string that reaches a column —
   not only the ones the visitor types.

   WHAT IS REJECTED (the complete list):
     - C0: U+0000–U+001F. Every one of them, in a single-line field.
     - C1: U+007F (DEL) and U+0080–U+009F.
   In the NOTE, which is the form's one textarea (`NEED_NOTE_QUESTION.kind`),
   three of those are KEPT because the field legitimately holds them:
     - U+0009 TAB, U+000A LF, U+000D CR.

   WHAT IS DELIBERATELY KEPT, because Arabic needs it and Postgres stores it
   happily:
     - every Arabic letter (U+0620–U+064A), every harakat/diacritic
       (U+064B–U+0655, U+0670), tatweel U+0640, Arabic-Indic digits
       (U+0660–U+0669, U+06F0–U+06F9), Arabic punctuation (U+060C, U+061B,
       U+061F, U+06D4);
     - every presentation form (U+FB50–U+FDFF, U+FE70–U+FEFF);
     - the zero-width joiners Arabic shaping uses, ZWNJ U+200C and ZWJ U+200D;
     - the bidi marks and isolates (U+200E, U+200F, U+2066–U+2069) and the
       embedding/override controls (U+202A–U+202E). REPORTED, not an oversight:
       these are format characters, not control characters, they store and round
       trip correctly, and a bilingual Arabic/Latin company name may carry them.
       They can reorder how a string DISPLAYS (the "Trojan Source" trick), which
       is a rendering concern for whatever screen shows a lead and not a reason
       to refuse an application here. If the CRM screens are ever shown to be
       confusable by them, the right fix is to strip them on DISPLAY.
     - emoji and every other astral-plane character.

   NORMALIZED vs. SANITIZED. Two groups of strings are treated differently on
   purpose, and the rule is the house rule already written into
   `sanitizeTouch`: a field THE VISITOR TYPED is refused with a message he can
   act on, while MACHINE-SUPPLIED metadata he never saw is dropped, because an
   ad platform's or a page's malformed value must never cost somebody his
   application. So: name/company/need_note/need_detail/budget_band/company_link/
   whatsapp/email are REJECTED, and attribution values, the landing variant and
   the declared price strings are DROPPED. */

/** C0 + DEL + C1. The strict set, for every single-line field. */
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/u;

/** The same set with TAB, LF and CR carved out, for the one textarea. */
const CONTROL_CHARS_MULTILINE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u;

/** TRUE when this string carries a character no column may hold. `multiline`
 *  keeps TAB/LF/CR, and is passed only by the note field. */
export function hasControlCharacters(value: string, multiline = false): boolean {
  return (multiline ? CONTROL_CHARS_MULTILINE : CONTROL_CHARS).test(value);
}

/* ---------------------------------------------------------------------------
   AUTHORED COPY — REPORTED, AND PENDING APPROVAL
   ---------------------------------------------------------------------------

   Rule 4 of this file's header says every message is approved copy from
   `LANDING_FORM_ERRORS`. These three failures did not exist when that
   dictionary was approved, and `src/content/landing/form.ts` is shared content
   that this change does not own, so the strings are authored HERE, in both
   languages, and declared as authored rather than smuggled into the approved
   set. THEY NEED FOUNDER APPROVAL and should move into
   `LANDING_FORM_ERRORS` when they get it. */
export const LANDING_AUTHORED_ERRORS = {
  /** A free-text field carrying a control character (finding (a)). Written to
   *  be actionable: retyping or pasting as plain text is the actual fix. */
  control_character: {
    ar: "النص فيه حرف مخفي مش مقبول. اكتبه تاني أو الصقه كنص عادي.",
    en: "This text contains an invisible character we cannot store. Please retype it, or paste it as plain text.",
  },
  /** An unknown key. The approved set has nothing for it, and the ZodError's
   *  own wording ECHOES the key the sender chose, which is finding (f). */
  unknown_field: {
    ar: "الطلب فيه حقل الصفحة دي مش بتقبله. اعمل تحديث للصفحة وجرّب تاني.",
    en: "The request contained a field this page does not accept. Please reload the page and try again.",
  },
  /** A key that would reach for an object's prototype (finding (e)). */
  polluting_key: {
    ar: "الطلب فيه حقل مرفوض. اعمل تحديث للصفحة وجرّب تاني.",
    en: "The request contained a field that is not allowed. Please reload the page and try again.",
  },
  /** A known submission key arriving with somebody else's answers — see the
   *  replay rules in `lead-storage.ts` and the submit route. */
  replay_conflict: {
    ar: "فيه طلب متسجل بنفس الرقم المرجعي. اعمل تحديث للصفحة وابعت الطلب تاني.",
    en: "An application is already recorded under this reference. Please reload the page and send it again.",
  },
  /** A body too large, or too deeply nested, to be a form submission. */
  too_large: {
    ar: "حجم الطلب أكبر من المسموح. اعمل تحديث للصفحة وجرّب تاني.",
    en: "That request is larger than this form accepts. Please reload the page and try again.",
  },
} as const;

export type LandingAuthoredErrorKey = keyof typeof LANDING_AUTHORED_ERRORS;

export function authoredError(key: LandingAuthoredErrorKey, locale: LandingLocale): string {
  return LANDING_AUTHORED_ERRORS[key][locale];
}

/** Empty, whitespace-only and absent are ONE answer: "not supplied". Returned
 *  as null so the column reads the same however the browser phrased it. */
function blankToNull(v: string | null | undefined): string | null {
  if (v === null || v === undefined) return null;
  const t = v.trim();
  return t.length === 0 ? null : t;
}

/* ---------------------------------------------------------------------------
   ATTRIBUTION (§13)
   --------------------------------------------------------------------------- */

/** The ONLY keys a touch may carry. §13: "Capture permitted UTM keys and click
 *  IDs" — an allowlist, because `attribution` is a JSON column a page could
 *  otherwise use to smuggle a name, an email or a private query parameter into
 *  storage and from there into analytics ("No raw name, email, phone, company
 *  free-text answers or private URL parameters in dataLayer/GA4"). A key that
 *  is not on this list is DROPPED, silently and on purpose: an unexpected
 *  marketing parameter is not a reason to refuse somebody's application. */
export const PERMITTED_TOUCH_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "ttclid",
  "msclkid",
  "referrer",
  "landing_path",
] as const;

export type TouchKey = (typeof PERMITTED_TOUCH_KEYS)[number];
export type LandingTouch = Partial<Record<TouchKey, string>>;

export interface LandingAttribution {
  first_touch: LandingTouch;
  last_non_direct_touch: LandingTouch;
  landing_variant: string | null;
}

/** §13: "reject unexpanded ad macros such as `{{...}}` as unusable
 *  attribution". Unusable means DROPPED, not 400: an ad platform that failed to
 *  expand its own macro is not the visitor's fault and must never cost a lead.
 *  Over-long values are truncated for the same reason. */
function sanitizeTouch(input: unknown): LandingTouch {
  const out: LandingTouch = {};
  if (input === null || typeof input !== "object") return out;
  const record = input as Record<string, unknown>;
  for (const key of PERMITTED_TOUCH_KEYS) {
    const raw = record[key];
    if (typeof raw !== "string") continue;
    const v = raw.trim();
    if (v.length === 0) continue;
    if (v.includes("{{") || v.includes("}}")) continue; // unexpanded macro
    /* A control character in a marketing parameter is DROPPED for exactly the
       reason the macro above is: it is metadata the visitor never saw, so it
       may not cost him his application — but it may not reach the JSON column
       either, because `attribution` is stringified into Postgres and a NUL
       would refuse the whole INSERT (intake audit (a)). */
    if (hasControlCharacters(v)) continue;
    out[key] = v.slice(0, LANDING_LEAD_LIMITS.attributionValue);
  }
  return out;
}

/** Always returns the full shape, so the column states "direct, no campaign"
 *  with two empty objects rather than with a null nobody can read.
 *  `LandingLead.attribution` defaults to "{}" for exactly that reason. */
export function sanitizeAttribution(input: unknown): LandingAttribution {
  const record =
    input !== null && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const raw = typeof record.landing_variant === "string" ? record.landing_variant.trim() : "";
  /* Dropped, not refused — same rule as a touch value. */
  const variant = hasControlCharacters(raw) ? "" : raw;
  return {
    first_touch: sanitizeTouch(record.first_touch),
    last_non_direct_touch: sanitizeTouch(record.last_non_direct_touch),
    landing_variant:
      variant.length === 0 ? null : variant.slice(0, LANDING_LEAD_LIMITS.landingVariant),
  };
}

/* ---------------------------------------------------------------------------
   THE PAYLOAD
   --------------------------------------------------------------------------- */

/** What the PAGE says it displayed. Client-declared, recorded as such, and
 *  never allowed to overrule `offers.ts` — see rule 3 in this file's header and
 *  `buildFrozenPriceContext`.
 *
 *  `price_strings` is the one fact only the browser knows: the exact lines the
 *  visitor read ("يبدأ من 60,000 جنيه شهريًا"). The server can recompute the
 *  number; it cannot recompute the sentence. Optional so a page can be shipped
 *  before it sends them, and `priceStringsDeclared: false` on the frozen
 *  context says plainly when it did not. */
export interface LandingPriceContextClaim {
  entry_threshold: number | null;
  basis: string | null;
  price_strings: string[];
}

export interface LandingLeadContact {
  name: string;
  company: string;
  company_link: string | null;
  /** normalized to +<digits> */
  whatsapp: string;
  email: string | null;
}

/** The validated, normalized application. NOTE WHAT IS ABSENT: no route, no
 *  route reason, no lead id, no timestamps, no price the server did not
 *  compute. Those are the server's to decide, and a type that cannot carry
 *  them cannot leak them. */
export interface LandingLeadPayload {
  submission_key: string;
  offer: LandingOffer;
  offer_version: string;
  copy_version: string;
  form_version: string;
  privacy_version: string;
  market: LandingMarket;
  /** CLIENT-DECLARED. The authoritative currency for a served market comes
   *  from `marketConfig()`; this is kept to be compared with it. */
  currency: LandingCurrency;
  need_detail: string;
  need_note: string | null;
  budget_band: string;
  timing: LandingTiming;
  decision_role: LandingDecisionRole;
  decision_path: LandingDecisionPath | null;
  price_seen: true;
  interest: LandingInterest | null;
  pilot_requested: boolean;
  pilot_fee_affordable: boolean | null;
  contact: LandingLeadContact;
  request_contact: true;
  marketing_opt_in: boolean;
  price_context: LandingPriceContextClaim;
  attribution: LandingAttribution;
}

const OFFERS = ["content", "agencies", "branding"] as const;
const MARKETS = ["egypt", "gulf", "other"] as const;
const CURRENCIES = ["EGP", "USD"] as const;
const TIMINGS = ["within_30_days", "31_90_days", "later", "exploring"] as const;
const DECISION_ROLES = ["owner", "joint", "representative", "researching"] as const;
const DECISION_PATHS = ["decision_maker_can_join", "internal_process_to_confirm"] as const;
const INTERESTS = [
  "monthly",
  "pilot",
  "trial_brief",
  "brand_identity",
  "full_brand",
  "custom",
] as const;

const VERSION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const SUBMISSION_KEY_PATTERN = /^[A-Za-z0-9_-]+$/;

/** The schema for ONE locale. Call `parseLandingLeadPayload` instead of
 *  building this yourself unless you already know the language. */
export function landingLeadSchema(locale: LandingLocale) {
  const m = (key: LandingFormErrorKey) => formError(key, locale);

  const version = (field: string) =>
    z
      .string(`${field} is required`)
      .trim()
      .min(1, `${field} is required`)
      .max(LANDING_LEAD_LIMITS.version, m("too_long"))
      .regex(VERSION_PATTERN, `${field} is not a recognisable version stamp`);

  const touch = z.record(z.string(), z.unknown()).optional();

  const base = z.strictObject({
    /* THE IDEMPOTENCY KEY (§11.1). Minted by the browser before the POST and
       reused on every retry of it; `LandingLead.submissionKey` is UNIQUE and
       that uniqueness is the mechanism, not a nicety. Constrained to an opaque
       token so it can be logged safely and compared exactly: it is the one
       value from the client that appears in a log line. */
    submission_key: z
      .string("submission_key is required")
      .trim()
      .min(LANDING_LEAD_LIMITS.submissionKey.min, "submission_key is too short")
      .max(LANDING_LEAD_LIMITS.submissionKey.max, "submission_key is too long")
      .regex(SUBMISSION_KEY_PATTERN, "submission_key must be an opaque token"),

    offer: z.enum(OFFERS, "Unknown offer"),

    /* WHAT HE SAW, as the page reports it. Stored on the row because that is
       what those columns mean — which price table, which words, which form,
       which privacy text — and compared against the server's current stamps in
       the frozen context, so a stale tab is visible rather than silently
       recorded as current. */
    offer_version: version("offer_version"),
    copy_version: version("copy_version"),
    form_version: version("form_version"),
    privacy_version: version("privacy_version"),

    market: z.enum(MARKETS, m("market_required")),
    currency: z.enum(CURRENCIES, "Unknown currency"),

    need_detail: z
      .string(m("need_detail_required"))
      .trim()
      .min(1, m("need_detail_required"))
      .max(LANDING_LEAD_LIMITS.needDetail, m("too_long")),
    /* §10's "optional short detail", and §10's limit on it: one line about the
       need, never a brief, never client material. */
    need_note: z
      .string()
      .trim()
      .max(LANDING_LEAD_LIMITS.needNote, m("too_long"))
      .nullish()
      .transform(blankToNull),

    budget_band: z
      .string(m("budget_band_required"))
      .trim()
      .min(1, m("budget_band_required"))
      .max(LANDING_LEAD_LIMITS.budgetBand, m("too_long")),

    timing: z.enum(TIMINGS, m("timing_required")),
    decision_role: z.enum(DECISION_ROLES, m("decision_role_required")),
    decision_path: z.enum(DECISION_PATHS, m("decision_path_required")).nullish(),

    /* AN ACKNOWLEDGEMENT OF VISIBILITY (§10), and REQUIRED: an application made
       without seeing a price is not an application anybody can act on, and
       `interest` beside it would be an opinion about nothing. `literal(true)`
       rather than `boolean()` so "false" fails with the approved message
       instead of being stored as a quiet no. */
    price_seen: z.literal(true, m("price_seen_required")),

    interest: z.enum(INTERESTS, "Unknown interest").nullish(),
    pilot_requested: z.boolean().optional().default(false),
    /* NULLABLE ON PURPOSE: unasked and "no" are different answers (§10, and the
       column says so). Only an explicit `true` is a yes to routing step 7. */
    pilot_fee_affordable: z.boolean().nullish(),

    contact: z.strictObject({
      name: z
        .string(m("name_required"))
        .trim()
        .min(1, m("name_required"))
        .max(LANDING_LEAD_LIMITS.name, m("too_long")),
      company: z
        .string(m("company_required"))
        .trim()
        .min(1, m("company_required"))
        .max(LANDING_LEAD_LIMITS.company, m("too_long")),
      company_link: z
        .string()
        .trim()
        .max(LANDING_LEAD_LIMITS.companyLink, m("too_long"))
        .nullish()
        .transform(blankToNull)
        .refine((v) => v === null || isValidCompanyLink(v), m("company_link_invalid")),
      whatsapp: z
        .string(m("whatsapp_required"))
        .trim()
        .min(1, m("whatsapp_required"))
        .max(LANDING_LEAD_LIMITS.whatsapp, m("whatsapp_invalid"))
        .refine(isValidWhatsapp, m("whatsapp_invalid"))
        .transform(normalizeWhatsapp),
      /* OPTIONAL HERE, and required for the booking path by
         `emailRequired(route)` — a property of the computed route, not of the
         field (see `form.ts`). A qualified application with no address is still
         SAVED; it simply cannot be offered a calendar, because the confirmation
         has nowhere to go. */
      email: z
        .string()
        .trim()
        .max(LANDING_LEAD_LIMITS.email, m("too_long"))
        .nullish()
        .transform(blankToNull)
        .refine((v) => v === null || z.string().email().safeParse(v).success, m("email_invalid")),
    }),

    /* TWO SEPARATE PERMISSIONS, because they are two separate facts (§13:
       "Request-contact permission does not automatically grant unrelated
       marketing tracking permission"). One is required to answer the
       application at all; the other is optional, unchecked, and never a
       condition of anything (acceptance check 16.6). */
    request_contact: z.literal(true, m("request_contact_required")),
    marketing_opt_in: z.boolean().optional().default(false),

    price_context: z
      .strictObject({
        entry_threshold: z.number().finite().nonnegative().nullish(),
        basis: z.enum(["per_month", "per_project"]).nullish(),
        price_strings: z
          .array(z.string().trim().max(LANDING_LEAD_LIMITS.priceString, m("too_long")))
          .max(LANDING_LEAD_LIMITS.priceStrings)
          .optional(),
      })
      .optional(),

    attribution: z
      .strictObject({
        first_touch: touch,
        last_non_direct_touch: touch,
        landing_variant: z.string().trim().max(LANDING_LEAD_LIMITS.landingVariant).nullish(),
      })
      .optional(),

    /* THE HONEYPOT. Must be absent or empty. §11.2 allows a honeypot and
       forbids the other half of the usual pair: "a four-second completion time
       alone must not silently reject a legitimate autofilled form" — so NO
       elapsed-time field is accepted here at all, by any name. A filled
       honeypot is an editable 400 like any other validation failure, never a
       fake success. */
    honeypot: z.string().max(200).optional(),

    /* THE CLIENT'S PREVIEW, ACCEPTED AND DISCARDED (rule 2). Declared so a page
       that posts what it showed the visitor is not a 400, and `transform`ed
       away below so no part of the server can read it. The server recomputes
       with `qualify()`; this is the only honest thing to do with a route that
       arrived over the wire. */
    route: z.string().max(40).optional(),
    route_reason: z.string().max(40).nullish(),
  });

  return base
    .superRefine((v, ctx) => {
      /* CONTROL CHARACTERS FIRST, so the FIRST issue — the one the route turns
         into the visitor's message — names the real cause rather than a
         downstream symptom. A `\u0000` in `need_detail`, for instance, also
         fails the "chosen from the listed options" check below, and "retype
         it" is the useful half of that pair.

         `params.rule` tags the issue so the route can answer with a STABLE
         machine code without matching on the message text. */
      const freeText: Array<{ path: (string | number)[]; value: string; multiline?: boolean }> = [
        { path: ["contact", "name"], value: v.contact.name },
        { path: ["contact", "company"], value: v.contact.company },
        { path: ["need_detail"], value: v.need_detail },
        { path: ["budget_band"], value: v.budget_band },
        /* The one textarea, so TAB/LF/CR stay legal here and nowhere else. */
        { path: ["need_note"], value: v.need_note ?? "", multiline: true },
        /* Already refused by `isValidCompanyLink`, checked again so the
           message says WHICH problem it is. */
        { path: ["contact", "company_link"], value: v.contact.company_link ?? "" },
        /* Both are pattern-constrained above and cannot carry one; listed so
           that a future loosening of either pattern cannot reopen the hole. */
        { path: ["contact", "whatsapp"], value: v.contact.whatsapp },
        { path: ["contact", "email"], value: v.contact.email ?? "" },
      ];
      for (const field of freeText) {
        if (hasControlCharacters(field.value, field.multiline === true)) {
          ctx.addIssue({
            code: "custom",
            path: field.path,
            message: authoredError("control_character", locale),
            params: { rule: "control_character" },
          });
        }
      }

      if (v.honeypot !== undefined && v.honeypot.trim().length > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["honeypot"],
          message: formError("required", locale),
        });
      }

      /* STEP 1 OF THE ROUTING TABLE IS NOT A VALIDATION RULE, but an
         unsupported need IS a broken form: the select's options come from
         `offerConfig(offer).needs`, so a value outside it cannot have been
         chosen from the screen. The approved message names the fix ("choose
         from the listed options") and `qualify()` still answers
         not_fit/service if one ever gets past here. */
      if (!offerConfig(v.offer).needs.includes(v.need_detail)) {
        ctx.addIssue({
          code: "custom",
          path: ["need_detail"],
          message: formError("need_detail_unsupported", locale),
        });
      }

      /* THE BAND IS RESOLVED AGAINST THIS OFFER AND MARKET, never trusted.
         - A SERVED market has a published ladder, so an id outside it is a
           stale or hand-edited form and gets the editable
           `budget_band_invalid` — picking again costs one tap, while a silent
           review route would cost him his place in the booking path.
         - An UNSERVED market (`other`, on every offer by design) has NO
           ladder to check against, so the id is kept as an opaque string and
           recorded. Routing answers manual_review/market for it anyway, which
           is the one honest outcome: no approved price list, so a human. */
      const served = marketConfig(v.offer, v.market) !== undefined;
      if (served && v.budget_band !== UNKNOWN_BAND_ID) {
        if (findBand(v.offer, v.market, v.budget_band) === undefined) {
          ctx.addIssue({
            code: "custom",
            path: ["budget_band"],
            message: formError("budget_band_invalid", locale),
          });
        }
      }

      /* CONDITIONAL, AND REQUIRED WHEN SHOWN (§10 and the field's own
         `required: true`): a representative is asked how approval happens, and
         silence about the path is what sends him to a human. Asking him again
         on the page is better than routing him to review for a question he can
         answer in one tap. `qualify()` keeps its own belt for the case where a
         null still arrives. */
      if (v.decision_role === "representative" && (v.decision_path ?? null) === null) {
        ctx.addIssue({
          code: "custom",
          path: ["decision_path"],
          message: formError("decision_path_required", locale),
        });
      }
    })
    .transform((v): LandingLeadPayload => {
      /* NOT ASKED MEANS NULL. The question is shown only to a representative,
         so for every other role the answer is discarded rather than stored:
         `decisionReady()` must never find an answer to a question that was not
         on the screen. It cannot change a route either way — path is ignored
         for owner/joint and no path makes `researching` ready — so discarding
         is lossless as well as honest. */
      const decisionPath: LandingDecisionPath | null =
        v.decision_role === "representative" ? ((v.decision_path ?? null) as LandingDecisionPath) : null;

      /* THE PILOT IS A CONTENT-ONLY PATH (routing step 7, and `offers.ts` puts
         `pilot_trial` in no other offer's needs). Flags arriving on another
         offer are dropped for the same reason as above: a stored yes to a
         question that page never asked is a fact about nothing. */
      const isContent = v.offer === "content";
      const pilotRequested = isContent ? v.pilot_requested : false;
      const pilotFeeAffordable = isContent ? (v.pilot_fee_affordable ?? null) : null;

      const pc = v.price_context;
      return {
        submission_key: v.submission_key,
        offer: v.offer,
        offer_version: v.offer_version,
        copy_version: v.copy_version,
        form_version: v.form_version,
        privacy_version: v.privacy_version,
        market: v.market,
        currency: v.currency,
        need_detail: v.need_detail,
        need_note: v.need_note ?? null,
        budget_band: v.budget_band,
        timing: v.timing,
        decision_role: v.decision_role,
        decision_path: decisionPath,
        price_seen: true,
        interest: (v.interest ?? null) as LandingInterest | null,
        pilot_requested: pilotRequested,
        pilot_fee_affordable: pilotFeeAffordable,
        contact: {
          name: v.contact.name,
          company: v.contact.company,
          company_link: v.contact.company_link ?? null,
          whatsapp: v.contact.whatsapp,
          email: v.contact.email ?? null,
        },
        request_contact: true,
        marketing_opt_in: v.marketing_opt_in,
        price_context: {
          entry_threshold: pc?.entry_threshold ?? null,
          basis: pc?.basis ?? null,
          /* DROPPED, NOT REFUSED. These lines are machine-supplied — the page
             hands them to the form; the visitor never typed one — so the rule
             is `sanitizeTouch`'s: a line carrying a control character is left
             out of the frozen context rather than costing somebody his
             application. `price_strings_declared` on the frozen context then
             says honestly whether any line survived. */
          price_strings: (pc?.price_strings ?? []).filter(
            (s) => s.length > 0 && !hasControlCharacters(s),
          ),
        },
        attribution: sanitizeAttribution(v.attribution),
        /* `route`, `route_reason` and `honeypot` are deliberately absent from
           the result. They came in; they do not come out. */
      };
    });
}

/* ---------------------------------------------------------------------------
   THE PROTOTYPE KEYS (intake audit (e))
   ---------------------------------------------------------------------------

   `strictObject` rejects every unknown key but ONE. Proven against zod 4.4.3:

     z.strictObject({ a: z.string() }).safeParse(JSON.parse('{"a":"x","__proto__":{}}'))
       → success

   while `constructor` and `prototype` are both refused. No pollution resulted
   (the value is discarded with every other unknown key, and the parsed object
   is rebuilt), so this is the LOW finding it was filed as — but rule 1 of this
   file's header claims unknown fields are rejected, and one of them was not.
   So the three names are screened explicitly, BEFORE Zod, on the raw body.

   The walk is depth-limited for its own sake: a body nested ten thousand deep
   is a stack overflow dressed as a form submission, and the real payload nests
   three levels (`attribution.first_touch.utm_source`). */
const POLLUTING_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const MAX_BODY_DEPTH = 8;

export type BodyScreenFailure = "polluting_key" | "too_deep";

/** NULL when the body carries no prototype-reaching key and is not absurdly
 *  nested. Reads own property names only, and never reads the VALUE at a
 *  polluting key — it refuses on the name. */
export function screenBodyKeys(value: unknown, depth = 0): BodyScreenFailure | null {
  if (value === null || typeof value !== "object") return null;
  if (depth > MAX_BODY_DEPTH) return "too_deep";
  if (Array.isArray(value)) {
    for (const item of value) {
      const bad = screenBodyKeys(item, depth + 1);
      if (bad !== null) return bad;
    }
    return null;
  }
  const record = value as Record<string, unknown>;
  for (const key of Object.getOwnPropertyNames(record)) {
    if (POLLUTING_KEYS.has(key)) return "polluting_key";
    const bad = screenBodyKeys(record[key], depth + 1);
    if (bad !== null) return bad;
  }
  return null;
}

/* ---------------------------------------------------------------------------
   THE REJECTION — MINIMAL BY CONSTRUCTION (intake audit (f))
   ---------------------------------------------------------------------------

   THE DEFECT: `handleRoute` in `src/lib/auth/guards.ts` answers a ZodError with
   `{ error: <first message>, issues: <the whole array> }`. For this endpoint —
   the only unauthenticated one in the build — that array is a gift to a
   prober: `unrecognized_keys` ECHOES the key he chose, `invalid_value` lists
   every accepted enum value, and every issue carries its field path.

   WHY IT IS NOT FIXED IN `guards.ts`: that wrapper is shared by roughly forty
   authenticated endpoints whose forms read `issues` to mark fields, and
   changing it would change all of them. So the fix is here: this file hands the
   route a SHAPED rejection, the route writes its own `Response`, and
   `handleRoute` never sees a ZodError from this path at all. Nothing outside
   the landing code changes.

   WHAT THE BODY CARRIES: one human-readable sentence in the page's language,
   one stable machine code, and the dotted path of the field to fix. The path
   comes from THIS SCHEMA, never from the sender — and for an unknown key,
   where the only path Zod offers is the attacker's own string, there is no
   field at all. */

export type LandingRejectionCode =
  | "invalid_body"
  | "polluting_key"
  | "unknown_field"
  | "control_character"
  | "invalid_field";

export interface LandingLeadRejection {
  /** Stable, machine-readable, and safe to log. */
  code: LandingRejectionCode;
  /** Dotted path of the field to fix, or null when there is no one field. */
  field: string | null;
  /** One sentence, in the page's language. Never contains submitted input. */
  message: string;
}

export type LandingLeadParseResult =
  | { ok: true; payload: LandingLeadPayload; locale: LandingLocale }
  | { ok: false; locale: LandingLocale; rejection: LandingLeadRejection };

/** The first issue, reduced to a sentence, a code and a field — and nothing
 *  else. Deliberately does not read `issue.keys`, `issue.values` or any other
 *  field of the issue that can contain submitted input or the schema's own
 *  option lists. */
function rejectionFromIssues(
  issues: readonly { code?: string; path?: readonly PropertyKey[]; message?: string }[],
  locale: LandingLocale,
): LandingLeadRejection {
  const issue = issues[0];
  if (issue === undefined) {
    return { code: "invalid_field", field: null, message: formError("required", locale) };
  }
  if (issue.code === "unrecognized_keys") {
    /* The only path Zod has here is the sender's own key, so there is no field
       to name and nothing of his is repeated back. */
    return { code: "unknown_field", field: null, message: authoredError("unknown_field", locale) };
  }
  const path = (issue.path ?? []).map((segment) => String(segment));
  const field = path.length === 0 ? null : path.join(".");
  const rule = (issue as { params?: { rule?: unknown } }).params?.rule;
  return {
    code: rule === "control_character" ? "control_character" : "invalid_field",
    field,
    message: issue.message ?? formError("required", locale),
  };
}

/** The two-phase parse, without throwing: read the offer with a tolerant probe
 *  to learn which language the visitor is reading, then validate everything
 *  with that language's approved messages and reduce any failure to a
 *  `LandingLeadRejection` that carries none of the submitted body.
 *
 *  THE SUBMIT ROUTE CALLS THIS ONE, so that no ZodError from the public door
 *  ever reaches `handleRoute`. */
export function safeParseLandingLeadPayload(body: unknown): LandingLeadParseResult {
  const probe = z.looseObject({ offer: z.unknown() }).safeParse(body);
  const locale = localeForOffer(probe.success ? probe.data.offer : undefined);

  const screened = screenBodyKeys(body);
  if (screened === "polluting_key") {
    return {
      ok: false,
      locale,
      rejection: {
        code: "polluting_key",
        field: null,
        message: authoredError("polluting_key", locale),
      },
    };
  }
  if (screened === "too_deep") {
    return {
      ok: false,
      locale,
      rejection: {
        code: "invalid_body",
        field: null,
        message: authoredError("too_large", locale),
      },
    };
  }

  const parsed = landingLeadSchema(locale).safeParse(body);
  if (parsed.success) return { ok: true, payload: parsed.data, locale };
  return { ok: false, locale, rejection: rejectionFromIssues(parsed.error.issues, locale) };
}

/** Thrown by `parseLandingLeadPayload` so a non-route caller (a test, a worker,
 *  a backfill) still gets an exception. Carries the SAME shaped rejection the
 *  route answers with, so there is one description of a failure and not two. */
export class LandingLeadRejectionError extends Error {
  constructor(
    readonly rejection: LandingLeadRejection,
    readonly locale: LandingLocale,
  ) {
    super(rejection.message);
    this.name = "LandingLeadRejectionError";
  }
}

/** The throwing form, for callers that are not the public route. */
export function parseLandingLeadPayload(body: unknown): {
  payload: LandingLeadPayload;
  locale: LandingLocale;
} {
  const result = safeParseLandingLeadPayload(body);
  if (!result.ok) throw new LandingLeadRejectionError(result.rejection, result.locale);
  return { payload: result.payload, locale: result.locale };
}
