import Link from "next/link";
import { narrowRoles, requireCompanyPage } from "@/lib/auth/page-guards";
import { leadScopeFor } from "@/lib/auth/lead-scope";
import { crmRolesFor } from "@/lib/crm/company";
import { apiBaseFor, leadHref } from "@/lib/crm/surface";
import { formatCairoDate } from "@/lib/datetime";
import { formatMsg, tFor } from "@/lib/i18n/core";
import { getLocale } from "@/lib/i18n/server";
import { archivePage as m, common, leadsFilters as lf } from "@/lib/i18n/dict/crm";
import { ARCHIVE_PAGE_ROWS, listArchivedLeads } from "@/lib/services/archive";
import { ArchiveButton } from "@/components/shared/ArchiveButton";
import { StageBadge } from "@/components/shared/StageBadge";
import { stageKey } from "@/components/bsystems/stageColors";

export const metadata = { title: "Archive — CRM" };

/* ============================================================================
   ADR-112 — THE ARCHIVE, a page of its own in each CRM's menu. Founder
   (2026-12-11): "add an archive button and archive it in itself for [leads]".

   One of the shared addresses (ADR-067): `?company=` says which CRM's archive
   this is, and the guard is the board's own — `requireCompanyPage`, narrowed
   to the roles that work leads in that company (`crmRolesFor`), so exactly the
   people who can press Archive on a lead can come here and press Unarchive.
   The data-entry account (ADR-051) has no board and no archive.

   The rows are the To-Do's wall (lib/services/archive.ts): the company admin
   sees every archived lead of the company, everybody else the ones they own.
   Unarchive is the lead page's own button, posting to the company's own
   namespace — the brand of a write is always the route's (ADR-067).
   ========================================================================== */

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string; q?: string | string[] }>;
}) {
  const params = await searchParams;
  const page = await requireCompanyPage(params.company);
  /* ADR-067 — under ByteForce the company itself proves `byteforce_staff`
     (companiesFor only reports a company a role carries); under B-Systems the
     page narrows to the four pipeline roles, carving out data entry */
  const { user, company } =
    page.company === "byteforce" ? page : narrowRoles(page, ...crmRolesFor(page.company));
  const search = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() ?? "";
  const locale = await getLocale();
  const t = tFor(locale);
  const { rows, total } = await listArchivedLeads(company, leadScopeFor(user, company), { search });

  return (
    <div className="space-y-6" data-archive={company}>
      <div className="page-head">
        <div>
          <p className="u-eyebrow">{t(m.eyebrow)}</p>
          <h1 className="u-h1">{t(m.title)}</h1>
          <p className="u-muted">{t(m.sub)}</p>
        </div>
      </div>

      <form method="get" action="/b-systems/archive" className="archive-search flex flex-wrap items-end gap-3" role="search">
        <input type="hidden" name="company" value={company} />
        <label className="filter-section">
          <span className="filter-section-label">{t(lf.search)}</span>
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder={t(lf.searchPlaceholder)}
            className="field-input"
          />
        </label>
        <button type="submit" className="btn-primary btn--sm">
          {t(lf.search)}
        </button>
        {search ? (
          <Link href={`/b-systems/archive?company=${company}`} className="filter-reset">
            {t(lf.clear)}
          </Link>
        ) : null}
      </form>

      {rows.length === 0 ? (
        <p className={search ? "empty empty--search" : "empty"}>{search ? t(m.noMatches) : t(m.empty)}</p>
      ) : (
        <>
          <p className="u-muted" data-archive-count={total}>
            {t(formatMsg(m.count, { n: String(total) }))}
            {total > rows.length
              ? ` · ${t(formatMsg(m.showingFirst, { shown: String(ARCHIVE_PAGE_ROWS), total: String(total) }))}`
              : ""}
          </p>
          <div className="card card--flush0">
            <div className="table-scroll">
              <table className="table table--wrap">
                <thead>
                  <tr>
                    <th>{t(common.name)}</th>
                    <th>{t(common.number)}</th>
                    <th>{t(common.company)}</th>
                    <th>{t(common.owner)}</th>
                    <th>{t(common.stage)}</th>
                    <th>{t(m.archivedOn)}</th>
                    <th>
                      <span className="sr-only">{t(m.title)}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((lead) => (
                    <tr key={lead.id} data-stage-key={stageKey(lead.stage)} data-archived-lead={lead.name}>
                      <td>
                        <Link href={leadHref(company, lead.id)} className="td-title">
                          {lead.name}
                        </Link>
                      </td>
                      <td className="td-mono">{lead.number}</td>
                      <td>{lead.companyName ?? "—"}</td>
                      <td>{lead.owner ?? "—"}</td>
                      <td>
                        <StageBadge stage={lead.stage} />
                      </td>
                      <td className="td-nowrap">
                        {lead.archivedAt ? formatCairoDate(lead.archivedAt, locale) : "—"}
                      </td>
                      <td className="td-nowrap">
                        <ArchiveButton postUrl={`${apiBaseFor(company)}/leads/${lead.id}/archive`} archived />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
