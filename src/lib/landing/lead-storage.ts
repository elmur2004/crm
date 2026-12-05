/* =========================================================================
   DURABLE STORAGE for landing applications — the server's recompute, the
   frozen price context, and the one transaction that writes the lead and its
   delivery jobs together.

   LANDING_BRIEF.md §11.3 is normative: "Transactionally persist the lead, its
   immutable submitted context, and delivery jobs. Generate a stable `lead_id`
   and record `submission_key` as unique", and §11.4: "ONLY AFTER durable
   commit return { saved: true, … }".

   THE FOUR THINGS THIS FILE IS RESPONSIBLE FOR:

   1. THE ROUTE IS RECOMPUTED HERE, SERVER-SIDE, from the stored answers and
      `offers.ts`. `qualify()` is the only implementation of §10's table and
      this is the only call to it that may reach the database. A route that
      arrived from the browser was already discarded by `lead-schema.ts`, so
      there is nothing to ignore by then — `routeSource` is "server" because
      nothing else can write it.

   2. THE PRICE CONTEXT IS FROZEN. `LandingLead.frozenPriceContext` is required
      for a reason the schema states plainly: "The sales team opens this row to
      have a conversation about a number he was quoted, so the number must be
      the one he saw and not the one the current config would compute."
      `buildFrozenPriceContext` records the server's own figures AND what the
      page said it displayed, with the comparison already made, so a stale tab
      or a tampered client is visible in the row rather than argued about
      later.

   3. BOTH OR NEITHER. The application and its delivery jobs are one
      transaction. A lead with no job would never be carried to the CRM and
      nobody would know; a job with no lead is a job that cannot be delivered.

   4. IDEMPOTENCY IS A DATABASE CONSTRAINT, NOT A CHECK. `submissionKey` is
      UNIQUE. The fast path reads an existing row and answers as if it had just
      written it; the race path lets Postgres refuse the second insert and then
      reads the winner. Either way: one row, one job, one lead id, one route.

      WHAT IDEMPOTENCY IS NOT (intake audit (d)): the key is a CLIENT-CHOSEN
      string, so answering a known key with the stored row made the key an
      unauthenticated capability — anybody holding it was answered as the
      applicant. The row is still answered, because a real retry must get its
      first answer, but every replay now also reports `contact_matches`: did
      this body carry the applicant's own contact details? The route refuses a
      replay that did not, and mints no booking session for any replay at all.
   ========================================================================= */

