import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import type { Brand } from "@/lib/pipeline-engine/constants";
import type { CrmSurface } from "@/lib/crm/surface";
import { oneValue, type CrmCompany } from "@/lib/crm/company";
import { LEAD_TYPES } from "@/lib/pipeline-engine/constants";
import { internalCrmConfig } from "@/lib/pipeline-engine/configs/internal-crm";
import { orderMeetingColumn } from "@/lib/board-order";
import { isNewestRecord } from "@/lib/crm/live-record";
import { tFor } from "@/lib/i18n/core";
import { getLocale } from "@/lib/i18n/server";
import { leadTypeLabel, stageLabel } from "@/lib/i18n/dict/labels";
import {
  board,
  clientsPage,
  common,
  leadDetail,
  leadsPage,
  nav,
} from "@/lib/i18n/dict/internal";
import {
  countUnassigned,
  countUnassignedArchived,
  listOwnerCards,
} from "@/lib/services/sales-reps";
import { listClients } from "@/lib/services/clients";
import { listByteforceOwners } from "@/lib/services/users";
import { assignRosterFor } from "@/lib/services/assign-roster";
import { followUpAssignees } from "@/lib/services/assignees";
import { byteforceBoardWhere } from "@/lib/crm/search-hop";
import { isCompanyAdmin, leadScopeFor } from "@/lib/auth/lead-scope";
import { bfLeadsPage, bfOwner } from "@/lib/i18n/dict/owners";
import type { Role } from "@/lib/pipeline-engine/constants";
import { getLeadDetail, latestProposalValue } from "@/lib/services/leads";
import { formatEGP } from "@/lib/money";
import { formatCairo, formatCairoDate } from "@/lib/datetime";
import { waHref } from "@/lib/phone-dial";
import { waSentLabel, whatsappMarkOf } from "@/components/shared/whatsappMark";
import { WhatsappChip } from "@/components/shared/WhatsappChip";
import { StageBadge } from "@/components/shared/StageBadge";
import { stageKey } from "@/components/bsystems/stageColors";
import { LeadsExportButtons } from "@/components/shared/LeadsExportButtons";
import { LeadsImportMenu } from "@/components/shared/LeadsImportMenu";
import { NoAnswerBadge } from "@/components/shared/NoAnswerBadge";
import { AddLeadForm, ClientEditForm } from "./forms";
import { AssignLeadButton, type AssignableOwner } from "@/components/bsystems/leadActions";
import { LeadChat } from "@/components/shared/LeadChat";
import { listLeadComments, mentionableUsersFor } from "@/lib/services/comments";
import { requireLeadAccess } from "@/lib/auth/guards";
import {
  archiveMsgs,
  boardPerson,
  common as crmCommon,
  leadsFilters,
  ownerFilters,
} from "@/lib/i18n/dict/crm";
import {
  boardPersonNarrowing,
  boardPersonNoMatches,
  boardPersonView,
} from "@/lib/crm/board-person-menu";
import { BoardPersonReset, BoardPersonSwitch } from "@/components/shared/BoardPersonSwitch";
import { callSheet } from "@/lib/i18n/dict/call";
import { FilterPanel } from "@/components/shared/FilterPanel";
import { SearchSwitchedNotice } from "@/components/shared/SearchSwitchedNotice";
import { ArchiveButton } from "@/components/shared/ArchiveButton";
import { LeadCompanyPanel } from "@/components/shared/LeadCompanyPanel";
import { LeadEventPanel } from "./LeadEventPanel";
import { InternalBoard, type InternalBoardLead } from "./InternalBoard";
import { GroupHistory } from "./GroupHistory";
import { HistoryPanel } from "./HistoryPanel";
import { ApiError } from "@/lib/api-error";

/* Brand-parameterized server bodies for the internal CRMs (§6). ADR-067 mounts
   them under the MERGED shell at /b-systems with ?company=byteforce; the API
   base stays the ByteForce namespace, which is what keeps the server-side brand
   derivation exactly where it was. All data access is brand-scoped through the
   services. */

/* ADR-074 — these bodies take the SAME surface object the B-Systems bodies do
   (lib/crm/surface.ts). It was a second, near-identical interface declared
   here; two shapes describing one idea is how the two halves of the app drift
   apart, and the alias keeps every existing `InternalAppCtx` annotation in the
   file reading exactly as it did. */
export type InternalAppCtx = CrmSurface;

/** Who is looking — the PAGE resolved it from the session (a body cannot see
    one). Founder (2026-11-08, "assigned leads only" — "Both companies now"): the
    ByteForce admin sees every lead, everybody else only the leads he owns, and
    every body below reads its rows through `leadScopeFor(viewer, …)`. */
