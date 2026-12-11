import { z } from "zod";
import { handleRoute, requireAdminOfBothCompanies } from "@/lib/auth/guards";
import type { Brand } from "@/lib/pipeline-engine/constants";
import { leadHref } from "@/lib/crm/surface";
import { copyLeadToCompany, moveLeadToCompany } from "@/lib/services/lead-company";

/* ADR-113 — the one handler behind both companies' `…/leads/[id]/company`
   routes. The SOURCE company is the route's (ADR-067: the brand of a write is
   never client input), and the destination is the other one — so the body
   carries only what to do. The wall is `requireAdminOfBothCompanies`: a move is
   a decision about two books at once. */
const bodySchema = z.object({ action: z.enum(["move", "copy"]) });

export function leadCompanyRoute(from: Brand) {
  return handleRoute(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
    const { id } = await ctx.params;
    const user = await requireAdminOfBothCompanies();
    const { action } = bodySchema.parse(await req.json());
    const actor = { id: user.id, label: user.name };
    const result =
      action === "move"
        ? await moveLeadToCompany(from, id, actor)
        : await copyLeadToCompany(from, id, actor);
    return Response.json({ ok: true, ...result, href: leadHref(result.brand, result.id) });
  });
}
