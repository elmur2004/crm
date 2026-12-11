import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/shared/BrandLogo";
import {
  CrmAppName,
  CrmShellBell,
  CrmShellNav,
  type PerCompany,
} from "@/components/shared/CrmShellNav";
import { ImpersonationBar } from "@/components/shared/ImpersonationBar";
import { AppGround } from "@/components/shared/AppGround";
import { RoutePending } from "@/components/shared/RoutePending";
import { LauncherHomeLink } from "@/components/launcher/LauncherHomeLink";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { UndoControl } from "@/components/shared/UndoControl";
import { logout } from "@/lib/auth/actions";
import { landingFor } from "@/lib/auth/landing";
import { requirePageRole } from "@/lib/auth/page-guards";
import { bsRoleOrNull } from "@/lib/api/bsystems";
import { CRM_ROLES, companiesFor, defaultCompanyFor } from "@/lib/crm/company";
import { crmAppNameFor, crmNavFor, partnersNavFor } from "@/lib/crm/nav";
import { reportsFor } from "@/lib/launcher/apps";
import { tFor, type Msg } from "@/lib/i18n/core";
import { getLocale } from "@/lib/i18n/server";
import { nav, roles } from "@/lib/i18n/dict/crm";
import { launcher } from "@/lib/i18n/dict/launcher";
import { regRoleBadges } from "@/lib/i18n/dict/admin";

/* V2 §2 — ONE role-aware B-Systems app. Chrome per the approved prototype
   (spec §2.1): dark indigo header for admin + internal sales; agents/partners
   keep the deep-navy external identity (data-shell="external", spec R8).
   Guards stay server-side — the nav only mirrors them.

   ADR-067 — and it is now the ONE shell for BOTH companies. The founder:
   "I don't need [the whole ByteForce interface]. I don't want it. I just want
   the b systems CRM. I can have a switch button between b systems and byte
   force, and the entire boards change accordingly."

   So switching company changes the DATA and never the skin: same header, same
   mark, same colours, same data-brand="bsystems" on <html>. That retires the
   ByteForce-branded app shell from the product — a real consequence of what he
   asked for, recorded in ADR-067 and flagged for his confirmation in PROGRESS,
   because SPEC section 4 still calls App A the ByteForce-branded app. The
   ByteForce TOKENS are untouched and still in use by the accounting module's
   per-company scope; it is one shell that retired, not a brand.

   This layout can enforce only "does this account hold ANY company" — a server
   layout can read neither searchParams nor the pathname. The per-company wall
   is requireCompanyPage / requireCompanySection in every page, swept by
   page-company-guards.integration.test so a page cannot quietly skip it.

   ONE WAY TO EACH PAGE (founder: "there is multiple ways to get to each page
   there should be one way each for each page to get to"). This shell hosts
   six launcher apps — ByteForce CRM, B-Systems CRM, Partners & Agents, the
   To-Do, the Reports pages and Users (2026-11-08) — and the header carries the menu of the one on
   screen (CrmShellNav), named in words beside the mark (CrmAppName). Gone, by
   his answers: the company switch ("two CRM icons, no switch"), the module
   switcher and its phone bar (the launcher is the one way between apps), and
   the logo link (the grid icon is the one way back to the launcher). The
   cross-company SEARCH hop (ADR-085) stays: it is automatic, not a menu.
   ADR-103 (2026-11-14) took Users OUT of this shell — the founder: "separate
   it, just put the users … in a different app" — so it hosts five now, and
   /users wears the launcher's own bar instead of this header. */

const ROLE_LABELS: Record<string, Msg> = roles;

