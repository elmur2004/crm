/* THE DETERMINISTIC QUALIFICATION ENGINE for the ByteForce landing pages.
   LANDING_BRIEF.md section 10, "Authoritative routing", is normative. Every row
   of it is implemented below, in order, and nothing else is.

   WHY THIS FILE IS PURE. The brief requires two callers to agree: the browser
   previews the outcome as the visitor answers, and the server recomputes it on
   submit and is authoritative ("The server recomputes the result. Client previews
   never unlock a verified booking state."). Two implementations of one rule drift
   - that is how a page shows "choose a time" to someone the server will later
   route to manual review. So there is ONE function, and it imports no database,
   no `next/headers`, no React and reads no environment variable. Same input, same
   answer, on both sides of the wire.

   WHY NO SCORING. The brief is explicit: "No automatic 70-point/100-point
   threshold system is layered over this logic." A score would let a strong budget
   buy its way past a missing decision maker, and would make the outcome
   unexplainable to the person who has to act on it. This is an ordered table of
   facts, and the FIRST fact that applies wins, so every outcome has exactly one
   honest reason.

   WHY THE ORDER IS THE SPECIFICATION. The order is not an implementation detail
   that a refactor may rearrange. It encodes who must not be told what:
     - service outranks everything, because a request we do not sell is not a
       budget conversation.
     - timing outranks budget, so a visitor who said "later" is NEVER told his
       budget is too low (acceptance check 16.6 asserts exactly that).
     - unknown budget outranks a decision-path problem, because "would not say"
       is the more useful thing for a reviewer to see first.
     - not_fit/budget is LAST, the only outcome that tells a person his money is
       short, and it is reached only when nothing else explains the answer. */

import { findBand, marketConfig, offerConfig, UNKNOWN_BAND_ID } from "@/content/landing/offers";
import type {
  LandingDecisionPath,
  LandingDecisionRole,
  LandingMarket,
  LandingOffer,
  LandingRoute,
  LandingRouteReason,
  LandingTiming,
} from "./types";

/** The answers the routing table reads, and only those. Contact details, consent
 *  flags, attribution and the version stamps are stored with the lead but have no
 *  say in the route - keeping them out of this type is what makes it impossible
 *  for a route to depend on a name or an email.
 *
 *  Every answer except `offer`, `market` and the two pilot flags is nullable
 *  because the client preview calls this on a half-filled form. A null answer is
 *  never treated as a favourable one. */
export interface QualificationInput {
  offer: LandingOffer;
  market: LandingMarket;
  need_detail: string | null;
  budget_band: string | null;
  timing: LandingTiming | null;
  decision_role: LandingDecisionRole | null;
  decision_path: LandingDecisionPath | null;
  /** True when the visitor arrived through the Pilot CTA or picked the Pilot
   *  interest. Content only - the other two offers have no Pilot. */
  pilot_requested: boolean;
  /** The separately asked question "is the one-off Pilot fee affordable?".
   *  Section 10: "Do not conflate a monthly budget answer with acceptance of a
   *  one-off Pilot fee." `null` means the question was not answered, which is
   *  not a yes. */
  pilot_fee_affordable: boolean | null;
}

/** The whole output. `reason` is null if and only if the route is `qualified`:
 *  there is no reason to record for a yes, and every no carries the single fact
 *  that produced it. */
export interface QualificationResult {
  route: LandingRoute;
  reason: LandingRouteReason | null;
}

/** NOT-NOW timings. The brief keeps `later` and `exploring` as separate answers
 *  because the sales team reads them differently, and routes them identically. */
const NOT_NOW_TIMINGS: readonly LandingTiming[] = ["later", "exploring"];

/** Can this person's answer carry a scope decision to the call?
 *
 *    decision_ready = owner/joint decision-maker
 *                     OR authorized representative with a confirmed decision path
 *
 *  - `owner` and `joint` are ready on their own; the decision path question is
 *    never even asked of them, so it is null on their records and must not be
 *    required here.
 *  - `representative` is ready once he has told us WHICH path the approval takes.
 *    Note that `internal_process_to_confirm` counts: a known internal process is
 *    an answer, and acceptance check 16.5 is explicit that "an authorized
 *    representative is not rejected solely for job title". What disqualifies him
 *    is silence about the path, not the shape of it.
 *  - `researching` is NEVER ready, at any budget, with any path. Someone
 *    gathering information for a decision that has not started cannot be sold a
 *    scope on a 30-minute call, and pretending otherwise wastes his time and
 *    ours. He goes to a human instead.
 *  - `null` (unanswered) is not ready. */
