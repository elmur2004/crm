import { isCompanyAdmin, type RoleHolder } from "@/lib/auth/lead-scope";
import { apiBaseFor, leadHref } from "@/lib/crm/surface";
import { formatMsg, tFor, type Locale } from "@/lib/i18n/core";
import { leadCompany as m } from "@/lib/i18n/dict/crm";
import { companyNames } from "@/lib/i18n/dict/dashboard";
import { stageLabel } from "@/lib/i18n/dict/labels";
import type { Brand } from "@/lib/pipeline-engine/constants";
import { moveRefusal, otherCompany, twinsOf, type MoveRefusal } from "@/lib/services/lead-company";
import { LeadCompanyActions } from "./LeadCompanyActions";

/* ADR-113 — the server half of the lead page's company strip. Drawn ONLY for
   the account that administers both companies — the same predicate the API's
   wall (`requireAdminOfBothCompanies`) runs — because it names the other
   company's copy of the lead, and nobody else may see the other company's
   leads from here (ADR-067's lesson: the right rows leaving is not the same as
   the wrong rows never being asked for). Everybody else gets nothing, not even
   the twin link. */
export async function LeadCompanyPanel({
  viewer,
  lead,
  from,
  locale,
}: {
  viewer: RoleHolder;
  lead: {
    id: string;
    stage: string;
    archived: boolean;
    ownerType: string;
    source: string;
    partnerId: string | null;
    linkGroupId: string | null;
  };
  from: Brand;
  locale: Locale;
}) {
  if (!isCompanyAdmin(viewer, "bsystems") || !isCompanyAdmin(viewer, "byteforce")) return null;
  const t = tFor(locale);
  const to = otherCompany(from);
  const company = t(companyNames[to]);
  const twin = (await twinsOf(lead)).find((x) => x.brand === to) ?? null;
  const refusal = moveRefusal(lead, from, twin !== null);
  const NOTE: Partial<Record<MoveRefusal, string>> = {
    won: t(formatMsg(m.noMoveWon, { company })),
    external: t(formatMsg(m.noMoveExternal, { company })),
    archived: t(m.noMoveArchived),
  };
  return (
    <LeadCompanyActions
      postUrl={`${apiBaseFor(from)}/leads/${lead.id}/company`}
      company={company}
      twin={
        twin
          ? { href: leadHref(to, twin.id), name: twin.name, stage: stageLabel(locale, twin.stage), archived: twin.archived }
          : null
      }
      canMove={refusal === null}
      canCopy={!twin && !lead.archived}
      /* a twin link already explains itself; otherwise say why Move is absent */
      moveNote={refusal && refusal !== "twin_exists" ? (NOTE[refusal] ?? null) : null}
      confirmMove={t(formatMsg(m.confirmMove, { company }))}
      confirmCopy={t(formatMsg(m.confirmCopy, { company }))}
      moveLabel={t(formatMsg(m.moveTo, { company }))}
      copyLabel={t(formatMsg(m.copyTo, { company }))}
      alsoInLabel={t(formatMsg(m.alsoIn, { company }))}
    />
  );
}
