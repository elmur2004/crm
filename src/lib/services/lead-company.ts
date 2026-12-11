import { db } from "@/lib/db";
import type { Prisma } from "../../../generated/prisma/client";
import type { Brand, OwnerType } from "@/lib/pipeline-engine/constants";
import { configForBrand } from "@/lib/pipeline-engine/configs/for-brand";
import { ApiError } from "@/lib/api-error";
import { writeLog, type Actor } from "./activity";
import { createLead, getLead, resolveAssignee } from "./leads";
import { invalidateUndo } from "./undo";

/* ============================================================================
   ADR-113 — ONE LEAD, EITHER COMPANY, OR BOTH. Founder (2026-12-11):

     "I also need to add a button to switch [a lead] from bsystems to Bytforce.
      So maybe it came from Bytforce and then it closed the deal regarding
      bsystems, or the other way around, or both deals. So I need to be able to
      close a lead in both systems without needing to double entry the lead. So
      the flow should be switch from bsystems to Bytforce, switch from Bytforce
      to bsystems, or keep both in some shape or form."

   Two actions, from the lead page, for the one person who administers BOTH
   companies (the routes' wall — moving a lead out of a company's book is a
   decision about two books at once):

   MOVE — the SAME row changes company. Everything attached to it goes with it
   (follow-ups, meetings, proposals, comments, lost / postpone records), and its
   history stays its history: one lead, one id, now in the other CRM.
     · its stage is kept when the other pipeline has it; otherwise it lands on
       the nearest EARLIER stage the other pipeline does have (B-Systems'
       Negotiation → ByteForce's Sending Proposals) — it never jumps ahead;
     · its owner is kept when that person can own a lead in the other company
       (the Assign button's own rule, `resolveAssignee`); otherwise it waits
       UNASSIGNED for that company's admin — never silently handed to someone;
     · a SalesRep card is per company, so it is cleared;
     · REFUSED for a won lead (the two companies record a win in different
       tables — ADR-089 — so the deal stays where it was won; "Also open" is
       how the other company starts its own), for an archived lead (ADR-043:
       unarchive first), for a lead an agent or partner owns or a partner
       referred (their book and their commission are B-Systems'; "Also open"
       keeps it theirs), and when the other company already has its twin.
     · not undoable (the stage it may have been lowered from is not kept), so
       it retires the actor's pending Undo — ADR-045's honesty rule.
     · it is not a pipeline transition (no engine row in SPEC §10 moves a lead
       between companies), so it logs `action: "update"`, never `stage_change`.

   ALSO OPEN (keep both) — a second lead in the other company with the same
   contact details, typed once: its own pipeline from New, its own owner (the
   same rule as Move), its own won deal. The two are linked (`linkGroupId`), so
   each page shows the other. Done again, it opens the existing twin instead of
   making a third. The twin is a DIRECT lead: a partner's referral and its
   commission stay on the original. Like Move it is not undoable (it writes to
   two companies' books at once), so it retires the actor's pending Undo too.

   RACES. Both actions read the lead, decide, and then write — so the write
   re-checks. Move updates only a row that is still what was judged (same
   company, stage, owner, not archived, no partner), and both actions take the
   ORIGINAL lead's row lock first and only then look for a twin: two clicks at
   once queue on that lock, and the second sees what the first made.
   ========================================================================== */

export type CompanyAction = "move" | "copy";

export function otherCompany(brand: Brand): Brand {
  return brand === "bsystems" ? "byteforce" : "bsystems";
}

/** The stage a lead lands on in `to`: its own when `to` has it, else the
    nearest EARLIER stage of `from`'s order that `to` has — never a jump ahead.
    Pure, exported for its tests. */
export function stageInCompany(stage: string, from: Brand, to: Brand): string {
  const target = configForBrand(to).stages;
  if (target.includes(stage)) return stage;
  const order = configForBrand(from).stages;
  for (let i = order.indexOf(stage) - 1; i >= 0; i--) {
    if (target.includes(order[i]!)) return order[i]!;
  }
  return configForBrand(to).intakeStage;
}

/** Why this lead may not be MOVED, or null when it may. Pure — the lead page
    asks it to decide whether to offer the button, and the service asks it again
    inside the write, so the two can never disagree. */
export type MoveRefusal = "won" | "archived" | "external" | "twin_exists";

export function moveRefusal(
  lead: { stage: string; archived: boolean; ownerType: string; source: string; partnerId: string | null },
  from: Brand,
  twinInTarget: boolean,
): MoveRefusal | null {
  if (lead.archived) return "archived";
  if (lead.stage === configForBrand(from).wonStage) return "won";
  if (lead.ownerType === "agent" || lead.ownerType === "partner" || lead.source === "partner" || lead.partnerId) {
    return "external";
  }
  if (twinInTarget) return "twin_exists";
  return null;
}

const REFUSAL_TEXT: Record<MoveRefusal, string> = {
  won: "A won lead stays in the company that won it — use Also open to start a deal in the other company",
  archived: "Unarchive this lead first",
  external: "An agent's or a partner's lead stays theirs — use Also open to work it in the other company too",
  twin_exists: "This lead is already open in the other company — open it there",
};

export interface TwinLead {
  id: string;
  brand: Brand;
  name: string;
  stage: string;
  archived: boolean;
}