export function decisionReady(
  role: LandingDecisionRole | null,
  path: LandingDecisionPath | null,
): boolean {
  if (role === "owner" || role === "joint") return true;
  if (role === "representative") return path !== null;
  return false; // "researching", or no answer yet
}

/**
 * The normative routing table of LANDING_BRIEF.md section 10, in order:
 *
 *   1. no supported production need for this offer  -> not_fit / service
 *   2. else timing is later or exploring            -> later / timing
 *   3. else market is not an approved offer market  -> manual_review / market
 *   4. else band min >= entryThreshold AND ready    -> qualified / null
 *   5. else budget band is unknown                  -> manual_review / budget_unknown
 *   6. else decision path needs confirmation        -> manual_review / decision_path
 *   7. else content AND pilot asked AND affordable  -> manual_review / pilot_scope
 *   8. else                                         -> not_fit / budget
 *
 * Steps 5 and 6 are the brief's single "budget is unknown OR decision path needs
 * confirmation" branch, split so each outcome carries its own honest reason
 * rather than a shared one. Unknown budget wins when both are true.
 *
 * Total by construction: every path through this function returns, so there is
 * no input - including a hand-edited one from a tampered client - that throws or
 * falls through.
 */
export function qualify(input: QualificationInput): QualificationResult {
  const config = offerConfig(input.offer);

  /* 1. SERVICE. Outranks everything, including timing and market: if we do not
        sell what he is asking for, nothing else about his answer matters, and
        telling him his budget or his timing is the problem would be a lie. A
        null need is unsupported - we have not been told what he wants. */
  if (input.need_detail === null || !config.needs.includes(input.need_detail)) {
    return { route: "not_fit", reason: "service" };
  }

  /* 2. TIMING. Above the budget check on purpose (acceptance check 16.6): a
        visitor whose start date is months out must never be shown the
        budget-too-low copy. His budget answer today is a guess about a decision
        he has not made. */
  if (input.timing !== null && NOT_NOW_TIMINGS.includes(input.timing)) {
    return { route: "later", reason: "timing" };
  }

  /* 3. MARKET. No approved price list, currency or invoicing arrangement outside
        the offer's declared markets, so `other` - and any market this particular
        offer does not serve - goes to a human for a scope and currency review. */
  const market = marketConfig(input.offer, input.market);
  if (market === undefined) {
    return { route: "manual_review", reason: "market" };
  }

  /* The band is resolved against THIS offer and market only. An id that market
     never offered (a stale form, a tampered post, a renamed band) resolves to
     undefined and is handled with the same honesty as "unknown": we do not know
     this person's budget, so we do not guess it, and step 5 sends it to review.
     JUDGEMENT CALL: the brief's table does not name the unrecognised-id case;
     treating it as unknown is the only reading that neither auto-qualifies a
     forged value nor tells a real applicant his budget is too low. */
  const band = findBand(input.offer, input.market, input.budget_band);
  const budgetUnknown = band === undefined || band.id === UNKNOWN_BAND_ID;
  const ready = decisionReady(input.decision_role, input.decision_path);

  /* 4. QUALIFIED. The band's INCLUSIVE floor must reach the entry threshold, and
        the person must be able to decide. Both, or it is not an instant booking.
        `unknown` has min -1 and can never clear this. */
  if (!budgetUnknown && band.min >= market.entryThreshold && ready) {
    return { route: "qualified", reason: null };
  }

  /* 5. BUDGET UNKNOWN. Wins over step 6 when both are true: "would not say" is
        the first thing a reviewer needs to know, and it is the question he will
        open the call with. */
  if (budgetUnknown) {
    return { route: "manual_review", reason: "budget_unknown" };
  }

  /* 6. DECISION PATH. He named a real budget but cannot (yet) carry the
        decision - a representative who has not told us how approval happens, or
        someone still researching. A human picks this up; it is not a rejection
        and it is certainly not a budget problem. */
  if (!ready) {
    return { route: "manual_review", reason: "decision_path" };
  }

  /* 7. PILOT SCOPE. Content only. He is below the monthly entry threshold, but he
        asked about the Pilot AND said the one-off Pilot fee is affordable - two
        different questions, deliberately kept apart (section 10). That is a real
        conversation about a real paid first step, so it goes to a human rather
        than being closed as "budget too low". A null answer to the affordability
        question is not a yes. */
  if (input.offer === "content" && input.pilot_requested && input.pilot_fee_affordable === true) {
    return { route: "manual_review", reason: "pilot_scope" };
  }

  /* 8. BUDGET. The last row, and the only one that tells a person his money is
        short. Reached only when the need is supported, the timing is now, the
        market is approved, he can decide, he named a band, that band's floor is
        below the entry threshold, and no Pilot path applies. */
  return { route: "not_fit", reason: "budget" };
}
