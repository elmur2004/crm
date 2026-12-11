import { redirect } from "next/navigation";
import { narrowRoles, requireCompanyPage } from "@/lib/auth/page-guards";
import { crmEngineRole } from "@/lib/api/bsystems";
import { isCompanyAdmin } from "@/lib/auth/lead-scope";
import { crmHomeFor } from "@/lib/crm/nav";
import { CRM_COMPANIES, crmQuery, crmRolesFor } from "@/lib/crm/company";
import { parseRange } from "@/lib/dashboard/periods";
import { getLocale } from "@/lib/i18n/server";
import { DashboardBody, parseShow } from "@/components/dashboard/DashboardBody";

/* a page of Reports & Dashboards now (one way to each page) */
export const metadata = { title: "Dashboard — Reports & Dashboards" };

/* V2 §2.1 — admin Home; non-admins land on their CRM board.

   ADR-067 — one of the FOUR addresses both companies share, so it branches on
   the company before it does anything else. Both companies now render ONE
   body (components/dashboard — the dashboard upgrade), fed by one service call
   whose every lead predicate is the To-Do's wall. The B-Systems-only figures
   (agents, partners, milestones, Needs you) are produced only for the
   B-Systems admin, and are never queried under ByteForce.

   `?range=` is the period (This month by default); an unknown value renders
   the default rather than an error, so a stale link still opens.

   ADR-111 — ONE DASHBOARD. Whichever company's address it is opened under, an
   admin sees every company they ADMINISTER on one page (the same predicate,
   `isCompanyAdmin`, that guards each company here), and `?show=` narrows it to
   one of them. The guards below are unchanged: a reader who is not the admin
   of the company in the URL is still bounced before anything is computed. */

export default async function BSystemsHomePage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string; range?: string | string[]; show?: string | string[] }>;
}) {
  const params = await searchParams;
  const { user, company, companies } = await requireCompanyPage(params.company);
  const range = parseRange(params.range);
  const locale = await getLocale();
  /* ADR-111 — every company this reader administers, in the shell's order */
  const adminOf = CRM_COMPANIES.filter((c) => companies.includes(c) && isCompanyAdmin(user, c));
  const show = parseShow(params.show, adminOf);

  if (company === "byteforce") {
    /* Founder (2026-11-08, "assigned leads only") — the ByteForce dashboard
       shows COMPANY-WIDE figures, so it is the ByteForce ADMIN's, exactly as the
       B-Systems one is the B-Systems admin's. Every other teammate is sent to
       his board (his first menu item — it accepts him by construction). */
    if (!isCompanyAdmin(user, "byteforce")) {
      redirect(`${crmHomeFor(company, null)}${crmQuery(company)}`);
    }
    return (
      <DashboardBody
        shell="byteforce"
        companies={adminOf}
        show={show}
        scope={{ kind: "all" }}
        range={range}
        locale={locale}
        viewerName={user.name}
        showBackup={adminOf.includes("bsystems")}
      />
    );
  }

  /* ADR-051 + ADR-067 — under ByteForce the company itself proves
     `byteforce_staff` (companiesFor only reports a company a role carries), so
     the role narrowing below applies to the B-SYSTEMS branch: the same four
     pipeline roles this page always accepted, with the data-entry account still
     carved out of it and sent to its one destination.

     ADR-074 — only the admin gets here; everybody else is bounced to their own
     first destination, which by construction accepts that company and that
     role, so the bounce cannot ping-pong. (Homes for sales, agents and
     partners are the dashboard spec's Phase B, a founder decision — D9.) */
  narrowRoles({ user, company, companies }, ...crmRolesFor(company));
  const role = crmEngineRole(company, user);
  if (role !== "bsystems_admin") redirect(`${crmHomeFor(company, role)}${crmQuery(company)}`);

  return (
    <DashboardBody
      shell="bsystems"
      companies={adminOf}
      show={show}
      scope={{ kind: "all" }}
      range={range}
      locale={locale}
      viewerName={user.name}
      showBackup
    />
  );
}