export interface InternalViewer {
  id: string;
  name: string;
  roles: Role[];
}


/* Mono eyebrow context line per brand (design spec §2.2 — additive, not a reword). */
const BRAND_EYEBROW: Record<Brand, string> = {
  byteforce: "BYTEFORCE",
  bsystems: "B-SYSTEMS",
};

/* Decorative initials for entity-card marks (aria-hidden, spec §2.4). */
function markInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

/* ---------------- Home dashboard (§6.5) ----------------
   Moved to components/dashboard/DashboardBody — ONE body for both companies
   (the dashboard upgrade). The §6.5 figures it shows are still
   services/metrics.ts `internalDashboard`, unchanged for the whole company. */

/* ---------------- Leads: owner cards (§6.1, founder 2026-11-08) ----------------
   Rep cards became OWNER cards: ByteForce leads belong to staff ACCOUNTS (the
   Users app creates them — there is no "Add rep" any more), so the admin's grid
   is one card per teammate with his lead count, plus the Unassigned card (the
   leads only the admin sees). Everybody else's Leads page is his own list. */

export async function LeadsBody({
  ctx,
  viewer,
  exportCompanies = [],
  importCompany = null,
}: {
  ctx: InternalAppCtx;
  viewer: InternalViewer;
  /* ADR-083 — the companies whose export button this account is shown. Decided
     by the PAGE from the live roles (`leadsExportCompanies`), never here: a
     body cannot see a session, and the one thing this prop must never become is
     a default that renders a button for everybody. Hence `[]`. */
  exportCompanies?: CrmCompany[];
  /* The Excel import's ONE button, for this page's company — decided by the
     PAGE (`canImportLeads`), never here. Defaults to none. */
  importCompany?: CrmCompany | null;
}) {
  /* a teammate who is not the admin: his own leads, and nothing else */
  if (!isCompanyAdmin(viewer, ctx.brand)) {
    return <OwnerLeadsBody ctx={ctx} viewer={viewer} ownerId={viewer.id} />;
  }
  const locale = await getLocale();
  const t = tFor(locale);
  const [owners, unassigned, unassignedArchived] = await Promise.all([
    listOwnerCards(ctx.brand),
    countUnassigned(ctx.brand),
    countUnassignedArchived(ctx.brand),
  ]);
  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          <p className="u-eyebrow">{BRAND_EYEBROW[ctx.brand]} · {t(leadsPage.eyebrowLeads)}</p>
          <h1 className="u-h1">{t(nav.leads)}</h1>
        </div>
        <div className="page-actions">
          <LeadsExportButtons companies={exportCompanies} />
          {importCompany ? (
            <LeadsImportMenu company={importCompany} />
          ) : null}
        </div>
      </div>
      <div className="ecard-grid">
        {owners.map((owner) => (
          <Link
            key={owner.id}
            href={`${ctx.basePath}/leads/rep/${owner.id}${ctx.query}`}
            className="ecard"
            data-owner-card={owner.id}
          >
            <div className="ecard-top">
              <span className="ecard-mark" aria-hidden>
                {markInitials(owner.name)}
              </span>
            </div>
            <p className="ecard-title">{owner.name}</p>
            <p className="ecard-sub">
              {owner.leadCount} {owner.leadCount === 1 ? t(leadsPage.leadOne) : t(leadsPage.leadMany)}
            </p>
          </Link>
        ))}
        {unassigned > 0 || unassignedArchived > 0 ? (
          <Link
            href={`${ctx.basePath}/leads/rep/unassigned${ctx.query}`}
            className="ecard ecard--accent"
            data-owner-card="unassigned"
          >
            <div className="ecard-top">
              <span className="ecard-mark" aria-hidden>
                {t(bfLeadsPage.unassignedMark)}
              </span>
            </div>
            <p className="ecard-title">{t(common.unassigned)}</p>
            <p className="ecard-sub">{unassigned} {unassigned === 1 ? t(leadsPage.leadOne) : t(leadsPage.leadMany)}</p>
          </Link>
        ) : null}
        {owners.length === 0 && unassigned === 0 && unassignedArchived === 0 ? (
          <p className="empty col-span-full">{t(bfLeadsPage.noOwnersYet)}</p>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------- Leads table per OWNER (§6.1, founder 2026-11-08) ----------------
   Was the per-rep table; the address (/leads/rep/[id]) is kept so every link and
   bookmark shape still opens, and the id is now an OWNER ACCOUNT's (or the
   literal "unassigned"). The admin opens any of them; a teammate only his own —
   the page guard redirects him, and this body 404s as the belt. */

export async function OwnerLeadsBody({
  ctx,
  viewer,
  ownerId,
  archived = false,
}: {
  ctx: InternalAppCtx;
  viewer: InternalViewer;
  ownerId: string;
  archived?: boolean;
}) {
  const locale = await getLocale();
  const t = tFor(locale);
  const admin = isCompanyAdmin(viewer, ctx.brand);
  const isUnassigned = ownerId === "unassigned";
  /* the wall, again: only the admin reads somebody else's list (or Unassigned) */
  if (!admin && ownerId !== viewer.id) notFound();
  const owner = isUnassigned
    ? null
    : await db.user.findUnique({ where: { id: ownerId }, select: { id: true, name: true } });
  if (!isUnassigned && !owner) notFound();

  /* ADR-043: the default view hides archived leads; ?view=archived IS the
     archive (unarchive lives on the lead detail). */
  const leads = await db.lead.findMany({
    where: { brand: ctx.brand, ownerUserId: isUnassigned ? null : ownerId, archived },
    orderBy: { createdAt: "desc" },
    include: { partner: { select: { companyName: true } } },
  });
  /* ADR-104 — founder (2026-11-14): "the admin has a click or option for each
     lead to assign it or to change the assignee of that lead". Every row of
     the admin's list carries the lead page's own Assign control — the same
     roster (the admin among it as "(me)", his "take it") and the same
     company-admin route. Not on the archive: an archived lead is handed out
     from its page after it is unarchived, exactly as there. */
  const assignOwners =
    admin && !archived
      ? await assignRosterFor("byteforce", viewer, locale, { includeSelf: true })
      : null;

  const mine = !admin && ownerId === viewer.id;
  const basePath = `${ctx.basePath}/leads/rep/${ownerId}`;
  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          {/* no "Back to all reps": Leads is in the ByteForce CRM menu, the one
              way back to the owner directory (one way to each page) */}
          <p className="u-eyebrow">{BRAND_EYEBROW[ctx.brand]} · {t(leadsPage.eyebrowLeads)}</p>
          <h1 className="u-h1">
            {mine ? t(bfLeadsPage.myLeads) : owner ? owner.name : t(common.unassigned)}
          </h1>
          {mine ? <p className="u-sub">{t(bfLeadsPage.myLeadsNote)}</p> : null}
        </div>
        <div className="page-actions">
          <nav className="flex gap-1 flex-wrap" aria-label={t(archiveMsgs.archived)}>
            <Link href={`${basePath}${ctx.query}`} className="nav-item" aria-current={archived ? undefined : "page"}>
              {t(archiveMsgs.active)}
            </Link>
            <Link
              href={`${basePath}${ctx.query}${ctx.query ? "&" : "?"}view=archived`}
              className="nav-item"
              aria-current={archived ? "page" : undefined}
            >
              {t(archiveMsgs.archived)}
            </Link>
          </nav>
          {/* the admin adds a lead straight into this teammate's list; a
              teammate's own lead is his by construction (the server owns it) */}
          {admin && owner ? <AddLeadForm apiBase={ctx.apiBase} ownerUserId={owner.id} /> : null}
          {mine ? <AddLeadForm apiBase={ctx.apiBase} /> : null}
        </div>
      </div>
      {leads.length === 0 ? (
        <p className="empty">{t(leadsPage.noLeadsYet)}</p>
      ) : (
        <div className="card card--flush0">
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>{t(leadsPage.thName)}</th>
                  <th>{t(leadsPage.thNumber)}</th>
                  <th>{t(leadsPage.thType)}</th>
                  <th>{t(leadsPage.thStage)}</th>
                  {assignOwners ? <th>{t(leadsPage.thOwner)}</th> : null}
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  /* the row's stage shows as an edge on hover (crm.css) */
                  <tr key={lead.id} data-stage-key={stageKey(lead.stage)}>
                    <td>
                      <Link href={`${ctx.basePath}/leads/lead/${lead.id}${ctx.query}`} className="td-title">
                        {lead.name}
                      </Link>
                      {lead.partner ? (
                        <span className="badge badge--partner ms-2">
                          {t(common.partnerPrefix)} {lead.partner.companyName}
                        </span>
                      ) : null}
                    </td>
                    <td className="td-mono">{lead.number}</td>
                    <td>
                      <span className="chip-outline">{leadTypeLabel(locale, lead.type)}</span>
                    </td>
                    <td>
                      <StageBadge stage={lead.stage} />
                    </td>
                    {assignOwners ? (
                      <td>
                        <AssignLeadButton
                          leadId={lead.id}
                          owners={assignOwners}
                          currentOwnerUserId={lead.ownerUserId}
                          apiBase={ctx.apiBase}
                          variant="byteforce"
                          small
                        />
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Lead detail (§6.1/§6.2) — same record as the CRM card ---------------- */

export async function LeadDetailBody({ ctx, leadId }: { ctx: InternalAppCtx; leadId: string }) {
  const locale = await getLocale();
  const t = tFor(locale);
  let detail;
  let access;
  try {
    detail = await getLeadDetail(ctx.brand, leadId);
    access = await requireLeadAccess(leadId);
  } catch (e) {
    if (e instanceof ApiError) notFound();
    throw e;
  }
  /* DETAIL FIRST, ACCESS SECOND, either one a 404 — a teammate who is not the
     admin and does not own this lead is refused like any lead outside his
     scope (founder 2026-11-08, "assigned leads only"). */
  const { lead, history } = detail;
  const admin = access.isAdmin;
  const [comments, mentionables, owners, assignees] = await Promise.all([
    listLeadComments(leadId),
    mentionableUsersFor(leadId),
    /* the Assign control's roster — the ByteForce admin's only: every live
       staff account, the admin among them as "(me)" (that is his "take it") */
    admin
      ? assignRosterFor("byteforce", access.user, locale, { includeSelf: true })
      : Promise.resolve([] as AssignableOwner[]),
    /* the follow-up forms' "Hand this follow-up to" — the admin's only */
    admin
      ? followUpAssignees(ctx.brand, { id: access.user.id, name: access.user.name }, locale)
      : Promise.resolve(undefined),
  ]);

  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          {/* ADR-106 — founder (2026-11-15): "in the lead I don't see back to
              the crm button". Back on the lead page, to this company's board
              (the menu's first item); ADR-095's other back links stay gone. */}
          <Link href={`${ctx.basePath}/crm${ctx.query}`} prefetch={false} className="back-link">
            <span className="back-link-arrow" aria-hidden="true" />
            {t(leadDetail.backToBoard)}
          </Link>
          <p className="u-eyebrow">{BRAND_EYEBROW[ctx.brand]} · {t(board.eyebrowCrm)}</p>
        </div>
        <div className="page-actions">
          {/* founder: the dial entry point — opens the phone-first call sheet.
              PRIMARY: calling the lead is the page's one true action. */}
          <Link href={`${ctx.basePath}/leads/lead/${lead.id}/call${ctx.query}`} className="btn-primary">
            {t(callSheet.navLabel)}
          </Link>
          {/* founder: "message on WhatsApp" beside every Call — outlined, since
              dialing stays the page's one primary action.
              ADR-069 — green once anyone has messaged this lead, the same chip
              and the same sentence as the board card it came from. */}
          {waHref(lead.number) ? (
            <WhatsappChip
              href={waHref(lead.number)!}
              markUrl={`${ctx.apiBase}/leads/${lead.id}/whatsapp`}
              sentLabel={waSentLabel(locale, whatsappMarkOf(lead))}
              justSentLabel={t(callSheet.whatsappSentJustNow)}
              restLabel={t(callSheet.whatsapp)}
              className="btn-ghost"
            >
              {t(callSheet.whatsapp)}
            </WhatsappChip>
          ) : null}
          {/* founder (2026-11-08) — "Both companies now": the ByteForce admin
              hands a lead to a teammate's ACCOUNT, as B-Systems' admin does */}
          {admin && !lead.archived && owners.length > 0 ? (
            <AssignLeadButton
              leadId={lead.id}
              owners={owners}
              currentOwnerUserId={lead.ownerUserId}
              apiBase={ctx.apiBase}
              variant="byteforce"
            />
          ) : null}
          <ArchiveButton
            postUrl={`${ctx.apiBase}/leads/${lead.id}/archive`}
            archived={lead.archived}
          />
        </div>
      </div>

      {/* ADR-113 — move it to B-Systems, or open it there too (the admin of
          both companies only; the panel draws nothing for anybody else) */}
      <LeadCompanyPanel viewer={access.user} lead={lead} from={ctx.brand} locale={locale} />

      {/* the identity card wears the lead's stage (crm.css); visual only */}
      <div className="card card--flush0" data-stage-key={stageKey(lead.stage)}>
        <div className="identity-head">
          <h1 className="identity-name flex items-center gap-3 flex-wrap">
            {lead.name}
            <StageBadge stage={lead.stage} header />
            {lead.partner ? (
              <span className="badge badge--partner">
                {t(common.partnerPrefix)} {lead.partner.companyName}
              </span>
            ) : null}
            <NoAnswerBadge locale={locale} count={lead.noAnswerCount} />
            {lead.archived ? (
              <span className="badge badge--archived">{t(archiveMsgs.archived)}</span>
            ) : null}
          </h1>
        </div>
        <div className="fields-grid">
          <div className="fields-cell">
            <p className="fields-label">{t(leadDetail.numberColon)}</p>
            <p className="fields-value">{lead.number}</p>
          </div>
          <div className="fields-cell">
            <p className="fields-label">{t(leadDetail.emailColon)}</p>
            <p className="fields-value">{lead.email ?? "—"}</p>
          </div>
          <div className="fields-cell">
            <p className="fields-label">{t(leadDetail.typeColon)}</p>
            <p className="fields-value">{leadTypeLabel(locale, lead.type)}</p>
          </div>
          {/* founder (2026-11-08) — the OWNER is an account now; the legacy
              rep card decides nothing and is not shown as if it did */}
          <div className="fields-cell" data-field="owner">
            <p className="fields-label">{t(bfOwner.ownerColon)}</p>
            <p className="fields-value">{lead.owner?.name ?? t(common.unassigned)}</p>
          </div>
          <div className="fields-cell">
            <p className="fields-label">{t(leadDetail.dateCreatedColon)}</p>
            <p className="fields-value">{formatCairo(lead.createdAt, locale)}</p>
          </div>
          {lead.description ? (
            <div className="fields-cell col-span-full">
              <p className="fields-value whitespace-pre-wrap">{lead.description}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-start">
        <section className="space-y-4">
          <div className="card card--flush0">
            <div className="card-head">
              <h2 className="u-h3">
                {t(leadDetail.nextAction)}
              </h2>
            </div>
            <div className="card-pad">
              {/* ADR-043 hardening: archived = read-only (the API rejects
                  events too); the chat below stays open. */}
              {lead.archived ? (
                <p className="u-muted">{t(archiveMsgs.archivedNote)}</p>
              ) : (
                <LeadEventPanel
                  apiBase={ctx.apiBase}
                  leadId={lead.id}
                  stage={lead.stage}
                  reps={[]}
                  assignees={assignees}
                  latestProposalValue={latestProposalValue(lead.proposals)}
                  hasUnsentProposal={lead.proposals.some((p) => !p.sent)}
                />
              )}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          {/* founder: the mini chat — questions, follow-ups, @mentions */}
          <LeadChat
            postUrl={`${ctx.apiBase}/leads/${lead.id}/comments`}
            comments={comments.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() }))}
            mentionables={mentionables}
            currentUserId={access.user.id}
          />
          <div>
            <h2 className="u-h3 mb-2">
              {t(leadDetail.stageRecords)}
            </h2>
            <GroupHistory
              followUps={lead.followUps}
              meetings={lead.meetings}
              proposals={lead.proposals}
              lostInfo={lead.lostInfo}
              postponeInfos={lead.postponeInfos}
              won={lead.wonInfo}
            />
          </div>
          <div className="card card--flush0">
            <div className="card-head">
              <h2 className="u-h3">
                {t(leadDetail.history)}
              </h2>
            </div>
            <div className="card-pad">
              <HistoryPanel entries={history} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---------------- CRM board (§6.3) ---------------- */

/* §6.3 defined five columns (minus intake) — the founder overrode it: "I added
   a lead and it's still very empty." The board shows every stage, so intake
   ("new") gets its own leading column like the B-Systems board (ADR-040). The
   stage set still comes from the engine, never hardcoded (§5.1) — it lives in
   `byteforceBoardWhere` (INTERNAL_STAGES), the board's one predicate. */

/* Founder (filters round 3): the same search/type narrowing the B-Systems board
   got — Search + Type only in the filter panel (ByteForce has no owner
   buckets). Server-side, through the shared lead-search helpers. ADR-109 adds
   the admin's "Showing" switch over whose cards, in the head — see below. */
export async function CrmBoardBody({
  ctx,
  viewer,
  params,
  switchedFrom,
  importCompany = null,
}: {
  ctx: InternalAppCtx;
  /** whose cards: the ByteForce admin's whole company, or the viewer's own */
  viewer: InternalViewer;
  /* `string | string[]` because that is what Next really hands a server page
     for a repeated parameter — `oneValue` is what turns it back into a value or
     into nothing (ADR-085) */
  params?: { q?: string | string[]; type?: string; switched?: string | string[] };
  /* ADR-085 — where this board lives and which company it is, so the arrival
     notice after a cross-company search hop can announce itself and offer the
     way back. Optional: a caller that does not pass it simply shows no notice,
     which is right for any screen that is not reachable by a hop. */
  switchedFrom?: { path: string; company: CrmCompany };
  /* ADR-088 — the import button, beside Add lead, decided by the PAGE with
     `canImportLeads` (the predicate the import route enforces). Null = none. */
  importCompany?: CrmCompany | null;
}) {
  const locale = await getLocale();
  const t = tFor(locale);
  const search = (oneValue(params?.q) ?? "").trim();
  const type = (LEAD_TYPES as readonly string[]).includes(params?.type ?? "")
    ? params!.type!
    : "any";
  const activeCount = [search !== "", type !== "any"].filter(Boolean).length;
  /* Founder (2026-11-08, "assigned leads only") — the board's rows are the
     search hop's own predicate (`byteforceBoardWhere`, ADR-085), scoped to the
     viewer: the admin every card, everybody else only the cards he owns. One
     predicate, so the board and the hop cannot disagree — except, on purpose,
     for an admin whose ADR-109 switch has narrowed the board to one person:
     the hop still asks of his whole company (see search-hop.ts). */
  const admin = isCompanyAdmin(viewer, ctx.brand);
  /* ADR-109 — founder (2026-11-17): "a button on top of the CRMs … just
     visible for the admin … either mine or either this person". The admin's
     remembered choice of whose cards, under an AND with his scope so it can
     only narrow; nobody else's board reads it (`boardPersonView` answers null
     to anybody but the company admin). A search hop's arrival shows everyone,
     so the card the hop found is on the board. */
  const personView = await boardPersonView({
    company: ctx.brand,
    viewer,
    boardWhere: byteforceBoardWhere({}, { kind: "all" }),
    switched: params?.switched,
    locale,
  });
  const personNarrow = boardPersonNarrowing(personView, viewer.id);
  const boardWhere = byteforceBoardWhere({ search, type }, leadScopeFor(viewer, ctx.brand));
  const leads = await db.lead.findMany({
    where: personNarrow ? { AND: [boardWhere, personNarrow] } : boardWhere,
    include: {
      owner: { select: { name: true } },
      partner: { select: { companyName: true } },
      followUps: { orderBy: { createdAt: "desc" }, take: 1 },
      meetings: { orderBy: { createdAt: "desc" }, take: 1 },
      proposals: { orderBy: { createdAt: "desc" }, take: 1 },
      lostInfo: { orderBy: { createdAt: "desc" }, take: 1 },
      /* ADR-082 (review) — the live-record gate reads all four kinds, so the
         two boards ask the identical question even though this pipeline has no
         negotiation stage and can therefore never have one of these */
      negotiationNotes: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } },
      wonInfo: { select: { estimatedValue: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  /* ADR-109 — a search that came back empty BECAUSE of the switch says so and
     offers Everyone; asked only then, of the same filters without the switch */
  const personNoMatches =
    personView && personNarrow && leads.length === 0 && activeCount > 0
      ? boardPersonNoMatches(personView, await db.lead.count({ where: boardWhere }), locale)
      : null;

  function keyDatum(lead: (typeof leads)[number]): string {
    switch (lead.stage) {
      case "new":
        return formatCairo(lead.createdAt, locale); // intake cards show when they arrived
      case "following_up":
        /* ADR-061 + ADR-063: a follow-up is a DAY unless someone chose a time —
           the clock rides `dueTimeSet`, never the instant. */
        /* ADR-082 (review) — only while that follow-up is the lead's NEWEST
           record, the same rule the To-Do has always used. A "Sent" on a
           proposal (T-5) can return the lead here with no new date, and the
           pre-proposal row is not a promise anybody made. */
        return isNewestRecord(lead.followUps[0], lead)
          ? `${t(board.nextPrefix)} ${formatCairo(lead.followUps[0]!.dueAt, locale, lead.followUps[0]!.dueTimeSet)}`
          : t(board.noFollowUpSet);
      case "meeting_setting":
        return lead.meetings[0]?.datetime
          ? `${t(board.meetingPrefix)} ${formatCairo(lead.meetings[0].datetime, locale)}`
          : t(board.meetingNotArranged);
      case "sending_proposal":
        return lead.proposals[0]?.estimatedValue != null
          ? `${t(board.estPrefix)} ${formatEGP(lead.proposals[0].estimatedValue)}`
          : t(common.noValueSet);
      case "won":
        return lead.wonInfo ? `${t(board.estPrefix)} ${formatEGP(lead.wonInfo.estimatedValue)}` : "";
      case "lost":
        return lead.lostInfo[0]?.reason ?? "";
      default:
        return "";
    }
  }

  /* Founder (ADR-042): full parity with the B-Systems board — the client
     board handles drag + the drop-opens-stage-form modal + the didn't-answer
     marker. Labels are precomputed here so the client stays string-free. */
  /* founder (2026-11-08) — owners are ACCOUNTS: the Add-lead Owner picker and
     the drop window's "Hand this follow-up to" are the ADMIN's only */
  const [staff, assignees] = await Promise.all([
    admin ? listByteforceOwners() : Promise.resolve([]),
    admin
      ? followUpAssignees(ctx.brand, { id: viewer.id, name: viewer.name }, locale)
      : Promise.resolve(undefined),
  ]);
  const cards: InternalBoardLead[] = leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    subtitle: `${leadTypeLabel(locale, lead.type)} · ${lead.owner ? lead.owner.name : t(common.unassigned)}`,
    partnerBadge: lead.partner ? `${t(common.partnerPrefix)} ${lead.partner.companyName}` : null,
    stage: lead.stage,
    keyDatum: keyDatum(lead),
    noAnswer: lead.noAnswer,
    noAnswerCount: lead.noAnswerCount, // ADR-064 — the card says how many tries

    latestProposalValue: lead.proposals[0]?.estimatedValue ?? null,
    waHref: waHref(lead.number),
    /* ADR-069 — the chip's green state and the sentence that goes with it,
       both resolved HERE: the mark is the record's, and the date goes through
       the one shared formatter rather than a clock on the client */
    waSentLabel: waSentLabel(locale, whatsappMarkOf(lead)),
    waMarkUrl: `${ctx.apiBase}/leads/${lead.id}/whatsapp`,
    /* the Today chip's datum (ADR-061) — the same latest follow-up the key
       datum shows, only on Following Up cards */
    followUpDueAt:
      /* ADR-082 (review) — the LIVE follow-up, not merely the latest one: this
         instant decides a COLUMN now, and a superseded row would file the card
         under "Fallen behind" with nothing to re-date. */
      lead.stage === "following_up" && isNewestRecord(lead.followUps[0], lead)
        ? lead.followUps[0]!.dueAt.toISOString()
        : null,
    /* ADR-064 — the instant the Meeting Setting card SHOWS (its keyDatum
       above), which is also the instant its column is ordered and filtered by */
    meetingAt:
      lead.stage === internalCrmConfig.meetingStage && lead.meetings[0]?.datetime
        ? lead.meetings[0].datetime.toISOString()
        : null,
  }));
  /* founder (ADR-064): the Meeting Setting column runs soonest-meeting-first,
     always — server-side, where the list is built, so the client never has to
     re-order. Every other column keeps its `updatedAt desc`. */
  const orderedCards = orderMeetingColumn(cards, internalCrmConfig.meetingStage);

  return (
    <div className="space-y-6">
      {/* ADR-085 — ABOVE the head, because it explains the whole screen he is
          looking at rather than one control on it */}
      {switchedFrom ? (
        <SearchSwitchedNotice
          current={switchedFrom.company}
          params={params ?? {}}
          path={switchedFrom.path}
        />
      ) : null}
      <div className="page-head">
        <div>
          <p className="u-eyebrow">{BRAND_EYEBROW[ctx.brand]} · {t(board.eyebrowCrm)}</p>
          <h1 className="u-h1">{t(nav.crm)}</h1>
        </div>
        {/* Founder, on this exact screen: "there is no add leads button." The
            B-Systems board has had `BsAddLeadForm` in its `page-actions` since
            V2; this head had no actions at all, so the only ByteForce door was
            inside a rep's page. Same placement, same idiom — plus the roster,
            because a board has no rep in hand and ByteForce's leads live under
            one (the picker defaults to Unassigned, a state this board already
            renders and the Leads page already buckets). */}
        <div className="page-actions">
          {/* ADR-109 — first in the head, the admin's only */}
          {personView ? (
            <BoardPersonSwitch
              company={ctx.brand}
              value={personView.value}
              fixed={personView.fixed}
              people={personView.people}
              label={t(boardPerson.label)}
              teamLabel={t(boardPerson.team)}
            />
          ) : null}
          {importCompany ? (
            <LeadsImportMenu company={importCompany} />
          ) : null}
          <AddLeadForm
            apiBase={ctx.apiBase}
            owners={admin ? staff.map((u) => ({ id: u.id, name: u.name })) : undefined}
          />
        </div>
      </div>
      <FilterPanel activeCount={activeCount} variant="inline" defaultOpen={activeCount > 0}>
        <form
          method="get"
          className="card filter-card filter-card--inline"
          aria-label={t(leadsFilters.filters)}
        >
          {/* ADR-067 — a plain method="get" submit REPLACES the whole query
              string with this form's own fields. Without this, applying a
              filter on the ByteForce board would drop ?company= and bounce the
              founder back to B-Systems, which reads as data loss rather than a
              nav bug. */}
          {ctx.companyParam ? (
            <input type="hidden" name="company" value={ctx.companyParam} />
          ) : null}
          <label className="filter-section">
            <span className="filter-section-label">{t(leadsFilters.search)}</span>
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder={t(leadsFilters.searchPlaceholder)}
              className="field-input"
            />
          </label>
          <label className="filter-section">
            <span className="filter-section-label">{t(crmCommon.type)}</span>
            <select name="type" defaultValue={type} className="field-input">
              <option value="any">{t(ownerFilters.any)}</option>
              {LEAD_TYPES.map((ty) => (
                <option key={ty} value={ty}>
                  {leadTypeLabel(locale, ty)}
                </option>
              ))}
            </select>
          </label>
          <div className="filter-actions">
            <button type="submit" className="btn-primary btn--sm">
              {t(leadsFilters.apply)}
            </button>
            {activeCount > 0 ? (
              <Link href={`${ctx.basePath}/crm${ctx.query}`} className="filter-reset">
                {t(leadsFilters.clear)}
              </Link>
            ) : null}
          </div>
        </form>
      </FilterPanel>
      {orderedCards.length === 0 && activeCount > 0 ? (
        personNoMatches ? (
          /* ADR-109 — say that the switch is part of why, and offer the way out */
          <div className="empty empty--search">
            <p>{personNoMatches}</p>
            <p className="mt-3">
              <BoardPersonReset company={ctx.brand} label={t(boardPerson.showEveryone)} />
            </p>
          </div>
        ) : (
          <p className="empty empty--search">{t(board.noMatches)}</p>
        )
      ) : (
        <InternalBoard
          leads={orderedCards}
          reps={[]}
          assignees={assignees}
          basePath={ctx.basePath}
          query={ctx.query}
          apiBase={ctx.apiBase}
        />
      )}
    </div>
  );
}

/* ---------------- Clients (§6.4) ---------------- */

export async function ClientsBody({ ctx, viewer }: { ctx: InternalAppCtx; viewer: InternalViewer }) {
  const locale = await getLocale();
  const t = tFor(locale);
  /* founder (2026-11-08) — the admin every client; everybody else only the
     clients of leads he owns */
  const clients = await listClients(ctx.brand, leadScopeFor(viewer, ctx.brand));
  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          <p className="u-eyebrow">{BRAND_EYEBROW[ctx.brand]} · {t(clientsPage.eyebrowClients)}</p>
          <h1 className="u-h1">{t(nav.clients)}</h1>
        </div>
      </div>
      {clients.length === 0 ? (
        <p className="empty">{t(clientsPage.noClientsYet)}</p>
      ) : (
        <div className="ecard-grid">
          {clients.map((c) => (
            <div key={c.id} className="ecard cursor-auto">
              <div className="ecard-top">
                <span className="ecard-mark" aria-hidden>
                  {markInitials(c.name)}
                </span>
                {c.retainer ? (
                  <span className="ecard-chip">
                    {t(clientsPage.retainer)}
                  </span>
                ) : null}
              </div>
              <p className="ecard-title">{c.name}</p>
              <p className="ecard-sub">{c.number}</p>
              <p className="ecard-sub">
                <span>{t(clientsPage.serviceColon)}</span> {c.service ?? "—"}
              </p>
              <div className="ecard-stats">
                <div>
                  <p className="ecard-stat-label">{t(clientsPage.estimatedColon)}</p>
                  <p className="ecard-stat-value">{formatEGP(c.estimatedValue)}</p>
                </div>
                <div>
                  <p className="ecard-stat-label">{t(clientsPage.collectedColon)}</p>
                  <p className="ecard-stat-value">{formatEGP(c.collected)}</p>
                </div>
                <div>
                  <p className="ecard-stat-label">{t(clientsPage.toBeCollectedColon)}</p>
                  <p className="ecard-stat-value">
                    {formatEGP(c.toBeCollected)}
                    {c.dueDate ? ` (${t(clientsPage.due)} ${formatCairoDate(c.dueDate, locale)})` : ""}
                  </p>
                </div>
              </div>
              <p className="ecard-footer">
                <span>{t(common.technicalOwnerColon)}</span> {c.technicalOwner ?? "—"}
              </p>
              <ClientEditForm apiBase={ctx.apiBase} client={c} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