import { createHash, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/api-error";
import { findBand, landingStage, marketConfig, offerConfig } from "@/content/landing/offers";
import { PRIVACY_VERSION } from "@/content/landing/form";
import { qualify } from "./qualification";
import { LANDING_DESTINATIONS } from "./outbox";
import type { LandingLeadPayload } from "./lead-schema";
import type { LandingRoute, LandingRouteReason } from "./types";

/* ---------------------------------------------------------------------------
   THE FROZEN PRICE CONTEXT
   --------------------------------------------------------------------------- */

/** Stamped into every frozen context so a reader five releases from now knows
 *  which shape he is holding. Bump it when a field's MEANING changes, never
 *  silently. */
export const FROZEN_PRICE_CONTEXT_SCHEMA = "landing.frozen_price_context.v1";

export interface FrozenPriceContext {
  schema: typeof FROZEN_PRICE_CONTEXT_SCHEMA;
  frozen_at: string;
  offer: string;
  market: string;
  /** TRUE when this offer actually serves this market. False means there was no
   *  approved price list on the screen at all (`other`, on every offer by
   *  design), so nothing below is a quote — the route is manual_review/market
   *  and a human prices it. */
  market_served: boolean;
  /** THE SERVER'S OWN FIGURES, read from `offers.ts` at submission time. For an
   *  unserved market these are null, because there is no approved number. */
  currency: string | null;
  entry_threshold: number | null;
  basis: string | null;
  /** The band as the server resolved it — id, inclusive floor, exclusive
   *  ceiling. `resolved: false` means the id was not in this market's ladder;
   *  `unknown` means he chose "still deciding". */
  budget_band: { id: string; resolved: boolean; min: number | null; max: number | null };
  price_seen: boolean;
  /** The version stamps the SERVER is running, beside the ones the page
   *  reported, so "he saw the old price table" is a fact in the row. */
  server_versions: {
    offer_version: string;
    copy_version: string;
    form_version: string;
    privacy_version: string;
    stage: string;
  };
  /** WHAT THE PAGE SAID IT SHOWED HIM. Client-declared, labelled as such, and
   *  never used to overrule the server's figures. `price_strings` is the one
   *  fact only the browser has: the exact lines he read. */
  client_declared: {
    offer_version: string;
    copy_version: string;
    form_version: string;
    privacy_version: string;
    currency: string;
    entry_threshold: number | null;
    basis: string | null;
    price_strings: string[];
    price_strings_declared: boolean;
  };
  /** The comparisons, made once, here, so no screen has to make them again. */
  matches_server: {
    versions: boolean;
    currency: boolean;
    entry_threshold: boolean;
    basis: boolean;
  };
}

/** Build the immutable record of the price conversation. Reads `offers.ts` and
 *  the payload, nothing else; takes its clock as an argument so a test can
 *  assert the stamp. */
export function buildFrozenPriceContext(
  payload: LandingLeadPayload,
  now: Date = new Date(),
): FrozenPriceContext {
  const offer = offerConfig(payload.offer);
  const market = marketConfig(payload.offer, payload.market);
  const band = findBand(payload.offer, payload.market, payload.budget_band);
  const declared = payload.price_context;

  return {
    schema: FROZEN_PRICE_CONTEXT_SCHEMA,
    frozen_at: now.toISOString(),
    offer: payload.offer,
    market: payload.market,
    market_served: market !== undefined,
    currency: market?.currency ?? null,
    entry_threshold: market?.entryThreshold ?? null,
    basis: market?.basis ?? null,
    budget_band: {
      id: payload.budget_band,
      resolved: band !== undefined,
      min: band?.min ?? null,
      max: band?.max ?? null,
    },
    price_seen: payload.price_seen,
    server_versions: {
      offer_version: offer.offerVersion,
      copy_version: offer.copyVersion,
      form_version: offer.formVersion,
      privacy_version: PRIVACY_VERSION,
      stage: landingStage(),
    },
    client_declared: {
      offer_version: payload.offer_version,
      copy_version: payload.copy_version,
      form_version: payload.form_version,
      privacy_version: payload.privacy_version,
      currency: payload.currency,
      entry_threshold: declared.entry_threshold,
      basis: declared.basis,
      price_strings: declared.price_strings,
      price_strings_declared: declared.price_strings.length > 0,
    },
    matches_server: {
      versions:
        payload.offer_version === offer.offerVersion &&
        payload.copy_version === offer.copyVersion &&
        payload.form_version === offer.formVersion &&
        payload.privacy_version === PRIVACY_VERSION,
      /* An unserved market has no server figure to agree with, so `true` here
         would be a claim about nothing: these three read false unless the
         server actually published a number and the page quoted it. */
      currency: market !== undefined && payload.currency === market.currency,
      entry_threshold:
        market !== undefined && declared.entry_threshold === market.entryThreshold,
      basis: market !== undefined && declared.basis === market.basis,
    },
  };
}

/* ---------------------------------------------------------------------------
   THE SERVER'S DECISION
   --------------------------------------------------------------------------- */

export interface PreparedLandingLead {
  route: LandingRoute;
  reason: LandingRouteReason | null;
  frozen: FrozenPriceContext;
}

/** Recompute the route and freeze the price, from the validated payload alone.
 *  Pure apart from the clock — no database — so the test round can assert the
 *  server's answer against a hand-built payload and the route handler can hold
 *  the same two facts before it opens a transaction. */
export function prepareLandingLead(
  payload: LandingLeadPayload,
  now: Date = new Date(),
): PreparedLandingLead {
  const { route, reason } = qualify({
    offer: payload.offer,
    market: payload.market,
    need_detail: payload.need_detail,
    budget_band: payload.budget_band,
    timing: payload.timing,
    decision_role: payload.decision_role,
    decision_path: payload.decision_path,
    pilot_requested: payload.pilot_requested,
    pilot_fee_affordable: payload.pilot_fee_affordable,
  });
  return { route, reason, frozen: buildFrozenPriceContext(payload, now) };
}

/* ---------------------------------------------------------------------------
   THE WRITE
   --------------------------------------------------------------------------- */

export interface SavedLandingLead {
  lead_id: string;
  route: LandingRoute;
  reason: LandingRouteReason | null;
  /** TRUE when this submission key had already been saved, so the caller knows
   *  it is answering a retry with the first attempt's answer. Nothing about the
   *  response changes — same id, same route, same reason — which is the point
   *  (§11.1). */
  replayed: boolean;
  /** How many delivery jobs this application has. One per destination, created
   *  in the same transaction as the lead and never a second time. */
  delivery_jobs: number;
  /** ON A REPLAY: TRUE when the body that arrived carries the SAME contact
   *  details as the stored row — i.e. it is the original applicant retrying and
   *  not somebody who merely knows the key. Always true on a fresh insert,
   *  where the body IS the row.
   *
   *  WHY IT EXISTS (intake audit (d)): the submission key is a client-chosen
   *  string and the only thing standing between it and the stored row, so a
   *  known key used to be enough to make the route mint a fresh booking
   *  session — and exchanging that session discloses the applicant's name and
   *  e-mail. Matching the contact closes that completely: to be answered as the
   *  applicant you must already hold the data the answer could disclose.
   *
   *  The contact VALUES never leave this module; only this boolean does. */
  contact_matches: boolean;
}

/* ---------------------------------------------------------------------------
   IS THIS REPLAY THE APPLICANT? (intake audit (d))
   --------------------------------------------------------------------------- */

/** The contact fields, normalized the one way, hashed to a fixed-width digest
 *  so the comparison can be constant-time and so nothing legible is held
 *  beyond the call. The row stores values this same schema already trimmed, so
 *  a genuine retry of the same body digests identically.
 *
 *  E-mail is lower-cased because an address is case-insensitive in its domain
 *  and in practice in its mailbox; nothing else is case-folded, because
 *  "Marzouk Mills" and "marzouk mills" are the same company and a retry sends
 *  the string it sent before either way. */
function contactDigest(contact: {
  name: string;
  company: string;
  company_link: string | null;
  whatsapp: string;
  email: string | null;
}): Buffer {
  const parts = [
    contact.name.trim(),
    contact.company.trim(),
    (contact.company_link ?? "").trim(),
    contact.whatsapp.trim(),
    (contact.email ?? "").trim().toLowerCase(),
  ];
  return createHash("sha256").update(parts.join("\u0000")).digest();
}

/** Constant-time digest comparison, so the endpoint does not leak how much of
 *  a guessed contact was right through its response time. */
function digestsMatch(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The thrown error for a failed write. §11.7: "If storage fails, return a real
 *  retryable error. Do not show success" — 503 is that error, and the caller
 *  must not convert it into anything cheerier. */
export const STORAGE_FAILURE_STATUS = 503;

function isUniqueViolation(err: unknown): boolean {
  return (
    err !== null &&
    typeof err === "object" &&
    "code" in err &&
    (err as { code?: unknown }).code === "P2002"
  );
}

/**
 * Persist one application and its delivery jobs, or nothing at all.
 *
 * THE IDEMPOTENCY, in the order it actually happens:
 *
 *   1. FAST PATH — the key is already stored (a retried POST, a double tap, a
 *      re-POSTed form). The existing row is read back and answered with, and
 *      NOTHING is written: not a second lead, not a second job, not a changed
 *      route. The first attempt's decision stands, because that is the decision
 *      the visitor was already shown.
 *   2. INSERT — lead + one job per destination, in ONE interactive
 *      transaction. `nextAttemptAt` is now, so the first drain picks it up.
 *   3. RACE PATH — two requests carrying one key arrive together. Postgres
 *      blocks the second insert on the unique index and then refuses it
 *      (P2002); the whole transaction rolls back, so the loser wrote nothing at
 *      all, and it reads the winner's row and answers with that. One row, one
 *      job, one lead id.
 *
 * Anything else — a dead connection, a full disk — propagates as a 503
 * `ApiError`. There is no branch in this function that returns success without
 * a committed row.
 */
export async function saveLandingLead(
  payload: LandingLeadPayload,
  prepared: PreparedLandingLead,
): Promise<SavedLandingLead> {
  const existing = await readBySubmissionKey(payload.submission_key, payload.contact);
  if (existing !== null) return existing;

  try {
    const now = new Date();
    const leadId = await db.$transaction(async (tx) => {
      const lead = await tx.landingLead.create({
        data: {
          submissionKey: payload.submission_key,
          offer: payload.offer,
          offerVersion: payload.offer_version,
          copyVersion: payload.copy_version,
          formVersion: payload.form_version,
          privacyVersion: payload.privacy_version,
          market: payload.market,
          /* THE CURRENCY IS THE SERVER'S when the market is served, and falls
             back to the page's declaration only for a market with no approved
             price list (where the column still has to say something and the
             frozen context records `market_served: false` beside it). */
          currency:
            marketConfig(payload.offer, payload.market)?.currency ?? payload.currency,
          needDetail: payload.need_detail,
          needNote: payload.need_note,
          budgetBand: payload.budget_band,
          timing: payload.timing,
          decisionRole: payload.decision_role,
          decisionPath: payload.decision_path,
          priceSeen: payload.price_seen,
          interest: payload.interest,
          pilotRequested: payload.pilot_requested,
          pilotFeeAffordable: payload.pilot_fee_affordable,
          name: payload.contact.name,
          company: payload.contact.company,
          companyLink: payload.contact.company_link,
          whatsapp: payload.contact.whatsapp,
          email: payload.contact.email,
          requestContact: payload.request_contact,
          marketingOptIn: payload.marketing_opt_in,
          route: prepared.route,
          routeReason: prepared.reason,
          /* The column's own default, written explicitly because it is the
             claim this file exists to be able to make. */
          routeSource: "server",
          frozenPriceContext: JSON.stringify(prepared.frozen),
          attribution: JSON.stringify(payload.attribution),
        },
        select: { id: true },
      });

      await tx.landingLeadDelivery.createMany({
        data: LANDING_DESTINATIONS.map((destination) => ({
          leadId: lead.id,
          destination,
          status: "pending",
          attempts: 0,
          nextAttemptAt: now,
        })),
      });

      return lead.id;
    });

    return {
      lead_id: leadId,
      route: prepared.route,
      reason: prepared.reason,
      replayed: false,
      delivery_jobs: LANDING_DESTINATIONS.length,
      /* A fresh insert: the body IS the row. */
      contact_matches: true,
    };
  } catch (err) {
    if (isUniqueViolation(err)) {
      const winner = await readBySubmissionKey(payload.submission_key, payload.contact);
      if (winner !== null) return winner;
      /* The key collided and yet no row can be read: a state this build has no
         honest answer for, so it is a retryable failure and NOT a success. */
      throw new ApiError(STORAGE_FAILURE_STATUS, "Could not save the application");
    }
    throw err;
  }
}

/** Read an application back by its submission key, in the shape a save
 *  returns. The route and reason come from the STORED ROW, never recomputed:
 *  a retry must get the answer the visitor was already given, even if the
 *  configuration changed between the two attempts.
 *
 *  `expectContact`, when given, is the contact block of the body that arrived.
 *  The stored contact is read, digested, compared in constant time and
 *  DISCARDED: the only thing that comes back out is `contact_matches`. Omit it
 *  and `contact_matches` is false — "not demonstrated" — which is the safe
 *  default for a caller that has nothing to prove with. */
export async function readBySubmissionKey(
  key: string,
  expectContact?: {
    name: string;
    company: string;
    company_link: string | null;
    whatsapp: string;
    email: string | null;
  },
): Promise<SavedLandingLead | null> {
  const row = await db.landingLead.findUnique({
    where: { submissionKey: key },
    select: {
      id: true,
      route: true,
      routeReason: true,
      /* Read ONLY to be hashed and compared below. Nothing here is returned,
         logged or put in a response. */
      name: true,
      company: true,
      companyLink: true,
      whatsapp: true,
      email: true,
      _count: { select: { deliveries: true } },
    },
  });
  if (row === null) return null;
  const matches =
    expectContact !== undefined &&
    digestsMatch(
      contactDigest({
        name: row.name,
        company: row.company,
        company_link: row.companyLink,
        whatsapp: row.whatsapp,
        email: row.email,
      }),
      contactDigest(expectContact),
    );
  return {
    lead_id: row.id,
    route: row.route as LandingRoute,
    reason: row.routeReason as LandingRouteReason | null,
    replayed: true,
    delivery_jobs: row._count.deliveries,
    contact_matches: matches,
  };
}
