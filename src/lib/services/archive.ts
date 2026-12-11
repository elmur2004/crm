import { db } from "@/lib/db";
import type { Brand } from "@/lib/pipeline-engine/constants";
import { leadSearchWhere } from "./lead-search";
import { leadScopeWhere, ownerNameOf, type TodoScope } from "./todo";

/* ============================================================================
   ADR-112 — THE ARCHIVE, A PAGE OF ITS OWN. Founder (2026-12-11): "I also need
   to add an archive button and archive it in itself for [leads]".

   Archiving has existed since ADR-043 (a soft-hide flag, restorable), but the
   way back was a view hidden inside another screen — the B-Systems Leads
   table's "Archived" select (admin only) and, for ByteForce, a tab inside each
   owner's drill-down. A rep who archived their own lead had no screen that
   listed it at all. This is that screen: every archived lead the reader may
   see, newest-archived first, each with its Unarchive button.

   THE WALL is the To-Do's own: `leadScopeWhere` — the company admin sees all
   of the company's archived leads, everybody else only the ones they OWN
   (assigned leads only, 2026-11-08). The same people who can press Archive on
   a lead (requireLeadAccess) can see it here and press Unarchive.
   ========================================================================== */

/** How many rows the page lists before asking for a narrower search. */
export const ARCHIVE_PAGE_ROWS = 200;

export interface ArchivedLeadRow {
  id: string;
  name: string;
  companyName: string | null;
  number: string;
  stage: string;
  owner: string | null;
  archivedAt: Date | null;
}

export async function listArchivedLeads(
  brand: Brand,
  scope: TodoScope,
  opts: { search?: string } = {},
): Promise<{ rows: ArchivedLeadRow[]; total: number }> {
  const where = { ...leadScopeWhere(brand, scope), archived: true, ...leadSearchWhere(opts.search) };
  const [rows, total] = await Promise.all([
    db.lead.findMany({
      where,
      /* newest-archived first; a lead archived before archivedAt existed sorts last */
      orderBy: [{ archivedAt: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }],
      take: ARCHIVE_PAGE_ROWS,
      select: {
        id: true,
        name: true,
        companyName: true,
        number: true,
        stage: true,
        archivedAt: true,
        owner: { select: { name: true } },
        salesRep: { select: { name: true } },
        partner: { select: { companyName: true } },
      },
    }),
    db.lead.count({ where }),
  ]);
  return {
    rows: rows.map((l) => ({
      id: l.id,
      name: l.name,
      companyName: l.companyName,
      number: l.number,
      stage: l.stage,
      owner: ownerNameOf(l),
      archivedAt: l.archivedAt,
    })),
    total,
  };
}