/** The other leads of this lead's link group (its twins in the other company). */
export async function twinsOf(lead: { id: string; linkGroupId: string | null }): Promise<TwinLead[]> {
  if (!lead.linkGroupId) return [];
  const rows = await db.lead.findMany({
    where: { linkGroupId: lead.linkGroupId, id: { not: lead.id } },
    select: { id: true, brand: true, name: true, stage: true, archived: true },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((r) => ({ ...r, brand: r.brand as Brand }));
}

/** Who owns the lead in `to`: the same account when it can own a lead there
    (the Assign button's own refusals), else nobody — that company's admin
    decides. Runs inside the caller's transaction. */
async function ownerIn(
  tx: Prisma.TransactionClient,
  to: Brand,
  ownerUserId: string | null,
): Promise<{ ownerUserId: string | null; ownerType: OwnerType }> {
  if (ownerUserId) {
    try {
      const target = await resolveAssignee(to, ownerUserId, tx);
      /* ByteForce has no buckets (resolveAssignee keeps the lead's own), so a
         lead arriving there is plainly internal */
      const ownerType = to === "byteforce" ? "internal" : target.ownerType({ ownerType: "internal" });
      return { ownerUserId: target.id, ownerType: ownerType as OwnerType };
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
    }
  }
  return { ownerUserId: null, ownerType: "internal" };
}

const CHANGED_MEANWHILE = "This lead changed while you were moving it — reload the page and try again";

/** Is there already a lead of this link group in `to`? Asked INSIDE the
    transaction, after the original's row lock is held (see RACES above). */
async function twinIn(tx: Prisma.TransactionClient, leadId: string, to: Brand): Promise<{ id: string } | null> {
  const row = await tx.lead.findUnique({ where: { id: leadId }, select: { linkGroupId: true } });
  if (!row?.linkGroupId) return null;
  return tx.lead.findFirst({
    where: { linkGroupId: row.linkGroupId, brand: to, id: { not: leadId } },
    select: { id: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function moveLeadToCompany(from: Brand, leadId: string, actor: Actor) {
  const to = otherCompany(from);
  const lead = await getLead(from, leadId);
  const twins = await twinsOf(lead);
  const refusal = moveRefusal(lead, from, twins.some((t) => t.brand === to));
  if (refusal) throw new ApiError(refusal === "archived" ? 400 : 409, REFUSAL_TEXT[refusal]);
  const stage = stageInCompany(lead.stage, from, to);

  return db.$transaction(async (tx) => {
    const owner = await ownerIn(tx, to, lead.ownerUserId);
    /* only the row that was judged above: still this company's, at the same
       stage, with the same owner, not archived, not a partner's (RACES) */
    const { count } = await tx.lead.updateMany({
      where: {
        id: lead.id,
        brand: from,
        stage: lead.stage,
        archived: false,
        ownerUserId: lead.ownerUserId,
        ownerType: lead.ownerType,
        partnerId: null,
      },
      data: { brand: to, stage, ...owner, salesRepId: null },
    });
    if (count === 0) throw new ApiError(409, CHANGED_MEANWHILE);
    /* an Also open that committed while this one waited for the row lock */
    if (await twinIn(tx, lead.id, to)) throw new ApiError(409, REFUSAL_TEXT.twin_exists);
    /* a follow-up's SalesRep card belongs to the company it was made in */
    await tx.followUp.updateMany({
      where: { leadId: lead.id, ownerSalesRepId: { not: null } },
      data: { ownerSalesRepId: null },
    });
    await writeLog(tx, {
      entityType: "lead",
      entityId: lead.id,
      actor,
      action: "update",
      fromStage: stage === lead.stage ? null : lead.stage,
      toStage: stage === lead.stage ? null : stage,
      trigger: `moved_to_${to}`,
    });
    await invalidateUndo(tx, actor);
    return { id: lead.id, brand: to, stage, ownerKept: owner.ownerUserId !== null };
  });
}

export async function copyLeadToCompany(from: Brand, leadId: string, actor: Actor) {
  const to = otherCompany(from);
  const lead = await getLead(from, leadId);
  if (lead.archived) throw new ApiError(400, "Unarchive this lead first");
  const existing = (await twinsOf(lead)).find((t) => t.brand === to);
  if (existing) return { id: existing.id, brand: to, existing: true };

  const group = lead.linkGroupId ?? lead.id;
  return db.$transaction(async (tx) => {
    /* the original's row lock FIRST (still this company's, not archived),
       then the twin check — a second click queues here (RACES) */
    const { count } = await tx.lead.updateMany({
      where: { id: lead.id, brand: from, archived: false },
      data: { linkGroupId: group },
    });
    if (count === 0) throw new ApiError(409, "This lead changed meanwhile — reload the page and try again");
    const twin = await twinIn(tx, lead.id, to);
    if (twin) return { id: twin.id, brand: to, existing: true };

    const owner = await ownerIn(tx, to, lead.ownerUserId);
    const copy = await createLead(
      to,
      {
        name: lead.name,
        number: lead.number,
        email: lead.email ?? undefined,
        type: lead.type,
        description: lead.description ?? undefined,
        position: lead.position ?? undefined,
        companyName: lead.companyName ?? undefined,
        industry: lead.industry ?? undefined,
        requirements: lead.requirements ?? undefined,
      } as Parameters<typeof createLead>[1],
      actor,
      {
        tx,
        ownerType: owner.ownerType,
        ownerUserId: owner.ownerUserId ?? undefined,
        trigger: `copied_from_${from}`,
        linkGroupId: group,
        undoable: false,
      },
    );
    await writeLog(tx, {
      entityType: "lead",
      entityId: lead.id,
      actor,
      action: "update",
      trigger: `copied_to_${to}`,
    });
    await invalidateUndo(tx, actor);
    return { id: copy.id, brand: to, existing: false };
  });
}