export default async function BSystemsAppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requirePageRole("/login", ...CRM_ROLES);
  const locale = await getLocale();
  const t = tFor(locale);
  /* the TOTAL helper: bsRoleOf THROWS for a ByteForce-only account, and this
     is a LAYOUT — a throw here would 500 the whole app for the teammate whose
     own CRM it is supposed to be rendering (ADR-067) */
  const role = bsRoleOrNull(user);
  const companies = companiesFor(user.roles);
  const fallback = defaultCompanyFor(user.roles);
  /* belt: requirePageRole already refused an account holding none of the six
     CRM roles. Fail closed rather than render a shell with no company. */
  if (!fallback) redirect(landingFor(user.roles));

  const external = role === "bsystems_agent" || role === "bsystems_partner";
  const initials = user.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  /* Everything company-shaped is decided HERE, on the server, from the live
     roles — one entry per company this account actually holds. The client
     chrome only picks between what it was handed, so a company he does not
     hold has no nav, no home and no bell to render. */
  const navs: PerCompany<Array<{ href: string; label: string }>> = {};
  const crmNames: PerCompany<string> = {};
  const bells: PerCompany<{ apiBase: string; leadPathBase: string; leadQuery: string }> = {};
  for (const company of companies) {
    navs[company] = crmNavFor(company, role).map((item) => ({
      href: item.href,
      label: t(item.label),
    }));
    crmNames[company] = t(crmAppNameFor("crm", company));
  }
  /* Partners & Agents — its own launcher app, B-Systems admin only; empty for
     every other role (its four pages are admin-only, so a link would bounce) */
  const partners = partnersNavFor(role).map((item) => ({ href: item.href, label: t(item.label) }));
  /* ADR-111 — the Reports & Dashboards menu: the launcher's own list (the
     same function the tile reads), so the header offers exactly the pages
     this account can open — Dashboard · Daily report */
  const reports = reportsFor(user).map((entry) => ({ href: entry.href, label: t(entry.label) }));
  if (companies.includes("bsystems") && role !== "bsystems_data_entry") {
    /* ADR-051: a data-entry account receives no notifications and is not
       granted the notifications endpoint — a bell that can only ever poll a
       403 is worse than no bell. */
    bells.bsystems = {
      apiBase: "/api/b-systems",
      leadPathBase: "/b-systems/crm/lead",
      leadQuery: "?company=bsystems",
    };
  }
  if (companies.includes("byteforce")) {
    bells.byteforce = {
      apiBase: "/api/byteforce",
      leadPathBase: "/b-systems/leads/lead",
      leadQuery: "?company=byteforce",
    };
  }
  /* ADR-074 — the bell is CHROME, and chrome belongs to the shell that draws
     it: a notification feed is per-app, never platform-wide. */

  const roleLabel = role
    ? (ROLE_LABELS[role] ? t(ROLE_LABELS[role]!) : null)
    : /* a ByteForce-only teammate has no B-Systems role to print; reuse the
         label the Registrations screen already gives him rather than invent
         a new string */
      t(regRoleBadges.byteforce_staff!);

  return (
    <>
      {/* the ambient ground behind every CRM screen (glass.css): <body>'s
          own background is the canvas, so a z-index:-1 layer sits between
          the canvas and the content */}
      <AppGround />
      <ImpersonationBar />
      <header className="app-header" data-shell={external ? "external" : undefined}>
        {/* the ONE way back to the launcher, which is the one way between apps */}
        <LauncherHomeLink locale={locale} />
        {/* founder: the REAL B-Systems mark — a plain mark now, not a link (the
            grid icon is the way back) — and the NAME of the app on screen */}
        <div className="app-mark app-mark--named flex items-center gap-3">
          <BrandLogo brand="bsystems" variant="mark" height={40} />
          <CrmAppName
            names={{
              crm: crmNames,
              partners: t(launcher.partners),
              todo: t(launcher.todo),
              reports: t(launcher.reports),
            }}
            fallback={fallback}
          />
        </div>
        <CrmShellNav
          navs={navs}
          partners={partners}
          reports={reports}
          fallback={fallback}
          /* The sheet carries the header controls whose header twin is hidden
             at <=820px (LanguageToggle, ThemeToggle, Log out — see
             design-system.css). */
          extras={
            <>
              <LanguageToggle />
              <ThemeToggle />
              <form action={logout.bind(null, "/login")}>
                <button type="submit" className="nav-item">
                  {t(nav.logOut)}
                </button>
              </form>
            </>
          }
        />
        <div className="user">
          <LanguageToggle />
          <ThemeToggle compact />
          <CrmShellBell bases={bells} fallback={fallback} />
          <span className="user-avatar" aria-hidden>
            {initials}
          </span>
          <span className="user-meta">
            <span className="user-name block">{user.name}</span>
            <span className="user-role block">{roleLabel}</span>
          </span>
          <form action={logout.bind(null, "/login")}>
            <button type="submit" className="nav-item" title={user.name}>
              {t(nav.logOut)}
            </button>
          </form>
        </div>
      </header>
      {/* ADR-056: the full-width query container the board measures itself
          against. 50cqw is the content width EXCLUDING the scrollbar —
          the quantity 50vw cannot express — so the full-bleed board is
          pixel-exact at every browser zoom. Drop this wrapper and the
          board silently falls back to the old vw arithmetic. */}
      <div className="shell-body">
        <main className="page max-w-7xl mx-auto w-full">
          {/* the instant skeleton on a click to another screen (client
              navigations only — the server still renders the whole page) */}
          <RoutePending>{children}</RoutePending>
        </main>
      </div>
      <UndoControl userId={user.id} />
    </>
  );
}
