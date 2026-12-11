# Progress log — append-only session journal

Read the latest entry at every session start; append one at every session end
(`/session-start`, `/session-end`). Format: `project-logging` skill.

## Entry 000 — 2026-08-08
- Done: Project starter scaffolded — SPEC.md v1.1 (both official brand systems
  integrated), docs/ skeleton, branding tokens for ByteForce and B-Systems
  (`branding/*/tokens.css`), Claude Code config (settings, 4 subagents, 10 skills incl.
  workflow slash commands), CLAUDE.md + AGENTS.md, ADR-000/ADR-001 seeded.
- In progress: none — no application code exists yet.
- Next steps: `/session-start`, then Phase 0 per SPEC §14 (stack init, auth + roles,
  theming wired to both token files, pipeline-engine module + unit tests, seed
  scaffold), completing docs/ARCHITECTURE.md to v1.
- Blockers: none hard. Waiting on founder assets (see below) — Phase 0 can proceed with
  fallbacks.
- Needs founder confirmation: (1) logo files into `branding/byteforce/` and
  `branding/b-systems/` (READMEs list expected files); (2) Lama Sans font files into
  `branding/byteforce/fonts/` (A-13 fallback active until then); (3) SPEC §11 defaults
  A-1…A-13 stand unless overridden.

## Entry 001 — 2026-08-08
- Done: Kickoff session per SPEC §17. (1) Repo turned into a git repository (was not
  one) with the scaffold as baseline commit. (2) Founder's two root-dropped logo files
  classified and relocated into their `branding/` slots (ADR-006). (3) SPEC §2 stack
  initialized — Next.js 16.3 App Router + TS, Tailwind v4 on the token files, Prisma
  7.9 (SQLite dev), NextAuth 5 beta (pinned), Zod 4, dnd-kit, Vitest 4, Playwright —
  hand-scaffolded (create-next-app refuses non-empty dirs); build, typecheck, prisma
  generate, and tests verified green (TESTING Run 001). (4) ADR-002…009 logged for
  every stack decision and resolved architecture question. (5) docs/ARCHITECTURE.md
  completed to v1: route/module map, full physical schema, theming + auth design.
  (6) A 10-agent adversarial verification workflow checked ARCHITECTURE v1 + scaffold
  against SPEC and confirmed 21 findings; ALL fixed this session (root-layout
  restructure into route groups, semantic token contract completed in both brand
  files, money → Int piasters, DB-backed authorization, transition-config gaps closed)
  and recorded as ADR-010…019; suite re-verified green (TESTING Run 002).
- In progress: nothing mid-flight; working tree committed at session close.
- Next steps: Founder reviews the Phase 0 plan presented at session end (SPEC §17
  step 4). Then Phase 0 proper: prisma models from ARCHITECTURE §5 + migration + seed
  scaffold, auth (providers, guards per ADR-016/017), brand route groups + Tailwind
  @theme mapping + fonts.css (ADR-013), pipeline-engine module with every §10 row
  unit-tested, `/phase-gate` before Phase 1.
- Blockers: none hard. Founder assets still pending (see below) — Phase 0 proceeds
  with fallbacks.
- Needs founder confirmation: (1) remaining logo slots + Lama Sans font files into
  `branding/` (A-13 fallback active; ADR-006 maps what arrived); (2) SPEC §11 defaults
  A-1…A-13 stand unless overridden; (3) ADR-008 portal login = phone + password;
  (4) ADR-010 Partners attended-destinations exclude Sending Proposals; (5) ADR-011
  internal CRMs get a direct Won action (T-9); (6) ADR-014 functional danger red in
  App A; (7) ADR-016 admin provisioning via seed + email login on the portal form;
  (8) ADR-018 money as Int piasters with ~21.4M EGP per-value cap (confirm typical
  deal sizes fit).

## Entry 002 — 2026-08-08 — PHASE 0 GATE REPORT
Phase 0 — Foundation (SPEC §14). Verdict: **PASS**.

| DoD item | Verdict | Evidence |
|---|---|---|
| Repo + stack (§2) | PASS | package.json (exact versions in ARCHITECTURE §2); TESTING Runs 001–004 all green (build, typecheck, prisma generate/migrate/seed) |
| Auth + roles (§3) | PASS | NextAuth v5 two-provider split config, guards with per-request DB re-check (ADR-017), middleware registered as Next 16 Proxy; smoke: login round-trip renders seeded user, cross-brand session redirected (Run 003) |
| Theming wired to both token files (§4) | PASS | Route-group root layouts stamp data-brand; brand utilities resolve in built CSS; both themes demonstrable at /byteforce/login vs /b-systems/login vs /portal; brand-auditor PASS after 5 fixes (Run 004) |
| Pipeline-engine module + unit tests | PASS | src/lib/pipeline-engine/ pure core + 3 configs; every §10 row unit-tested (27 engine cases, Runs 003–004); spec-guardian PASS after 4 fixes (ADR-020/021) |
| Seed script scaffold | PASS | prisma/seed.ts idempotent; 4 accounts (incl. A-8 dual-role + ADR-016 seeded admin) + 4 rep cards; `prisma db seed` green |
| ARCHITECTURE.md v1 | PASS | Completed + adversarially verified in the kickoff session (Entry 001) |

- Done this session (so far): full Phase 0 as above; gate cross-checks by
  spec-guardian and brand-auditor subagents, all findings fixed same-session
  (ADR-020, ADR-021; brand fixes in globals.css/(home)/portal landing).
- Next steps: Phase 1 — App A ByteForce CRM (§6): services + brand-partitioned API,
  Leads/CRM/Clients/Dashboard UI, T-1…T-10 integration tests, journeys 1–2,
  /brand-audit, then the Phase 1 gate.
- Blockers: none.
- Needs founder confirmation (carried + new): items (1)–(8) of Entry 001, plus
  (9) ADR-020 — terminal stages win over P-1/P-6's literal "From: Any" (no un-win
  flow in v1).

## Entry 003 — 2026-08-09 — PHASE 1 GATE REPORT
Phase 1 — App A: ByteForce CRM (SPEC §14). Verdict: **PASS**.

| DoD item | Verdict | Evidence |
|---|---|---|
| Every §6 field persists | PASS | createLead/updateLead/group schemas exact per §6.1–§6.2 (spec-guardian verdict table all-match); integration tests persist and read back every group |
| All §10.1 rows tested | PASS | Engine unit tests (27) + service integration tests (10) + journeys — T-1…T-10 each named; TESTING Runs 005–006 |
| Dashboard formulas verified | PASS | metrics.ts vs §6.5 fixture test with known numbers (incl. ADR-012 no-double-count); journey 1 asserts live numbers |
| Journeys 1–2 pass | PASS | Playwright 2/2 against dedicated seeded e2e.db (Runs 005–006) |
| Branded per §4.2 | PASS | brand-auditor: checks 1/3/4 fully clean; its 4 findings fixed same-session (semantic contract gained on-success/on-danger/on-accent in both brands) |

- Done: full App A — services (single-write-path applyLeadEvent, atomic side
  effects + ActivityLog), brand-partitioned /api/byteforce, complete UI (dashboard,
  rep cards → leads table → lead detail with conditional groups + history, 5-column
  board, clients), integration tests, journeys 1–2. Gate cross-checks by
  spec-guardian + brand-auditor; all findings fixed (ADR-022/023/024; config-derived
  UI lists; concurrency stage guard).
- Next steps: Phase 2 — App B: /b-systems mount of the shared internal-CRM bodies +
  Partners Pipeline (§7.2 incl. uploads), Partners directory, attribution (PP-1…PP-5),
  journey 3, gate.
- Blockers: none.
- Needs founder confirmation: items (1)–(9) carried, plus (10) ADR-022 additive UI
  columns; (11) ADR-024 negative to-be-collected on overpayment.

## Entry 004 — 2026-08-09 — PHASE 2 GATE REPORT
Phase 2 — App B: B-Systems CRM + Partners (SPEC §14). Verdict: **PASS**.

| DoD item | Verdict | Evidence |
|---|---|---|
| Uploads validated & playable | PASS | Server-side extension+size+magic-byte validation (storage/index.ts); recordings play inline via authenticated /api/files with Range support; journey 3 uploads and plays an mp3; integration tests reject wrong type/content/size (Run 007) |
| Auto-return (PP-2) verified | PASS | Integration: auto-return, max-two, edit-no-refire, outside-stage-no-fire; journey 3 sees the return + the normative History phrase (Runs 007–008) |
| Conversion gate (PP-4) verified | PASS | Integration: incomplete gate blocks with nothing moved, complete gate converts atomically (Partner + date_joined + Converted badge); journey 3 exercises the block then converts |
| Attribution end-to-end (PP-5) | PASS | Integration + journey 3: partner lead → CRM at matching stage, permanent "Partner: {Company}" badge on rep table, detail and board, live stage in the partner's table, A-6 unassigned bucket |
| App B = App A clone on B-Systems data/theme (§7.1) | PASS | Shared bodies mounted on BSYSTEMS_CTX + brand-partitioned /api/b-systems; spec-guardian verdict table all-match |

- Done: B-Systems CRM mount, storage abstraction + upload validation, partners
  pipeline (services + 6-column board + prospect detail with recordings + gate) +
  directory + attribution, integration tests (8), journey 3. Gate cross-checks:
  spec-guardian (1 fix: PP-2 History wording now rendered; + updateProspect race
  guard) and brand-auditor (major find: lavender-on-Paper structural text in App B —
  fixed via new heading/link semantic tokens in both brand files per the ADR-019
  contract, plus §4.3 typography corrections). All findings closed, suite green
  (Runs 007–008).
- Next steps: Phase 3 — Portal rep layer (§8.1–§8.4): landing + signup with CV +
  login, rep CRM with dnd-kit drag & drop + server-enforced Won restriction,
  Won Deals read view with milestone locks, Profile; P-1…P-5; journey 4; gate.
- Blockers: none.
- Needs founder confirmation: items (1)–(11) carried.

## Entry 005 — 2026-08-09 — PHASE 3 GATE REPORT
Phase 3 — App C: Portal, rep layer (SPEC §14). Verdict: **PASS**.

| DoD item | Verdict | Evidence |
|---|---|---|
| Rep isolation enforced server-side + proven | PASS | requireDealAccess on deal routes; listing scoped to session portalRepId (hardened, Run 010); deal detail ownership check; integration test scopes won-deals per rep; journey 4 proves another rep's deal invisible |
| Won restriction enforced server-side + proven | PASS | Engine wonRoles=[portal_admin]; ALL FOUR rep vectors (drag, action, admin_won, attended-destination) rejected 403 at service layer with nothing moved (Runs 009–010); journey 4 asserts the UI block AND a raw API 403 (§13's API-level requirement) |
| §8.1–§8.4 complete | PASS | Landing (gradient+mesh hero) with Sign up/Log in; §8.1 sign-up exact incl. CV validation + auto sign-in (ADR-025); dnd-kit board with §5.4 drop-opens-group/cancel-reverts; Won Deals read view with server-REDACTED milestone locks + 5s polling (ADR-009); profile with CV download/replace + password change (A-10) |
| P-1…P-5 tested | PASS | Engine unit (Phase 0) + service integration (7 cases incl. P-4 auto-move, P-6 exactly-once, redaction progression) + journey 4 |
| Journey 4 passes | PASS | Playwright 4/4 (Runs 009–010) |

- Done: full portal rep layer — services, API, UI (signup w/ auto-login, dnd-kit
  board, milestone-locked Won Deals, profile), 8 integration tests, journey 4.
  Gate cross-checks: brand-auditor PASS-with-findings (3 fixed: btnAccent, modal
  arrow RTL, tagline color role); spec-guardian 4 low fixes closed (ADR-025/026,
  listDeals hardening, 4th P-2 vector). BUG-001 filed (vitest collection flake).
- Next steps: Phase 4 — admin layer (§8.5): dashboard, combined/per-rep CRM with
  admin Won, Won Deals management with milestone define/check, Sales Team table;
  P-6…P-8 integration; journey 5; gate.
- Blockers: none.
- Needs founder confirmation: items (1)–(11) carried, plus (12) ADR-026 implicit
  portal follow-up owner.

## Entry 006 — 2026-08-09 — PHASE 4 GATE REPORT
Phase 4 — App C: Admin layer (SPEC §14). Verdict: **PASS**.

| DoD item | Verdict | Evidence |
|---|---|---|
| Milestone lock/unlock verified LIVE across two sessions | PASS | Journey 5: admin + rep in separate browser contexts; the rep's open page unlocks Milestone 2 via the ≤5s poll with no reload after the admin checks Milestone 1 (Runs 011–012) |
| All admin formulas verified | PASS | §8.5.1 dashboard + §8.5.4 sales-team fixtures with known numbers (admin.integration.test.ts); journey 5 asserts live tiles as deltas + the exact team row |
| §8.5 complete (dashboard, combined/per-rep CRM, Won Deals mgmt, Sales Team) | PASS | All four sections built; spec-guardian verdict table all-match after 1 fix |
| P-6…P-8 tested | PASS | P-6 exactly-once + logged; P-7 generation/A-11 warning/redefinition rules; P-8 sequential check + logged uncheck (ADR-020) at unit + integration + E2E |

- Done: milestones + admin services (sequential P-8 order both directions),
  admin API (requirePortalAdmin throughout), admin UI (dashboard, combined/per-rep
  board with admin Won-drag, Won Deals manager, Sales Team), 4 integration tests,
  journey 5 (self-contained, two live sessions). Gate: brand-auditor clean PASS;
  spec-guardian 1 required fix applied — ownerPortalRepId now SERVER-stamped from
  the deal (had been client-supplied; ADR-026/§3).
- Next steps: Phase 5 — hardening & handover: full E2E suite green (already),
  rep-session 403 tests for admin routes (§15), seed data final (incl. won deal
  with milestones), README (setup/run/test/deploy), responsive/empty-state QA
  pass, final /brand-audit, docs final, Global DoD (§15) walk + gate.
- Blockers: none.
- Needs founder confirmation: items (1)–(12) carried.

## Entry 007 — 2026-08-09 — PHASE 5 GATE REPORT + GLOBAL DoD (§15) WALK
Phase 5 — Hardening & handover (SPEC §14). Verdict: **PASS**. Project verdict:
**GLOBAL DoD MET** (pending founder sign-offs listed below).

Phase 5 DoD: full E2E suite green (12/12 — journeys 1–5, security-rbac ×3,
qa-sweep ×4; Run 013); seed data final (§13 fixture list complete, idempotent);
README final (cold start / run / test / deploy + demo accounts); docs at final
state (ARCHITECTURE v2 corrected to shipped reality, CHANGELOG per phase,
ADR-000–027); final /brand-audit **PASS** (five Low/Info advisories, heading-token
polish applied); final spec-guardian review closed (its two "blocking" items were
this very entry + Run 013 landing mid-review; ARCHITECTURE drift, the stale landing
comment, and the ADR-013 mechanism note all fixed; .env.example confirmed tracked).

### Global DoD checklist (SPEC §15)
- [x] Every field/enum/screen/rule in §6–§10 implemented; no stubs/TODOs on shipped
      paths — per-phase spec-guardian verdict tables (Entries 002–006) + final
      review item 1 (grep clean; three random fields traced schema→service→UI).
- [x] All §10 transitions covered by automated tests; §13 journeys 1–5 pass —
      engine tests name every row; integration suites cover the §13 obligations;
      Runs 011/013.
- [x] Dashboard/table formulas proven against fixtures — §6.5 + §8.5.1 + §8.5.4
      fixture tests with known numbers (incl. ADR-012 no-double-count); journey
      delta assertions live.
- [x] RBAC server-side, proven per clause — foreign-rep 403 (deal untouched), rep
      Won 403 (all four vectors, incl. raw API), rep milestone 403 (all three admin
      endpoints), portal↔internal invisibility + brand partition (security-rbac).
- [x] Uploads validated/stored/retrievable; recordings play inline — magic-byte +
      size + extension server-side, authenticated Range serving; journey 3.
- [x] ActivityLog on every transition + privileged action; History panels on
      internal, partners, and portal details.
- [x] Theming §4.4 — zero hardcoded brand values; both official systems applied;
      final brand audit PASS ("zero brand bleed").
- [x] RTL-ready (A-12) — zero physical-direction utilities; mirrored glyphs.
- [x] docs/ complete and current — ARCHITECTURE v2, DECISIONS ADR-000–027 (every
      applied A-* has an ADR), TESTING Runs 001–013, BUGS (3: two fixed, BUG-001
      open-with-reason as a tooling flake), PROGRESS Entries 000–007, CHANGELOG.
- [x] Seed + README cold start — §13 fixture list complete; README verified against
      the shipped scripts; .env.example tracked.
- [x] Security basics — bcryptjs(12), JWT + per-request DB authorization (ADR-017),
      Zod on every mutation (re-parsed in services), upload sanitization, no
      secrets in repo (.env/uploads/dbs gitignored).
- [x] No console errors; responsive at 1440/1024/768/390; empty states — qa-sweep
      asserts all three per role on every major screen (Run 013).

- Done: final seed, security-rbac + qa-sweep suites, BUG-002/003 found+fixed,
  README, ARCHITECTURE v2 corrections, CHANGELOG, ADR-027, brand heading polish,
  B-Systems favicon.
- Next steps: founder review. Open founder items: the "Needs founder confirmation"
  thread (1)–(12) — chiefly the pending brand assets (remaining logo slots + Lama
  Sans files) and the ADR defaults; BUG-001 (vitest collection flake) may be closed
  as tooling noise or chased upstream; production deploy needs the ADR-002 Postgres
  switch + real AUTH_SECRET.
- Blockers: none.
- Needs founder confirmation: items (1)–(12) carried (see Entries 001–005).

## Entry 008 — 2026-08-09 — Consolidated sign-in + design-round handoff
- Done: (1) Diagnosed the founder's "wrong password": the portal-admin credentials
  were VALID — the role-partitioned login providers rejected valid accounts on the
  "wrong" app's page. (2) Built the consolidated sign-in (ADR-028): ONE /login for
  every account (email-or-phone + password), role-based landing, legacy login URLs
  redirect, portal sign-up auto-login flows through it; neutral design with both
  brand logos (styles in the sanctioned neutral.css). Fixed a real subtlety:
  auth() cannot see the just-set session cookie in the same request — landing roles
  are read from the DB. (3) TESTING: full suite green after the migration —
  vitest 61/0, Playwright 12/12; E2E now runs against a PRODUCTION server on :3100
  (Next 16 allows one dev server per project and the founder's is live).
  (4) Wrote docs/DESIGN-BRIEF.md — the complete self-contained system spec for the
  founder's design round (Claude Design): every screen, both brand systems, the
  §5 interaction rules, and the founder's new asks (consolidated sign-in polish,
  per-entity user management + company switcher, per-stage colored draggable
  boards). (5) ADR-028 (consolidated login) + ADR-029 (platform_admin + entity
  access — implementation deferred to the design round; role reserved in
  constants).
- In progress: none — awaiting the founder's design round output.
- Next steps: founder feeds DESIGN-BRIEF.md to Claude Design, tweaks, returns the
  approved design → implement it (boards' per-stage colors + internal drag & drop,
  user management UI, switcher, sign-in polish) under ADR-029/030 discipline.
- Blockers: awaiting founder's design deliverable.
- Needs founder confirmation: items (1)–(12) carried; (13) ADR-028 consolidated
  login replacing per-app pages (founder-directed — confirm the landing-priority
  order suits dual-role accounts).

## Entry 009 — 2026-08-09 — V2 restructure — UI + verification complete (V2-P4/P5)
- Done: (1) V2-P4 UI shipped — role-aware B-Systems shell replacing the portal
  (per-role navs: admin 10 sections; sales CRM + Won Leads; agents/partners
  CRM / Won Leads / Payments / Profile); NotificationsBell polling
  /api/b-systems/notifications; colored draggable board
  (src/components/bsystems/BsBoard.tsx) with per-stage token tints + role-aware
  drop forms (roleForms.tsx); BsEventPanel with the agent meeting Q&A → WhatsApp
  confirmation copy; unified lead detail at /b-systems/crm/lead/[leadId] (admin
  edit/copy/delete); and all V2 sections — Home (agent/partner counts + external
  pipeline chart), Leads (owner-bucket filter), Won Leads (+ admin detail with
  sequential milestone checks and proposal/contract uploads), Agents
  (Detailed/Pipeline), Registrations, Statements (Waiting → Generate → Create
  ST-#### → Mark paid with proof image), Users (create/deactivate/impersonate),
  Payments, Profile (agent full / partner read-only + password change); profile
  APIs re-homed to /api/b-systems/profile*. (2) Partner pages gated admin-only
  server-side (requireBsAdminPage); ByteForce untouched. (3) V2-P5 verification —
  tsc clean; production build green; stage tokens verified in the emitted CSS
  (utilities resolve against the brand scopes; Tailwind's @layer theme
  self-reference is inert because the unlayered brand token definitions win);
  vitest 60/60 incl. a new 12-test V2 integration suite
  (src/lib/services/bsystems.integration.test.ts); Playwright 12/12 after
  rewriting journeys 3/4/5 + security-rbac + qa-sweep for the unified
  /b-systems app (TESTING Run 014; V2 scope per ADR-030).
- In progress: none.
- Next steps: founder review of the [A]-marked V2 defaults in
  docs/REQUIREMENTS-V2.md.
- Blockers: none.
- Needs founder confirmation: items (1)–(13) carried (see Entries 001–008);
  (14) the [A]-marked defaults in docs/REQUIREMENTS-V2.md still stand.

## Entry 010 — 2026-08-09 — Claude Design handoff applied (calibrated V1→V2)
- Done: (1) Prototype extracted by a 6-reader workflow + synthesis into
  docs/DESIGN-APPLICATION-SPEC.md (token sheet, component specs §2, screen
  map §3, 25 resolved risks §4). (2) Token files rewritten to the prototype
  values (both brands + the new neutral scope; 4-value stage tables incl.
  derived Negotiation); @theme mappings extended; design-system.css component
  layer added; fonts (JetBrains Mono everywhere, Inter 600, Raleway 700/800
  on the home shell). (3) Chrome rebuilt: dark indigo B-Systems header (deep
  navy for agents/partners), light ByteForce header, notifications bell,
  ENTITY SWITCHER for dual-entity accounts (admin seeded with both entities).
  (4) Hub (/) and /login rebuilt to the prototype's hub + split-billboard
  screens; portal landing/signup restyled (marketing copy sections deferred,
  see ADR-031). (5) All screens swept to the design system by 5 parallel
  restyle agents (boards, tables, cards, detail templates, won-deal manager,
  statements modal, users table, profile) with all copy/aria/test-hooks
  frozen. (6) Verification: tsc + production build green; vitest 60/60 (the
  ADR-019 set-equality test caught a dropped --color-on-accent — fixed);
  Playwright 12/12 after two fixes (journey5 money-tile label/value split
  assertion; header .user flex:none for a 2-px 768px overflow);
  brand-auditor PASS (one RTL padding fixed). (ADR-031, TESTING Run 015.)
- In progress: none.
- Next steps: founder review of ADR-031's flagged items; marketing-copy pass
  for the deferred /portal landing sections (R23) once copy is approved.
- Blockers: none.
- Needs founder confirmation: items (1)–(14) carried (see Entries 001–009);
  (15) ADR-031's flagged items (success-green exemption, external chrome
  navy, Negotiation colors, Lama Sans cuts, portal marketing copy).

## Entry 011 — 2026-08-09 — Founder resolutions on ADR-031 flags
- Done: Recorded the founder's resolutions on ADR-031's flagged items
  (DECISIONS.md → "ADR-031 — Resolution (2026-08-09, founder)" addendum):
  (1) R4 success green REJECTED — "no green anywhere" stands; --color-success
  moved in-palette (B-Systems → Systems Indigo, ByteForce → Royal Violet,
  neutral → ink); token files updated and the change shipped/verified
  (vitest 60/60, build green). (2) R8 role-aware chrome (indigo staff /
  deep-navy agents+partners) CONFIRMED. (3) R12 derived Negotiation colors
  (ramp-midpoint, bar #D8468B) CONFIRMED. (4) R23 portal marketing sections:
  founder chose "draft copy for approval" — copy drafted, awaiting founder
  sign-off before the sections are built.
- In progress: R23 portal marketing copy draft — with the founder for
  sign-off.
- Next steps: on copy approval, build the deferred /portal landing sections
  (R23); obtain founder confirmation on Lama Sans intermediate cuts
  (R5/A-13).
- Blockers: none.
- Needs founder confirmation: (a) Lama Sans intermediate cuts (R5/A-13);
  (b) the portal marketing copy draft (pending approval, R23); (c) the
  standing REQUIREMENTS-V2 [A] defaults and the carried items thread —
  items (1)–(14), see Entries 001–009. The other ADR-031 flags
  (success green, external chrome navy, Negotiation colors) are RESOLVED
  by the ADR-031 Resolution addendum (2026-08-09).

## Entry 012 — 2026-08-09 — Admin identity unified across environments (founder directive)
- Done: THE admin is now admin@byteforce.com / password123, name "Elmur",
  holding both entities (bsystems_admin + byteforce_staff) — identical in
  local and production. prisma/seed.ts: renames the legacy
  admin@b-systems.example account in place (no duplicate admin, history
  intact); upsertUser now re-asserts name AND password on every run so
  seeded accounts are always in the documented state; demo
  accounts/fixtures are skipped when NODE_ENV=production (SEED_DEMO=1
  overrides) so demo passwords never reach a live system — the admin is
  the only account production seeds. Local dev.db re-seeded and verified:
  one admin (Elmur), legacy account gone; E2E specs/README/hub demo chips
  updated to the new credentials; tsc clean, Playwright 12/12.
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: on copy approval, build the deferred /portal landing
  sections (R23); obtain founder confirmation on Lama Sans intermediate
  cuts (R5/A-13); after first production login, change the admin password
  (see the new flag below).
- Blockers: none.
- Needs founder confirmation: (a) Lama Sans intermediate cuts (R5/A-13);
  (b) the portal marketing copy draft (pending approval, R23); (c) the
  standing REQUIREMENTS-V2 [A] defaults and the carried items thread —
  items (1)–(14), see Entries 001–009; (d) NEW — password123 is a weak
  production credential: recommend changing it after first production
  login. Caveat: the seed re-asserts this password on any future
  production seed run, so either change the seed value or avoid
  re-running seed in production once live.

## Entry 013 — 2026-08-09 — Root redirect, motion layer, full backup/restore
- Done: (1) Dev-server fix: Turbopack could not resolve design-system.css via
  a CSS @import placed after the tailwindcss import — theme CSS moved to
  module imports in the three root layouts (dev + prod verified).
  (2) Founder directive: the platform root `/` now redirects straight to
  /login — the hub page is removed from the flow. (3) Motion layer in
  design-system.css: staggered entry rise on page content, hover lifts on
  tiles/cards, pressed states on buttons/nav, focus border transitions,
  timeline stagger — all opacity/transform only, fully disabled under
  prefers-reduced-motion; board drag cards keep their tuned transition.
  (4) Full backup/restore per ADR-032: service (src/lib/services/backup.ts),
  admin API route (/api/b-systems/backup), Export/Import controls on the
  admin Home; integration test proves export → full wipe (db + files) →
  import restores rows, relations, ids, dates, uploads, and logs the import.
  (5) Verification: tsc clean, vitest 62/62 (2 new backup tests),
  Playwright 12/12 (TESTING Run 016).
- In progress: R23 portal marketing copy draft — still with the founder for
  sign-off (carried from Entry 011).
- Next steps: on copy approval, build the deferred /portal landing sections
  (R23); obtain founder confirmation on Lama Sans intermediate cuts
  (R5/A-13); founder to set a secure storage routine for backup exports
  (they contain password hashes — ADR-032); change the admin password after
  first production login (Entry 012 flag).
- Blockers: none.
- Needs founder confirmation: (a) Lama Sans intermediate cuts (R5/A-13);
  (b) the portal marketing copy draft (pending approval, R23); (c) the
  standing REQUIREMENTS-V2 [A] defaults and the carried items thread —
  items (1)–(14), see Entries 001–009; (d) password123 is a weak production
  credential — change it after first production login (see Entry 012's
  caveat on seed re-runs); (e) NEW — ADR-032 backup exports embed password
  hashes and every uploaded file: the file itself is a secret; store
  backups securely (restricted access, ideally encrypted at rest).

## Entry 014 — 2026-08-09 — PostgreSQL switch (ADR-033)
- Done: dev data exported via the ADR-032 backup BEFORE conversion and
  re-imported into the new dev Postgres (verified: 16 leads, admin Elmur
  intact); full conversion as per ADR-033 — datasource provider postgresql,
  @prisma/adapter-pg in db.ts/seed.ts, SQLite migration history retired for
  one fresh init migration (20260809000000_init_postgres), embedded
  PostgreSQL for local dev/tests (5433 dev persistent / 5434 vitest fresh /
  5435 Playwright fresh, .pgdata/ gitignored), DATABASE_URL now mandatory
  (db.ts throws a clear error when unset), `next build` database-free.
  Verification: tsc clean, vitest 62/62 (in 6 s vs ~42 s on SQLite),
  Playwright 12/12, and a simulated container build with an unreachable
  DATABASE_URL compiles green (TESTING Run 017).
- In progress: R23 portal marketing copy draft — still with the founder for
  sign-off (carried from Entry 011).
- Next steps: on copy approval, build the deferred /portal landing sections
  (R23); obtain founder confirmation on Lama Sans intermediate cuts
  (R5/A-13); founder to set a secure storage routine for backup exports
  (ADR-032); change the admin password after first production login
  (Entry 012 flag); production deploy per ADR-033 — see item (f) below.
- Blockers: none.
- Needs founder confirmation: (a) Lama Sans intermediate cuts (R5/A-13);
  (b) the portal marketing copy draft (pending approval, R23); (c) the
  standing REQUIREMENTS-V2 [A] defaults and the carried items thread —
  items (1)–(14), see Entries 001–009; (d) password123 is a weak production
  credential — change it after first production login (see Entry 012's
  caveat on seed re-runs); (e) ADR-032 backup exports embed password hashes
  and every uploaded file — the file itself is a secret; store backups
  securely; (f) NEW — production needs a DATABASE_URL (postgresql://…),
  `prisma migrate deploy` at boot, and a one-time seed for the admin
  account (ADR-033).

## Entry 015 — 2026-08-10 — Partner conversion credentials (founder directive)
- Done: Founder directive implemented — the Partnership CRM's Won gate now
  takes the partner's EMAIL + PASSWORD, and conversion auto-creates the
  partner's login with exactly those credentials (role bsystems_partner,
  linked to the Partner record). This supersedes the V2 §8 auto password
  "{CompanyName}@Bsystemspartnership". Rules: email without password is
  refused (nothing converts); no email at all still converts without a
  login (unchanged). Changes: wonPartnerSchema (+password, email⇒password
  refine), PP-4 provisioning uses the admin-set password, Won-gate form
  gained a Password field with the hint "Email + password create the
  partner's account automatically", README updated. Verified: tsc clean,
  vitest 64/64 (2 new tests: exact-credentials provisioning;
  email-without-password refusal leaves nothing converted),
  Playwright 12/12 (TESTING Run 018).
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: on copy approval, build the deferred /portal landing
  sections (R23); obtain founder confirmation on Lama Sans intermediate
  cuts (R5/A-13); founder to set a secure storage routine for backup
  exports (ADR-032); change the admin password after first production
  login (Entry 012 flag); production deploy per ADR-033 (Entry 014
  item (f)).
- Blockers: none.
- Needs founder confirmation: (a) Lama Sans intermediate cuts (R5/A-13);
  (b) the portal marketing copy draft (pending approval, R23); (c) the
  standing REQUIREMENTS-V2 [A] defaults and the carried items thread —
  items (1)–(14), see Entries 001–009 — except the V2 §8 auto-password
  default, superseded this entry by the founder's directive; (d)
  password123 is a weak production credential — change it after first
  production login (see Entry 012's caveat on seed re-runs); (e) ADR-032
  backup exports embed password hashes and every uploaded file — store
  backups securely; (f) production needs a DATABASE_URL (postgresql://…),
  `prisma migrate deploy` at boot, and a one-time seed for the admin
  account (ADR-033).

## Entry 016 — 2026-08-10 — Founder V3 batch + dashboard animation round
- Done: Founder V3 batch implemented (ADR-034, all founder-directed):
  (1) two-way impersonation — the JWT carries impersonatorId, a persistent
  bar offers one-click "Back to admin", endImpersonation re-verifies the
  admin server-side, return trigger impersonation_return logged;
  (2) agent signup registers BOTH identifiers (email now required
  alongside phone; either signs in) and is an approval REQUEST — new
  User.registrationStatus (pending/approved/rejected, migration
  20260810110642), pending/rejected users cannot sign in (provider +
  requireUser + explicit login-page messages), Registrations gained the
  Awaiting-approval queue with Approve/Reject (admin API
  /api/b-systems/registrations/[id]) plus an admin bell notification per
  request, no auto-login after signup; (3) won-deal math barriers
  server-enforced in wonDealSchema with live totals in the milestone tab —
  milestone values total the estimated value, milestone commissions total
  the commission % (±EGP 1), per-milestone end ≥ start, milestones
  strictly chronological; handleRoute now surfaces the first zod issue
  message to every form; (4) printable branded commission-statement
  document at /b-systems/statements/[id]/document (admin + the statement's
  closer), token-driven branding, print CSS strips chrome, linked from
  Statements and Payments codes; (5) lead detail shows every creation
  field always, Edit offered to the lead's OWNER (API access rules
  unchanged), modal-crop root cause fixed (fill-mode backwards releases
  Chromium containing blocks), required controls show an automatic star,
  boards render full-bleed (scrollbar-safe breakout), owner buckets are
  color-coded chips (internal indigo / agent magenta / partner pink /
  admin navy). Dashboard enhanced: count-up KPI numbers via AnimatedValue,
  growing chart meters with stagger, stage-strip bar reveals, varied KPI
  accent dots, live date line, pulsing bell badge — all disabled under
  prefers-reduced-motion. Test infra hardened: embedded-Postgres test/e2e
  instances now use UNIQUE per-run data dirs + per-run pid-derived ports
  (crashed runs left Windows zombie sockets/shared-memory on fixed ports).
  Verified: tsc clean, vitest 71/71 (+7: snap-back tokens, approval cycle
  service, won-deal math), Playwright 13/13 (journey4 reworked to
  request→approve→email-then-phone sign-in; security-rbac approves via
  API; NEW impersonation journey; journey1's KPI reads wait for the
  count-up to settle) — TESTING Run 019.
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: on copy approval, build the deferred /portal landing
  sections (R23); obtain founder confirmation on Lama Sans intermediate
  cuts (R5/A-13); founder to set a secure storage routine for backup
  exports (ADR-032); change the admin password after first production
  login (Entry 012 flag); production deploy per ADR-033 (Entry 014
  item (f)).
- Blockers: none.
- Needs founder confirmation: (a) Lama Sans intermediate cuts (R5/A-13);
  (b) the portal marketing copy draft (pending approval, R23); (c) the
  standing REQUIREMENTS-V2 [A] defaults and the carried items thread —
  items (1)–(14), see Entries 001–009 — except the V2 §8 auto-password
  default (superseded by the founder directive in Entry 015); (d)
  password123 is a weak production credential — change it after first
  production login (see Entry 012's caveat on seed re-runs); (e) ADR-032
  backup exports embed password hashes and every uploaded file — store
  backups securely; (f) production needs a DATABASE_URL (postgresql://…),
  `prisma migrate deploy` at boot, and a one-time seed for the admin
  account (ADR-033).

## Entry 017 — 2026-08-11 — Founder V4 batch: Partnership CRM drag board, admin edit/delete, board alignment
- Done: Founder V4 batch on the Partnership CRM (all founder-directed).
  (1) The partners board is now draggable like the main CRM:
  `dragEnabled: true` in src/lib/pipeline-engine/configs/partners.ts —
  the shared engine already treats a drag as the matching action (same
  trigger ids), so the PP gates apply unchanged; `prospectEventSchema`
  (src/lib/services/partners.ts) gained the `{type:"drag", to}` variant;
  NEW src/components/partners/PartnersBoard.tsx (dnd-kit) — a drop opens
  the target stage's form in a modal (numbers picker with pre-checked
  card numbers, follow-up, meeting, the PP-4 Won completeness gate, lost
  reason), cancel reverts, drop onto Lead commits directly (intake return
  needs no form), terminal cards toast "Won and Lost cards can no longer
  be moved"; ProspectEventPanel refactored to export
  `prospectGroupPayload` + `ProspectGroupFields` so the panel and the
  board share one source of stage-form truth; `PartnersPipelineBody`
  (src/components/partners/pages.tsx) now feeds the dnd board — the old
  static board removed. (2) Admin edit + delete for pipeline cards and
  directory partners: services `deleteProspect` (cascades stage records +
  recordings incl. stored files; a converted card also removes its
  directory Partner; attributed leads survive with attribution nulled),
  `updatePartnerSchema`/`updatePartner`, `deletePartner` (attribution
  nulled; the login account survives — removable in Users); DELETE added
  to /api/b-systems/partners-pipeline/[id]; NEW /api/b-systems/partners/[id]
  with PATCH + DELETE (requireBsAdmin); NEW
  src/components/partners/manage.tsx (EditProspectButton,
  EditPartnerButton, DeleteEntityButton with inline confirm step) wired
  into both detail pages' page-heads. (3) Wide-screen layout fix ("all
  crammed on the right"): `.board` in src/themes/design-system.css now
  uses `padding-inline: calc(max(var(--page-pad, 26px), 50vw - 640px +
  var(--page-pad, 26px)) - 8px)` so full-bleed board columns start at the
  centered max-w-7xl content edge; both detail pages moved to the
  standard page-head + page-actions layout. Verified: tsc clean,
  vitest 83/83, next build clean, Playwright 16 passed / 2 audit-opt-in
  skipped (TESTING Run 020). No new ADR — behavior follows existing
  SPEC/engine semantics and founder directives already logged.
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: on copy approval, build the deferred /portal landing
  sections (R23); obtain founder confirmation on Lama Sans intermediate
  cuts (R5/A-13); founder to set a secure storage routine for backup
  exports (ADR-032); change the admin password after first production
  login (Entry 012 flag); production deploy per ADR-033 (Entry 014
  item (f)).
- Blockers: none.
- Needs founder confirmation: (a) Lama Sans intermediate cuts (R5/A-13);
  (b) the portal marketing copy draft (pending approval, R23); (c) the
  standing REQUIREMENTS-V2 [A] defaults and the carried items thread —
  items (1)–(14), see Entries 001–009 — except the V2 §8 auto-password
  default (superseded by the founder directive in Entry 015); (d)
  password123 is a weak production credential — change it after first
  production login (see Entry 012's caveat on seed re-runs); (e) ADR-032
  backup exports embed password hashes and every uploaded file — store
  backups securely; (f) production needs a DATABASE_URL (postgresql://…),
  `prisma migrate deploy` at boot, and a one-time seed for the admin
  account (ADR-033).

## Entry 018 — 2026-08-11 — PRODUCTION INCIDENT: uploaded files lost on redeploy (code fixed; founder host action required)
- Done: production incident fixed — founder clicked a statement's proof
  link and got {"error":"File missing from storage"} (BUG-004, ADR-035).
  Root cause: uploads lived in `<cwd>/uploads` INSIDE the app container;
  the host rebuilds the container on every deploy, wiping all uploaded
  files (payment proofs, CVs, recordings, proposal/contract PDFs), while
  the external Postgres kept the attachment rows — the UI kept linking
  blobs that no longer existed. Shipped: (1) src/lib/storage/index.ts —
  storage root honors the UPLOADS_DIR env (default `<cwd>/uploads`
  unchanged); exported uploadsDir()/uploadsDirConfigured(); the DURABLE
  fix needs the founder host action below. (2)
  src/lib/services/statements.ts — NEW replaceStatementProof() (paid
  statements only; swaps the proof attachment; deletes old files after
  commit; deletes the NEW file if the transaction fails so nothing
  orphans; activity trigger "proof_replaced"); listStatements(),
  paymentsFor(), statementDocument() now probe storage per proof and
  return a fileOk flag. (3) PUT /api/b-systems/statements/[id]/paid =
  replace proof (admin only). (4) Missing-file UI states: admin
  Statements shows "proof file missing" + a Re-upload proof control
  (plus a Replace proof control when the file is fine) — ReplaceProofForm
  in src/components/bsystems/statements.tsx; the closer Payments page
  shows "proof file missing — ask the admin to re-upload it" instead of
  a dead link; the printable statement document omits its "Payment proof
  on file" line when the blob is gone; partner prospect detail shows
  "Recording file missing" instead of a dead audio/video player (probe
  added in getProspectDetail). (5) src/app/api/files/[id]/route.ts —
  browser navigations to a missing file get a styled standalone HTML
  explanation page (what happened, how to fix); API/media requests keep
  the JSON 404. (6) /api/health gained an `uploads` diagnostic section:
  dir path, persistentDirConfigured, writable probe, scan of up to 500
  attachments counting files missing from storage (sample shows opaque
  storage keys only, never filenames — the endpoint is public), hints
  instructing the persistent-volume setup; `ok` now also requires
  uploads writable (missing files alone do not flip it). Verified: tsc
  clean, vitest 84/84, next build clean, Playwright 16 passed / 2
  audit-opt-in skipped — TESTING Run 021 — including an 18-agent
  adversarial review (3 lenses × verify) whose confirmed findings were
  all fixed in-round (health filename leak → opaque keys; orphaned file
  on failed replace tx → cleanup catch; silent broken recording players
  → fileOk badge; dead proof link on closer Payments → badge; printable
  document overclaiming a proof → line omitted) and one deliberately
  ACCEPTED pre-existing tradeoff: the public /api/health disclosure
  (noted in IMPLEMENTATION.md).
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: FIRST — the founder host action in item (g) below (attach
  the persistent volume, set UPLOADS_DIR, redeploy, re-upload lost
  proofs). Then the carried items: on copy approval, build the deferred
  /portal landing sections (R23); obtain founder confirmation on Lama
  Sans intermediate cuts (R5/A-13); founder to set a secure storage
  routine for backup exports (ADR-032); change the admin password after
  first production login (Entry 012 flag); production deploy per ADR-033
  (Entry 014 item (f)).
- Blockers: durable uploads are blocked on the founder host action —
  until the persistent volume is mounted and UPLOADS_DIR set, EVERY
  redeploy wipes uploads again (the code side is complete; nothing
  further to build).
- Needs founder confirmation: (g) NEW — URGENT ACTION (production
  incident 2026-08-11, ADR-035/BUG-004): in the hosting panel attach
  persistent storage (e.g. mount at /data/uploads), set env
  UPLOADS_DIR=/data/uploads, redeploy, then re-upload the lost proof(s)
  via Statements → Re-upload proof — check /api/health
  `uploads.missingFiles` to see how many are gone. Carried: (a) Lama
  Sans intermediate cuts (R5/A-13); (b) the portal marketing copy draft
  (pending approval, R23); (c) the standing REQUIREMENTS-V2 [A] defaults
  and the carried items thread — items (1)–(14), see Entries 001–009 —
  except the V2 §8 auto-password default (superseded by the founder
  directive in Entry 015); (d) password123 is a weak production
  credential — change it after first production login (see Entry 012's
  caveat on seed re-runs); (e) ADR-032 backup exports embed password
  hashes and every uploaded file — store backups securely; (f)
  production needs a DATABASE_URL (postgresql://…), `prisma migrate
  deploy` at boot, and a one-time seed for the admin account (ADR-033).

## Entry 019 — 2026-08-12 — Founder logo fixes: real B-Systems mark on statement document, header logos link to app home
- Done: two founder-directed UI fixes shipped. (1) The printable
  statement document
  (src/app/(bsystems)/b-systems/(app)/statements/[id]/document/page.tsx)
  now renders the real B-Systems logo mark via
  `<BrandLogo brand="bsystems" variant="mark" height={40} />` instead of
  the placeholder "S" gradient square (founder: "use the actual logo of
  bsystems" — same correction as the app header earlier). (2) Header
  logos now link to the CURRENT app's landing, never the platform root
  (founder: "when I click on the logo it takes me to home"): the
  B-Systems header logo+wordmark links to the role's first nav item
  (/b-systems for admin, /b-systems/crm for others) in
  src/app/(bsystems)/b-systems/(app)/layout.tsx; the ByteForce header
  logo links to basePath (/byteforce) in
  src/components/internal/AppNav.tsx. Both links carry aria-labels. No
  ADR — pure UI following the existing brand rules (ADR-006). Verified:
  tsc clean, vitest 84/84, next build clean, Playwright 16 passed / 2
  audit-opt-in skipped — TESTING Run 022.
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: (carried from Entry 018) FIRST — the founder host action
  in item (g) below (attach the persistent volume, set UPLOADS_DIR,
  redeploy, re-upload lost proofs). Then: on copy approval, build the
  deferred /portal landing sections (R23); obtain founder confirmation
  on Lama Sans intermediate cuts (R5/A-13); founder to set a secure
  storage routine for backup exports (ADR-032); change the admin
  password after first production login (Entry 012 flag); production
  deploy per ADR-033 (Entry 014 item (f)).
- Blockers: durable uploads remain blocked on the founder host action
  (Entry 018 item (g)) — until the persistent volume is mounted and
  UPLOADS_DIR set, every redeploy wipes uploads again (the code side is
  complete).
- Needs founder confirmation: (g) URGENT ACTION, carried from Entry 018
  (production incident 2026-08-11, ADR-035/BUG-004): in the hosting
  panel attach persistent storage (e.g. mount at /data/uploads), set env
  UPLOADS_DIR=/data/uploads, redeploy, then re-upload the lost proof(s)
  via Statements → Re-upload proof — check /api/health
  `uploads.missingFiles` to see how many are gone. Carried: (a) Lama
  Sans intermediate cuts (R5/A-13); (b) the portal marketing copy draft
  (pending approval, R23); (c) the standing REQUIREMENTS-V2 [A] defaults
  and the carried items thread — items (1)–(14), see Entries 001–009 —
  except the V2 §8 auto-password default (superseded by the founder
  directive in Entry 015); (d) password123 is a weak production
  credential — change it after first production login (see Entry 012's
  caveat on seed re-runs); (e) ADR-032 backup exports embed password
  hashes and every uploaded file — store backups securely; (f)
  production needs a DATABASE_URL (postgresql://…), `prisma migrate
  deploy` at boot, and a one-time seed for the admin account (ADR-033).

## Entry 020 — 2026-08-12 — Per-lead team chat with @mentions (founder V5)
- Done: founder V5 feature shipped — a mini chat inside every lead
  (founder: "a mini chat inside every lead so that we can ask questions
  and mention each other... so that when we talk to the lead, we have
  the full picture") — ADR-036. (1) Schema: new LeadComment model
  (leadId FK cascade; authorUserId FK set-null + persisted authorLabel
  so threads survive account deletion; body ≤2000; mentions JSON) —
  migration 20260812113153_lead_comments; synced into the backup MODELS
  (src/lib/services/backup.ts) and src/tests/db-reset.ts;
  Notification.type comment updated (meeting_request | ready_to_close |
  registration | mention). (2) Service src/lib/services/comments.ts:
  mentionableUsersFor(leadId) = exactly who passes requireLeadAccess
  (ByteForce staff / B-Systems admins + internal-sales on
  internal-bucket leads + the owner ONLY while holding an
  agent/partner/admin role — role changes stop the leak), active +
  approved only; resolveMentions server-side, word-boundaried (no "@Ali"
  inside "@Alina" or emails), longest-name-first with span masking;
  addLeadComment writes the comment, per-mention bell notifications
  (type "mention", self-mentions skipped), and an activity-log row (new
  LOG_ACTIONS action "comment", trigger "lead_chat"). (3) Routes:
  POST /api/b-systems/leads/[id]/comments and
  /api/byteforce/leads/[id]/comments via shared makeCommentsPost(brand)
  (src/lib/api/leadComments.ts) — requireLeadAccess + route brand must
  match the lead's brand. Impersonation transparency: an acting-as
  message is labeled "Name (via AdminName)" in the thread, the mention
  notification title, and the activity log (CurrentUser now carries
  impersonatorId from the session). (4) UI
  src/components/shared/LeadChat.tsx on BOTH lead detail pages
  (B-Systems unified + ByteForce): thread with mention chips,
  auto-scroll to the newest message, caret-aware @ autocomplete composer
  (emails never trigger it; ↑/↓ + Enter/Tab keyboard pick; Escape
  dismisses; Enter sends when no suggestions are open), suggestions
  render in-flow (never clipped by card overflow); token-driven
  `.chat-*` CSS block in design-system.css. (5) Notifications hardening:
  markNotificationRead is now ownership-checked (own rows; admins also
  admin-broadcast rows — closes a pre-existing IDOR where any B-Systems
  role could mark any notification read); NEW ByteForce bell
  (NotificationsBell parameterized with apiBase/leadPathBase, mounted in
  the ByteForce header) reading new /api/byteforce/notifications routes
  — ByteForce mentions are now deliverable; ByteForce mention rows carry
  NO lead deep-link by design (ADR-036) — the body names the lead
  instead. Verified: tsc clean, vitest 92/92, next build clean,
  Playwright 16 passed / 2 audit-opt-in skipped — TESTING Run 023 —
  including a 26-agent adversarial review workflow (security /
  correctness-UX / consistency lenses) that confirmed 17 findings (incl.
  two HIGH UI bugs: suggestion popup clipped by card overflow:hidden,
  newest message scrolled out of view); ALL fixed pre-ship except one
  deliberately ACCEPTED behavior — an unresolved @mention (typo /
  non-mentionable name) fails silently server-side and renders as plain
  text without a chip (IMPLEMENTATION.md note).
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: (carried from Entry 018) FIRST — the founder host action
  in item (g) below (attach the persistent volume, set UPLOADS_DIR,
  redeploy, re-upload lost proofs). Then: on copy approval, build the
  deferred /portal landing sections (R23); obtain founder confirmation
  on Lama Sans intermediate cuts (R5/A-13); founder to set a secure
  storage routine for backup exports (ADR-032); change the admin
  password after first production login (Entry 012 flag); production
  deploy per ADR-033 (Entry 014 item (f)).
- Blockers: durable uploads remain blocked on the founder host action
  (Entry 018 item (g)) — until the persistent volume is mounted and
  UPLOADS_DIR set, every redeploy wipes uploads again (the code side is
  complete).
- Needs founder confirmation: (g) URGENT ACTION, carried from Entry 018
  (production incident 2026-08-11, ADR-035/BUG-004): in the hosting
  panel attach persistent storage (e.g. mount at /data/uploads), set env
  UPLOADS_DIR=/data/uploads, redeploy, then re-upload the lost proof(s)
  via Statements → Re-upload proof — check /api/health
  `uploads.missingFiles` to see how many are gone. Carried: (a) Lama
  Sans intermediate cuts (R5/A-13); (b) the portal marketing copy draft
  (pending approval, R23); (c) the standing REQUIREMENTS-V2 [A] defaults
  and the carried items thread — items (1)–(14), see Entries 001–009 —
  except the V2 §8 auto-password default (superseded by the founder
  directive in Entry 015); (d) password123 is a weak production
  credential — change it after first production login (see Entry 012's
  caveat on seed re-runs); (e) ADR-032 backup exports embed password
  hashes and every uploaded file — store backups securely; (f)
  production needs a DATABASE_URL (postgresql://…), `prisma migrate
  deploy` at boot, and a one-time seed for the admin account (ADR-033).

## Entry 021 — 2026-08-12 — SSL "Not secure" audit: code side clean, logout http-downgrade fixed (founder Cloudflare action required)
- Done: founder reported production shows "Not secure" (SSL) and is
  checking Cloudflare; asked us to rule out code-side causes. A 3-agent
  audit workflow (absolute-URLs lens, redirect-downgrade lens incl.
  reading the installed Next 16.3 / next-auth 5 beta sources,
  badge-causes/hardening lens) concluded the app is scheme-clean: zero
  external scripts/fonts/CDN/analytics (mixed content impossible), every
  browser-loaded resource same-origin relative, no absolute-URL
  construction, empty next.config, middleware redirects relativized by
  Next itself. ONE real code-reachable downgrade path found and FIXED
  (BUG-005): logout() used signOut({redirectTo}), which absolutizes
  "/login" against the proxy-reported x-forwarded-proto — behind a
  misreporting proxy, clicking Log out emitted
  Location: http://<domain>/login. Fixed in src/lib/auth/actions.ts
  (signOut({redirect: false}) + relative redirect()); verified vitest
  92/92, Playwright 16 passed / 2 audit-opt-in skipped (TESTING Run
  024); pushed as ce5ff36. No ADR — the fix follows the existing
  proxy-trust semantics. HSTS and any http→https 308 redirect
  deliberately NOT shipped (IMPLEMENTATION.md note: under Cloudflare
  "Flexible" SSL an app-level redirect recreates the historical "too
  many redirects" loop; ship only after /api/health `proxy.proto` reads
  "https").
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: FIRST — the founder actions in items (g) and (h) below
  (persistent volume + UPLOADS_DIR; Cloudflare SSL = Full (strict) +
  AUTH_URL env). Once (h) is confirmed via /api/health
  `proxy.proto` === "https", ship the deferred hardening (HSTS with a
  short max-age first, then the http→https redirect). Then the carried
  items: on copy approval, build the deferred /portal landing sections
  (R23); obtain founder confirmation on Lama Sans intermediate cuts
  (R5/A-13); founder to set a secure storage routine for backup exports
  (ADR-032); change the admin password after first production login
  (Entry 012 flag); production deploy per ADR-033 (Entry 014 item (f)).
- Blockers: the "Not secure" badge itself is host/Cloudflare TLS
  configuration — nothing further is fixable code-side (item (h));
  durable uploads remain blocked on the founder host action (Entry 018
  item (g)).
- Needs founder confirmation: (h) NEW ACTION (SSL, this entry): in
  Cloudflare set SSL/TLS mode = Full (strict) — NOT Flexible or Off —
  and check the DNS record is proxied (orange cloud), the certificate
  covers the exact hostname (Universal SSL covers only ONE subdomain
  level), and the zone is not paused; on the host set env
  AUTH_URL=https://<domain> (also fixes NextAuth secure-cookie selection
  when the proxy misreports proto). Diagnostic: GET /api/health —
  `proxy.proto` must read "https". (g) URGENT ACTION, carried from
  Entry 018 (production incident 2026-08-11, ADR-035/BUG-004): in the
  hosting panel attach persistent storage (e.g. mount at /data/uploads),
  set env UPLOADS_DIR=/data/uploads, redeploy, then re-upload the lost
  proof(s) via Statements → Re-upload proof — check /api/health
  `uploads.missingFiles` to see how many are gone. Carried: (a) Lama
  Sans intermediate cuts (R5/A-13); (b) the portal marketing copy draft
  (pending approval, R23); (c) the standing REQUIREMENTS-V2 [A] defaults
  and the carried items thread — items (1)–(14), see Entries 001–009 —
  except the V2 §8 auto-password default (superseded by the founder
  directive in Entry 015); (d) password123 is a weak production
  credential — change it after first production login (see Entry 012's
  caveat on seed re-runs); (e) ADR-032 backup exports embed password
  hashes and every uploaded file — store backups securely; (f)
  production needs a DATABASE_URL (postgresql://…), `prisma migrate
  deploy` at boot, and a one-time seed for the admin account (ADR-033).

## Entry 022 — 2026-08-13 — Full Arabic ⇄ English translation (founder directive)
- Done: founder directive shipped — "translate the whole system... a
  translation button between arabic and english for every single content
  in the entire app" — ADR-037. (1) Hand-rolled i18n, no library:
  src/lib/i18n/ core.ts (Locale en|ar, Msg {en,ar}, tFor, dirFor, cookie
  name), server.ts (getLocale from cookie, default en), actions.ts
  (setLocale server action); LocaleProvider context for client
  components; LanguageToggle (EN | عربي switcher chip) mounted in both
  app headers (desktop .user cluster + mobile nav sheet) and on /login;
  all three root layouts stamp <html lang dir> and mount the provider —
  Arabic renders full RTL (the design system was already
  logical-properties-based). (2) Dictionary modules under
  src/lib/i18n/dict/: labels.ts (stage/lead-type/owner-type helpers —
  engine constants stay English in code, DB, and API payloads;
  translation happens at render), auth.ts, internal.ts, crm.ts,
  admin.ts, partners.ts, chat.ts. Six parallel agents externalized EVERY
  user-visible string across: login+portal+signup, the ByteForce app,
  B-Systems shell/nav/dashboard/CRM/lead detail, won-leads/statements
  (incl. the printable document — bilingual)/payments/users/
  registrations/agents/profile/bell, partners pipeline+directory,
  LeadChat+StageBadge. Browser-tab titles localize via generateMetadata.
  (3) New e2e spec e2e/i18n.spec.ts: toggle → dir=rtl lang=ar + Arabic
  heading → Arabic login flow → back to EN from the app header.
  Verified: tsc clean, vitest 92/92, next build clean, Playwright 17
  passed / 2 audit-opt-in skipped (TESTING Run 025) — EN output stayed
  byte-identical, so the whole existing suite passed unchanged. Known
  limits this round: server-side error strings (zod/service ApiError
  messages surfaced in forms) remain English (translating them needs
  error codes); ByteForce thin-page metadata titles partly English; two
  Arabic terminology choices flagged for founder review — see items
  (i)/(j) below.
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: FIRST — the founder actions in items (g) and (h) below
  (persistent volume + UPLOADS_DIR; Cloudflare SSL = Full (strict) +
  AUTH_URL env). Once (h) is confirmed via /api/health `proxy.proto`
  === "https", ship the deferred hardening (HSTS with a short max-age
  first, then the http→https redirect). i18n follow-ups: design an
  error-code scheme so server-side error strings can localize (item
  (i)); finish the remaining ByteForce thin-page metadata titles; apply
  the founder's verdict on the terminology pair (item (j)). Then the
  carried items: on copy approval, build the deferred /portal landing
  sections (R23); obtain founder confirmation on Lama Sans intermediate
  cuts (R5/A-13); founder to set a secure storage routine for backup
  exports (ADR-032); change the admin password after first production
  login (Entry 012 flag); production deploy per ADR-033 (Entry 014 item
  (f)).
- Blockers: durable uploads remain blocked on the founder host action
  (Entry 018 item (g)); the "Not secure" badge remains host/Cloudflare
  TLS configuration (Entry 021 item (h)). Nothing blocked the i18n work
  itself.
- Needs founder confirmation: (i) NEW (this entry, ADR-037): server-side
  error strings (zod/service ApiError messages surfaced in forms) remain
  English this round — translating them needs an error-code scheme;
  confirm whether/when to prioritize it. (j) NEW (this entry): two
  Arabic terminology choices need review — "CRM" is rendered as
  "المبيعات" and "Retainer" as "عقد دوري"; confirm or supply preferred
  terms. (h) carried from Entry 021 (SSL): in Cloudflare set SSL/TLS
  mode = Full (strict) — NOT Flexible or Off — and check the DNS record
  is proxied (orange cloud), the certificate covers the exact hostname
  (Universal SSL covers only ONE subdomain level), and the zone is not
  paused; on the host set env AUTH_URL=https://<domain> (also fixes
  NextAuth secure-cookie selection when the proxy misreports proto).
  Diagnostic: GET /api/health — `proxy.proto` must read "https". (g)
  URGENT ACTION, carried from Entry 018 (production incident 2026-08-11,
  ADR-035/BUG-004): in the hosting panel attach persistent storage
  (e.g. mount at /data/uploads), set env UPLOADS_DIR=/data/uploads,
  redeploy, then re-upload the lost proof(s) via Statements → Re-upload
  proof — check /api/health `uploads.missingFiles` to see how many are
  gone. Carried: (a) Lama Sans intermediate cuts (R5/A-13); (b) the
  portal marketing copy draft (pending approval, R23); (c) the standing
  REQUIREMENTS-V2 [A] defaults and the carried items thread — items
  (1)–(14), see Entries 001–009 — except the V2 §8 auto-password default
  (superseded by the founder directive in Entry 015); (d) password123 is
  a weak production credential — change it after first production login
  (see Entry 012's caveat on seed re-runs); (e) ADR-032 backup exports
  embed password hashes and every uploaded file — store backups
  securely; (f) production needs a DATABASE_URL (postgresql://…),
  `prisma migrate deploy` at boot, and a one-time seed for the admin
  account (ADR-033).

## Entry 023 — 2026-08-13 — Founder board-UX fixes: card text overflow, whole-card open, drag layering
- Done: three founder-reported bugs on the CRM board cards fixed on BOTH
  boards (B-Systems CRM BsBoard + Partnership PartnersBoard share the
  .bcard system). (1) Text overflow: a long company/lead name clipped
  past the card edge — the name row's flex children now shrink
  (min-width: 0), wrap anywhere, and clamp at two lines
  (design-system.css .bcard-name / .bcard-rep / .bcard-meta; CSS only,
  no markup text changes). (2) The whole card now opens the lead
  (BsBoard → /b-systems/crm/lead/[id]; PartnersBoard →
  /b-systems/partners-pipeline/[id]): container onClick + cursor:
  pointer; a suppressClickRef set in onDragEnd (cleared 150ms later)
  swallows the click the browser fires on drop, so a completed drag
  never navigates; the inner name <Link> kept untouched (e2e hooks).
  (3) The dragged card no longer disappears behind neighboring columns:
  .col's overflow:hidden was clipping it — the column hosting the
  active drag now carries data-drag-origin (overflow: visible +
  position: relative + z-index above its z-auto siblings), the lifted
  card raises its own z-index, and .col-bar carries its own top radius
  so the corners stay rounded. EN rendered output stayed
  byte-identical. Verified: tsc clean, vitest 92/92, Playwright
  journey3/4/5 + qa-sweep + i18n 10/10, full suite 17 passed / 2
  audit-opt-in skipped (TESTING Run 026).
- In progress: R23 portal marketing copy draft — still with the founder
  for sign-off (carried from Entry 011).
- Next steps: unchanged from Entry 022 — FIRST the founder actions in
  items (g) and (h) below (persistent volume + UPLOADS_DIR; Cloudflare
  SSL = Full (strict) + AUTH_URL env), then the deferred hardening
  (HSTS short max-age first, then the http→https redirect); the i18n
  follow-ups (error-code scheme for item (i), remaining ByteForce
  thin-page metadata titles, founder's terminology verdict for item
  (j)); then the carried items (R23 landing sections on copy approval,
  Lama Sans intermediate cuts R5/A-13, ADR-032 secure backup routine,
  admin password change after first production login, production deploy
  per ADR-033).
- Blockers: durable uploads remain blocked on the founder host action
  (Entry 018 item (g)); the "Not secure" badge remains host/Cloudflare
  TLS configuration (Entry 021 item (h)). Nothing blocked the board
  fixes themselves.
- Needs founder confirmation: (i) carried from Entry 022 (ADR-037):
  server-side error strings (zod/service ApiError messages surfaced in
  forms) remain English this round — translating them needs an
  error-code scheme; confirm whether/when to prioritize it. (j) carried
  from Entry 022: two Arabic terminology choices need review — "CRM" is
  rendered as "المبيعات" and "Retainer" as "عقد دوري"; confirm or
  supply preferred terms. (h) carried from Entry 021 (SSL): in
  Cloudflare set SSL/TLS mode = Full (strict) — NOT Flexible or Off —
  and check the DNS record is proxied (orange cloud), the certificate
  covers the exact hostname (Universal SSL covers only ONE subdomain
  level), and the zone is not paused; on the host set env
  AUTH_URL=https://<domain> (also fixes NextAuth secure-cookie
  selection when the proxy misreports proto). Diagnostic: GET
  /api/health — `proxy.proto` must read "https". (g) URGENT ACTION,
  carried from Entry 018 (production incident 2026-08-11,
  ADR-035/BUG-004): in the hosting panel attach persistent storage
  (e.g. mount at /data/uploads), set env UPLOADS_DIR=/data/uploads,
  redeploy, then re-upload the lost proof(s) via Statements → Re-upload
  proof — check /api/health `uploads.missingFiles` to see how many are
  gone. Carried: (a) Lama Sans intermediate cuts (R5/A-13); (b) the
  portal marketing copy draft (pending approval, R23); (c) the standing
  REQUIREMENTS-V2 [A] defaults and the carried items thread — items
  (1)–(14), see Entries 001–009 — except the V2 §8 auto-password default
  (superseded by the founder directive in Entry 015); (d) password123 is
  a weak production credential — change it after first production login
  (see Entry 012's caveat on seed re-runs); (e) ADR-032 backup exports
  embed password hashes and every uploaded file — store backups
  securely; (f) production needs a DATABASE_URL (postgresql://…),
  `prisma migrate deploy` at boot, and a one-time seed for the admin
  account (ADR-033).

## Entry 024 — 2026-08-13 — Founder board-UX round, part 2: the board's Owner select was empty (ADR-038)
- Done: root-caused the founder's "the owner in the lead is still
  missing". The reps prop threading (CRM board page → BsBoard →
  GroupFieldsV2, and the mirrored PartnersBoard path) was already
  correct — the real cause was the DATA source: listReps("bsystems")
  reads SalesRep cards, and bsystems cards exist only via the demo
  seed (skipped in production by design) — no B-Systems screen calls
  POST /api/b-systems/reps (§6.1 Sales Reps is ByteForce-only). On a
  live system the Owner select therefore rendered only "—" in EVERY
  admin/sales stage form (board drag modal, lead detail panel,
  partners pipeline forms). Fix (ADR-038): new listBsOwnerReps() in
  src/lib/services/sales-reps.ts auto-provisions a bsystems SalesRep
  card for every ACTIVE bsystems_sales account (exact-name match,
  idempotent) and returns the card list; all five bsystems Owner call
  sites switched to it. No schema change, no migration — production
  self-heals on the first page view. EN rendered output byte-identical.
  Verified: tsc clean, vitest 92/92, Playwright full 17 passed / 2
  audit-opt-in skipped (TESTING Run 027). Ships in one commit with
  Entry 023's board card fixes.
- In progress: unchanged from Entry 023.
- Next steps: unchanged from Entry 023.
- Blockers: none for this fix; the founder host actions in Entry 023
  items (g)/(h) still stand.
- Needs founder confirmation: the Owner list is now the ACTIVE
  B-Systems sales accounts (role bsystems_sales) — an admin appears
  only when that account also holds the sales role (A-8 allows one
  account carrying both). Confirm this roster; if admins should always
  be selectable as follow-up owners, the list will include them.
  Carried items unchanged — see Entry 023.

## Entry 025 — 2026-08-14 — Founder feature: "didn't answer" marker on the main CRM board (ADR-039)
- Done: built end-to-end per the founder directive ("a button that
  indicates that this lead didn't answer, and it appears on the card
  in the actual CRM... just so we know"), mirroring the ready-to-close
  pattern: Lead.noAnswer + migration (20260813205545_lead_no_answer);
  setNoAnswer service (activity-logged triggers no_answer /
  no_answer_cleared, no stage change, no notification); POST
  /api/b-systems/leads/[id]/no-answer behind requireLeadAccess (any
  role with lead access); board-card toggle ("Didn't answer" /
  "Answered — clear flag") with the same drag/navigation click guards
  as the RTC button; "No answer" chip on the card and the lead detail
  header (.badge--noanswer, danger tokens, token-driven); three new
  Msg {en, ar} strings, existing EN byte-identical. B-Systems only —
  the partnership pipeline keeps its separate Didn't Answer STAGE.
  Tests: +1 vitest integration (93/93), +1 e2e spec plus a
  security-rbac 403 line (full suite 18 passed / 2 audit-opt-in
  skipped), tsc clean (TESTING Run 028).
- In progress: unchanged from Entry 024.
- Next steps: unchanged from Entry 024.
- Blockers: none new; Entry 023 founder host actions (g)/(h) stand.
- Needs founder confirmation: carried from Entry 024 (Owner-list
  roster = active sales accounts) and the Entry 023 thread. Nothing
  new — the flag follows the directive directly.

## Entry 026 — 2026-08-14 — Founder bug: ByteForce CRM board hid intake leads (ADR-040)
- Done: root-caused "the CRM in ByteForce is not responding to the
  leads — I added a lead and it's still very empty": CrmBoardBody
  implemented SPEC §6.3 literally — five columns, intake excluded from
  BOTH the query and the columns — so a newly added lead (stage "new")
  never appeared on /byteforce/crm until its first stage move. NOT an
  assignment bug: the board query never filtered by rep, and unassigned
  leads already render the "Unassigned" label. Fix (ADR-040): the board
  uses the full engine stage set — a leading New column like the
  B-Systems board; intake cards show their creation datetime (data
  only, no new strings, EN byte-identical). journey1 extended: the
  fresh lead must be visible in the New column before any transition.
  Verified: tsc clean, vitest 93/93, Playwright full 18 passed / 2
  audit-opt-in skipped (TESTING Run 029).
- In progress: unchanged from Entry 025.
- Next steps: unchanged from Entry 025.
- Blockers: none new; Entry 023 founder host actions (g)/(h) stand.
- Needs founder confirmation: none new — the change implements the
  founder's report directly (§6.3 override logged in ADR-040). Carried:
  see Entries 023–025.

## Entry 027 — 2026-08-14 — Founder: the no-answer flag clears itself when the card moves (ADR-039 addendum)
- Done: per the founder ("make sure the no answer flag automatically
  disappears when the card moves — which indicates it has been answered
  and moved into the pipeline"): in applyLeadEvent, a successful
  transition that actually changes the stage now clears Lead.noAnswer
  in the SAME transaction/update, logging the existing
  "no_answer_cleared" trigger only when the flag was actually set (no
  noise rows). Direction is universal — ANY stage change clears it,
  including a move back to New: any move signals contact was made
  (ADR-039 addendum; DECISIONS stays append-only so the addendum lives
  here). Manual toggling from the card is unchanged. Verified: tsc
  clean, vitest 94/94 (+1 test in the ADR-039 describe), Playwright
  full 18 passed / 2 audit-opt-in skipped (TESTING Run 030).
- In progress: unchanged from Entry 026.
- Next steps: unchanged from Entry 026.
- Blockers: none new.
- Needs founder confirmation: none new — implements the directive
  directly. Carried: see Entries 023–025.

## Entry 028 — 2026-08-14 — Founder feature: the To-Do page (ADR-041)
- Done: /b-systems/todo (all four roles) and /byteforce/todo (staff),
  nav item "To-Do" in both apps, rendering a plain two-section list —
  Overdue (danger accent, only when nonempty) and Today — of everything
  dated in the system: live follow-ups and arranged meetings (scoped:
  admin all / sales internal bucket / agent+partner own leads /
  ByteForce staff all byteforce), plus admin-only rows for partnership
  prospects, pending statements (expectedDate), and open milestones
  (expectedEnd). Cairo calendar-day windowing (DST-safe), "no fancy
  stuff": time + kind chip + linked name per row, "Nothing due today."
  empty state. All new strings Msg {en, ar}
  (src/lib/i18n/dict/todo.ts); existing EN byte-identical. New service
  src/lib/services/todo.ts (read-only projection, ADR-041). Tests: +4
  vitest (98/98), +1 e2e spec (19 passed / 2 skipped), tsc clean
  (TESTING Run 031).
- In progress: unchanged from Entry 027.
- Next steps: founder batch queued — leads-page filters/ordering,
  ByteForce board full parity (drag + forms + flags), lead archiving.
- Blockers: none new.
- Needs founder confirmation: proposals carry no due date of their own
  — they surface via the follow-up every sent proposal auto-creates
  (T-5); say the word if dated proposal rows are wanted (schema
  addition). Carried: see Entries 023–025.

## Entry 029 — 2026-08-14 — Founder: leads-list filters (stage/type/owner) + ordering
- Done: /b-systems/leads gained a plain GET-form filter row — Stage,
  Type, and Owner-bucket selects (each with "Any") plus a Sort select:
  "Newest added" (createdAt desc), "Recently updated" (updatedAt desc —
  the founder's "last edited"), and "Pipeline priority"
  (closer-to-the-finish first via the stagePriority rank map in NEW
  src/lib/services/lead-sort.ts; won/lost close the list; ties break by
  recency). Owner keeps the existing owner-bucket keys (the chip nav
  became the owner select — no EN string changed, the chips' labels ARE
  the select options). Server component + searchParams only, no client
  state. New strings as Msg {en, ar} (leadsFilters group). ByteForce's
  /byteforce/leads is a rep-cards GRID, not a lead list — filters do
  not map onto it; DEFERRED unless the founder wants a flat ByteForce
  list too. Verified: tsc clean, vitest 100/100 (+2 unit), Playwright
  19 passed / 2 skipped (TESTING Run 032).
- In progress: founder batch continues — ByteForce board parity, lead
  archiving (extends this filter row with an Archived choice).
- Next steps / Blockers: unchanged otherwise.
- Needs founder confirmation: whether /byteforce/leads should also get
  a flat filterable list view (its current §6.1 shape is rep cards).
  Carried: see Entries 023–028.

## Entry 030 — 2026-08-14 — Founder: ByteForce board full parity with the B-Systems board (ADR-042)
- Done: dragEnabled flipped on the internal pipeline config (founder
  override of A-7; the transition test's drag-rejection case rewritten
  accordingly). NEW InternalBoard client component ports the whole
  BsBoard experience to /byteforce/crm: drag & drop where the drop
  opens the stage's INTERNAL form in the modal (field groups now
  exported from LeadEventPanel — one source), whole-card click with the
  post-drag click guard, drag layering, count pills, and the
  didn't-answer toggle + chip (NEW POST
  /api/byteforce/leads/[id]/no-answer, requireBrandStaff guard). The
  ByteForce lead detail header shows the "No answer" chip. All modal
  copy reuses existing Msgs — zero new strings, EN byte-identical.
  Verified: tsc clean, vitest 100/100, Playwright 20 passed / 2
  audit-opt-in skipped incl. the new byteforce-board spec (TESTING Run
  033).
- In progress: founder batch continues — lead archiving next.
- Next steps / Blockers: unchanged otherwise.
- Needs founder confirmation: none new. Carried: see Entries 023–029.

## Entry 031 — 2026-08-14 — Founder: lead archive (ADR-043)
- Done: Lead.archived + archivedAt (+migration), setArchived service
  (activity-logged archived/unarchived), archive routes for both brands
  (B-Systems behind requireLeadAccess, ByteForce behind
  requireBrandStaff), and the exclusion sweep: both boards, Leads
  default lists, rep-card + unassigned counts, all lead-based dashboard
  numbers, admin-home external pipeline, and the To-Do projection.
  Archive UI: Archive (inline confirm) / Unarchive on both lead detail
  pages + "Archived" badge in the headers (.badge--archived, tokens);
  the B-Systems Leads filter row gained an Active/Archived view select
  (Archived IS the archive); ByteForce rep-leads tables got a matching
  Active/Archived toggle. Money-trail surfaces (clients, won leads,
  statements, payments) deliberately keep archived leads' records. New
  strings as Msg {en, ar} (archiveMsgs). Verified: tsc clean, vitest
  101/101, Playwright 21 passed / 2 audit-opt-in skipped (TESTING Run
  034).
- In progress: —
- Next steps: founder review of the whole batch (Entries 027–031).
- Blockers: none new.
- Needs founder confirmation: agents/partners can archive their OWN
  leads but have no archive list of their own — restoring needs the
  lead URL or the admin's Archived view; say the word if agents should
  get an Archived toggle on their board/list too. Carried: see Entries
  023–029.

## Entry 032 — 2026-08-14 — Batch hardening round: eight adversarial-review fixes
- Done: (1) ARCHIVE WRITE-GUARD (ADR-043 addendum): applyLeadEvent,
  markReadyToClose, setNoAnswer, and updateLead now reject on archived
  leads (ApiError 400 "Unarchive this lead first" — English pending the
  error-code scheme, Entry 022 item (i)); chat comments and
  archive/unarchive stay allowed; both lead detail pages hide the event
  panel/edit form when archived and show the archivedNote Msg {en, ar}.
  (2) TO-DO LATEST-RECORD: todoFor now picks the TRUE latest record per
  lead/prospect first (across follow-ups, meetings, AND proposals — the
  B-6 groupless proposal-sent return case) and only then checks it is
  the matching live kind; stale follow-ups and stale arranged meetings
  can no longer resurface. (3) ADR-043 CLARIFICATION: the To-Do's
  admin money rows (pending statements, open milestones) now exclude
  ARCHIVED leads' records — tasks leave with the lead; the
  Statements/Won Leads PAGES still show the records (money-trail rule
  unchanged). (4) DST: Egypt's spring-forward happens AT midnight, so
  the transition day's 00:00 does not exist — cairoDayWindow now clamps
  to the first existing instant (post-jump 01:00); pinned tests on
  2026-04-23/24 and the fall-back day. (5) The ByteForce Unassigned
  card now renders when unassigned leads exist active OR archived
  (countUnassignedArchived) — the archive stays reachable. (6) ADR-042
  ADDENDUM: internal drag back to intake logs T-0 (the internal generic
  move id, mirroring B-1/PP-3's fallback role) instead of "?".
  (7) Formless drag-to-New failures now surface through the board toast
  on BOTH boards (InternalBoard and BsBoard) instead of a hidden modal
  error state. Verified: tsc clean, vitest 106/106 (+5), Playwright 21
  passed / 2 audit-opt-in skipped (TESTING Run 035).
- Review claims REFUTED as documented tradeoffs (re-asserted so future
  reviews don't re-litigate): (a) the admin's Agents/Partners detail
  tables keeping archived rows is INTENTIONAL — they are management
  views, per ADR-043's consequences; (b) money-trail surfaces (clients,
  won leads, statements, payments) keeping archived leads' records is
  INTENTIONAL per ADR-043 (the To-Do task rows were the inconsistency,
  fixed in (3)); (c) the non-admin archived-view gap (agents/partners
  have no archive list of their own) was already flagged for founder
  confirmation in Entry 031 — not a defect, an open product question.
- In progress: —
- Next steps: founder review of the batch (Entries 027–032).
- Blockers: none new.
- Needs founder confirmation: carried — see Entries 023–031 (incl. the
  Entry 031 agent archive-list question).

## Entry 033 — 2026-08-14 — Founder: Leads filter sidebar + universal search (ADR-044)
- Done: FILTER SIDEBAR — the cramped top strip on /b-systems/leads is
  gone; every control (Search, Owner, Stage, Type, Sort, View) now sits
  in a labelled start-side card beside the table (grid, logical
  properties, tokens only, new .filter-* block in
  src/themes/design-system.css). Under 900px the same card collapses
  behind a "Filters" disclosure (LeadsFilterPanel client component)
  carrying a chip that counts the non-default filters, so the table
  keeps the full width at 390px; the desktop media query re-opens the
  body regardless of the toggle state. Still a plain GET form with the
  SAME param names (owner/stage/type/sort/view — old links keep
  working), plus a "Clear filters" reset link shown only when something
  is active. The sidebar costs the table ~230px, so the leads table got
  .table--wrap (prose cells wrap; chips and the date stay on one line)
  — all seven columns fit again at 1440.
  UNIVERSAL SEARCH — new `q` param → listBsLeads({ search }) →
  leadSearchWhere: server-side, case-insensitive contains over lead
  name OR companyName OR number, plus a digits-only number match when
  the query looks like a phone number, so "010 123" finds 0101234567.
  Never client-filtered. A dead query gets its own empty state ("No
  leads match these filters.") instead of the bucket message. All new
  strings are Msg {en, ar} (Search/بحث, "Name, company or number"/
  "الاسم أو الشركة أو الرقم", Filters/التصفية, Clear filters/مسح
  التصفية, View/العرض); every existing English string is byte-identical.
  BUG-006 / ADR-044 — verifying the search in Arabic exposed a real
  defect underneath the feature: the local Postgres clusters were
  initialised WIN1252 (Windows locale), so ARABIC TEXT COULD NOT BE
  STORED OR SEARCHED AT ALL (22P05 → 500 on the leads page). Fixed at
  the source: initdb now runs `-E UTF8 --locale=C` for every cluster,
  and a pre-existing non-UTF8 data dir triggers a named warning on
  start. Verified: tsc clean, vitest 112/112 (+6), Playwright 22 passed
  / 2 audit-opt-in skipped (TESTING Run 036); screenshots reviewed at
  1440/1024/768/390 and in Arabic RTL. brand-auditor run on the diff:
  tokens, brand scope, pink/gradient rules and bilingual strings clean;
  it caught one real RTL defect — the disclosure caret is drawn with
  logical borders, so under dir="rtl" the fixed 45° rotation pointed it
  sideways — fixed with mirrored [dir="rtl"] rotations and re-shot in
  Arabic at 390px (down when closed, up when open).
- In progress: —
- Next steps: founder review of the sidebar (density, which control
  order he wants) and of the batch (Entries 027–033).
- Blockers: none new.
- Needs founder confirmation: (i) NEW — the founder's existing local
  database (.pgdata/dev) is still a WIN1252 cluster: it must be deleted
  and recreated (or carried across with an ADR-032 backup
  export/import) before Arabic lead names can be typed on that machine;
  say the word and it can be done with the data preserved. Carried: see
  Entries 023–032 (incl. the Entry 031 agent archive-list question).

## Entry 034 — 2026-08-14 — Founder: "organic" lead type
- Done: LEAD_TYPES gains a fifth member, "organic" (label "Organic",
  Arabic "عميل وارد" — an inbound lead that arrived on its own; chosen
  over the literal "تلقائي"/automatic, which reads as machine-made).
  Appended at the END of the array so no existing dropdown reshuffles.
  Everything downstream is derived, so it appears with no further
  edits: both brands' add/edit lead forms, the partner add-lead form,
  the Leads filter sidebar's Type select, the lead detail, the leads
  tables and board cards — every one maps over LEAD_TYPES and renders
  through leadTypeLabel(). Lead.type is a stored STRING (no DB enum),
  so there is NO migration; the only validation boundary is
  z.enum(LEAD_TYPES) in services/leads.ts, which now accepts it (and
  still refuses anything else). Swept for hardcoded type unions
  (grep campaign_lead / personal_connection): none outside the
  constants, the i18n dict, tests, and the seed. Verified: tsc clean,
  vitest 114/114 (+2), Playwright 22 passed / 2 audit-opt-in skipped
  (TESTING Run 037).
- In progress: CRM-board filters + search (founder request 2), undo
  (founder request 3).
- Next steps: as above.
- Blockers: none new.
- Needs founder confirmation: (i) the Arabic wording for Organic —
  "عميل وارد" (inbound) vs a literal "أورجانيك"; say the word and it
  changes in one line. Carried: see Entries 023–033 (incl. the WIN1252
  local-database recreation in Entry 033).

## Entry 035 — 2026-08-14 — Founder: search + filters on the CRM boards
- Done: the Leads sidebar's filter card now serves the BOARDS too.
  LeadsFilterPanel became the shared components/shared/FilterPanel with
  a `variant` prop: "side" (the Leads list — disclosure under 900px,
  pinned-open sidebar column above it) and "inline" (the boards — a
  disclosure at EVERY width, sitting above the board). Inline is
  deliberate: .board is a full-bleed breakout whose margin-inline math
  (50% − 50vw) is measured against its container, so a fixed side
  column would simply be painted over by the board; and the founder's
  earlier directive was that the board fills the whole page. The card
  keeps the same look, with .filter-card--inline flowing its labelled
  sections into a responsive control grid instead of a tall stack.
  Both panels now open BY THEMSELVES when a filter is active, so the
  applied state is never hidden behind a click.
  B-Systems board (/b-systems/crm): Search + Type for every role, Owner
  for the admin. No Stage (the columns ARE the stages), no Sort (a
  board is not a list), no Active/Archived (ADR-043 — archived leaves
  the board by definition). The admin's five owner-bucket nav links
  moved INTO the card as the Owner select: one place to filter instead
  of two competing controls — flagged below since it costs a one-click
  bucket switch.
  ByteForce board (/byteforce/crm): the same panel with Search + Type
  (ByteForce has no owner buckets; reps have their own pages) —
  CrmBoardBody now takes searchParams.
  Plumbing: leadSearchWhere moved out of bsystems-admin into the shared
  services/lead-search.ts and gained leadTypeWhere; listBsLeads takes
  `type`, listOwnLeads takes `search`+`type`, and the Leads list now
  narrows by type in SQL too (only its stage filter stays in JS). A
  filtered board with nothing left shows "No cards match these
  filters." instead of a wall of empty columns. Verified: tsc clean,
  vitest 116/116 (+2), Playwright 23 passed / 2 audit-opt-in skipped
  (TESTING Run 038); screenshots reviewed at 1440 and 390.
- In progress: undo (founder request 3).
- Next steps: as above.
- Blockers: none new.
- Needs founder confirmation: (i) the CRM board's quick owner tabs
  (Internal / Agents / Partners / Admins) are now the Owner select
  inside the Filters card — switching bucket costs a click more than
  before; say the word and the tabs come back beside the panel.
  Carried: see Entries 023–034.

## Entry 036 — 2026-08-14 — Founder: Undo the last action (ADR-045)
- Done: a real undo, designed conservatively (ADR-045). New UndoEntry
  table (migration 20260814131216_undo_entry): every undoable mutation
  writes ONE row inside its own transaction holding the INVERSE — the
  prior state plus the ids that write created — never a replay log.
  Allowlist: lead stage event (stage + auto-cleared no-answer flag back,
  the group record it created deleted, anything it mutated in place
  restored — proposal sent/sentAt, meeting outcome, meeting reschedule),
  no-answer, ready-to-close, archive/unarchive, lead edit (only the
  edited fields), lead create (deletes the lead), partner-prospect stage
  event (incl. the PP-1 dialed-numbers list). Guards: only the author
  may undo; only their latest unconsumed entry; only within 10 minutes;
  refused with "This changed since — undo is no longer safe" when the
  entity's fingerprinted updatedAt moved; claimed atomically so a
  double-click cannot apply twice; and every application writes an
  activity row (trigger "undo"). NOT undoable, by design: deletions
  (the data is gone) and anything financial — a Won transition, a
  partner conversion, a milestone check/uncheck, a statement created or
  paid. Those RETIRE the user's pending entries, so the button never
  offers to revert something older than the last thing that happened;
  and undo is one step, not a stack (applying it retires the rest).
  UI: a snackbar-style pill at the bottom start of every page in both
  apps, labelled with what it will revert ("Undo · Moved Acme Corp to
  Following Up"), EN/AR from a label snapshot stored at write time. It
  is NOT in the header: a chip there pushed nav links into the hidden
  overflow at 1440px (screenshots showed Agents/Registrations
  disappearing) — noted below in case the founder wants it up there
  anyway. One click, no confirmation, result via the shared toast.
  Verified: tsc clean, vitest 126/126 (+10, new undo.integration.test),
  Playwright 24 passed / 2 audit-opt-in skipped (TESTING Run 039);
  screenshots reviewed on both brands, in Arabic RTL, and at 390px.
  brand-auditor on the diff: tokens, scope, both brands' rules, the
  no-emoji rule and the bilingual Msg layer all clean; it caught one
  real RTL defect — the pill's asymmetric padding was a physical
  4-value shorthand, so the tight icon-side padding landed on the text
  in Arabic (now padding-block/padding-inline) — plus an invisible
  hover (a brightness filter on a near-black token, now a token
  color-mix) and one dead dict entry, both fixed. It also re-flagged
  the KNOWN gap that server-side ApiError strings are English-only
  (Entry 022 item (i)): the undo refusals ("This changed since — undo
  is no longer safe") inherit it, and translating them still waits on
  the error-code scheme.
- In progress: —
- Next steps: founder review of requests 1–3 (Entries 034–036).
- Blockers: none new.
- Needs founder confirmation: (i) undo is deliberately ONE step and
  10 minutes — say the word for a longer window or a multi-step stack;
  (ii) it deliberately refuses anything financial (wins, milestones,
  statements) and deletions — those need a correction flow, not an
  undo; (iii) the pill floats at the bottom start rather than sitting
  in the header (the header is full) — it can move up if the founder
  prefers, at the cost of nav links at 1440px. Carried: see Entries
  023–035 (incl. the WIN1252 local-database recreation, the board's
  owner tabs, and the Arabic wording for Organic).

## Entry 037 — 2026-08-17 — Founder: same-stage records (ADR-046)
- Done: three founder asks, one mechanism. SAME_STAGE_ACTIONS —
  follow_up_again, negotiation_follow_up, reschedule_meeting — are
  ordinary engine next actions whose transition resolves to the stage
  the card is ALREADY in, so persistGroup, the Zod completeness gates,
  the activity log, ADR-045's undo and ADR-041's To-Do all serve them
  with no new plumbing. Availability lives in the CONFIGS, not the UI:
  follow-up-again and reschedule on internal + bsystems + partners
  (all three own Following Up and Meeting Setting), the negotiation
  response date on bsystems only. Groups: another follow-up reuses the
  follow-up group; the negotiation one uses a NEW context
  "after_negotiation" ("Response due after negotiation") so the record
  reads as the promised response date; the reschedule writes a NEW
  meeting record (deliberately NOT T-7's in-place meeting_reschedule) —
  that is what makes the boards and the To-Do, both latest-record
  readers, swap to the new slot and stop counting the old one. Triggers
  are FU-AGAIN / NEG-DUE / MTG-RESCHEDULE, named like the other
  non-§10 rows (B-RTC, no_answer, archived); the log line reads
  "group added" with no from → to, because nothing moved, while every
  pre-existing same-stage case (T-7, re-selecting the current stage)
  keeps its wording byte-for-byte. Undo says "Recorded another
  follow-up on X" instead of "Moved X to …". To-Do gained the
  NEGOTIATION stage, and negotiation notes joined the latest-record
  race so a follow-up left behind by Following Up cannot resurface
  there. All three action panels (B-Systems, ByteForce, Partnership)
  filter the same-stage actions out of the "Next action" select and
  render them as BUTTONS above it, reusing that stage's own role-aware
  form; agents keep their V2 §3 day-only follow-up form; a reschedule
  always records an ARRANGED meeting (the "did you agree?" question is
  suppressed). The B-Systems board's negotiation card now shows
  "Response: <date>" while that follow-up is the newest record.
  Verified: tsc clean, vitest 138/138 (+12), Playwright 25 passed / 2
  audit-opt-in skipped (TESTING Run 040).
- In progress: founder requests 2–4 of this round (assign a lead to an
  agent/partner; the dial + call sheet; permanently delete a user).
- Next steps: as above.
- Blockers: none new.
- Needs founder confirmation: (i) "Log another follow-up" stores the
  record with the ordinary "Following up" title (the timestamps already
  separate a repeat from the first) — say the word and repeats get
  their own label; (ii) the reschedule button always records an
  ARRANGED meeting; if agents should be able to propose a slot instead,
  the "did you agree on a time?" question comes back. Carried: see
  Entries 023–036 (incl. the WIN1252 local-database recreation, the
  board's owner tabs, the Arabic wording for Organic, and undo's
  one-step/10-minute/no-financials rules).

## Entry 038 — 2026-08-17 — Founder: assign a lead to an agent or partner (ADR-047)
- Done: an admin-only "Assign owner" control on the B-Systems lead
  detail. It picks from active + approved bsystems_agent /
  bsystems_partner / bsystems_sales accounts and writes
  Lead.ownerUserId, deriving Lead.ownerType from the target's role — the
  two columns every "whose lead is this" surface already reads, so the
  lead appears on that person's board (listOwnLeads scopes by
  ownerUserId), in their To-Do, and counts as theirs on the
  owner-bucket, won-lead and commission surfaces with no per-surface
  change. The wall is requireBsAdmin, deliberately NOT requireLeadAccess:
  handing work to someone else is a management act, so an agent can
  neither push their own lead onto a colleague nor pull one to
  themselves (proved by a new rbac e2e line). Lead.partnerId is NOT
  touched and the code says why — it is the PP-5 referral ATTRIBUTION,
  permanent per SPEC §5.5, a different fact from ownership; the detail
  now shows both ("Agents · Karim" beside "Partner: Referrer LLC"). The
  new owner is notified inside the same transaction (Notification type
  "assigned", addressed to them, deep-linked via leadId — their bell
  already polls it), the assignment is activity-logged ("assigned"), and
  it is UNDOABLE via a new ADR-045 kind "lead_assign" whose inverse is
  exactly the two ownership columns. Archived leads are refused by the
  existing assertNotArchived guard. Verified: tsc clean, vitest 146/146
  (+8), Playwright 25 passed / 2 audit-opt-in skipped (TESTING Run 041).
- In progress: founder requests 3–4 of this round (the dial + call
  sheet; permanently delete a user).
- Next steps: as above.
- Blockers: none new.
- Needs founder confirmation: (i) only the ADMIN can reassign — if a
  team lead or the lead's current owner should be able to hand it on,
  say so and the guard widens; (ii) admins are not offered as assignees
  (the admin bucket is where an unassigned lead sits) — say the word to
  make "assign to me" possible. Carried: see Entries 023–037 (incl. the
  WIN1252 local-database recreation, the board's owner tabs, the Arabic
  wording for Organic, undo's one-step/10-minute/no-financials rules,
  and the same-stage record labels).

## Entry 039 — 2026-08-17 — Founder: dial the lead + the call sheet (ADR-048)
- Done: a real route per brand — /b-systems/crm/lead/[leadId]/call and
  /byteforce/leads/lead/[leadId]/call — both rendering the shared server
  component components/shared/CallSheet.tsx behind requireLeadAccess (an
  agent opening a colleague's call-sheet URL gets the not-found page,
  proved by e2e). PHONE-FIRST: a STICKY identity block (name, company,
  stage + flags, a 54px "Call now" button, the back-link) stays a thumb
  away however far you scroll; below it, in the order you need mid-call
  — other contacts (the email as a mailto:), the essentials grid
  (owner · type · industry · position · company · created · requirements
  · notes), the LATEST update, the chat, the negotiation notes, every
  stage record, and the full history. Everything under the sticky block
  REUSES the lead detail's own renderers (GroupHistory, LeadChat,
  HistoryPanel, StageBadge, .fields-grid) so the two pages cannot drift;
  "Latest update" is HistoryPanel over history.slice(0,1) rather than a
  second implementation of "what happened". The dialer is opened by a
  plain <a href="tel:…">, never a script — which is exactly why coming
  back from the call leaves the sheet on screen, as the founder
  described. lib/phone-dial.ts sanitises the href (leading + or 00→+,
  digits only) while the number is DISPLAYED as typed; it is
  deliberately separate from auth/phone.ts's normalizePhone, which
  produces login identifiers for stored accounts. Entry points: a Call
  button in both brands' lead-detail headers and a Call chip on every
  board card, stopping propagation on BOTH click and pointerdown so it
  neither drags the card nor triggers the whole-card navigation. New CSS
  is tokens + logical properties only, and the spec sweeps the page for
  horizontal overflow at 1440/1024/768/560/390 itself (qa-sweep's path
  list is id-free, so the check lives with the spec that owns a lead
  id). brand-auditor on the diff returned FAIL and every finding was
  fixed before the commit: the blocker was the board card's dial chip
  filled with --color-accent — the WON cue in BOTH brands (Signal Pink /
  ByteForce orange is literally --color-stage-won-accent) — which would
  have repainted every card in every column with it, at a size where
  white-on-accent measures 3.13:1 / 3.34:1 against AA's 4.5:1; it is now
  an outlined link-ink mono chip that reads as an action. It also caught
  a real RTL defect (the phone number had no bidi isolation, so "+20 100
  …" reorders in Arabic — now direction: ltr + unicode-bidi: isolate),
  a gratuitous opacity cut on the number, a hand-rolled .replace where
  formatMsg belongs, eleven dict strings duplicated from dict/crm's
  leadDetail (deleted — the call sheet reads the lead detail's own
  labels so they cannot drift), and three cleanups. Verified: tsc clean,
  vitest 150/150 (+4), Playwright 27 passed / 2 audit-opt-in skipped
  (TESTING Run 042).
- In progress: founder request 4 of this round (permanently delete a
  user).
- Next steps: as above.
- Blockers: none new.
- Needs founder confirmation: (i) a Lead carries exactly ONE number in
  the schema (alternative numbers exist only on partnership prospects),
  so the call sheet's "other contacts" is the email; several numbers per
  lead would be a small schema addition — say the word; (ii) the chat on
  the call sheet is the FULL chat with its composer, so a note taken
  during the call can be typed there and then — say so if it should be
  read-only. Carried: see Entries 023–038 (incl. the WIN1252 local-
  database recreation, the board's owner tabs, the Arabic wording for
  Organic, undo's one-step/10-minute/no-financials rules, the same-stage
  record labels, and admin-only reassignment).

## Entry 040 — 2026-08-17 — Founder: permanently delete a user (ADR-049)
- Done: a real hard delete in Users, beside — and deliberately unlike —
  the reversible Remove. The schema was AUDITED FIRST: every reference
  to User enumerated with its actual ON DELETE clause, then each one
  given an explicit fate in one transaction rather than left to the FK.
  KEPT: the person's leads (ownerUserId null + ownerType "admin", i.e.
  the admin bucket, one activity row each — the pipeline is the
  company's, and the new "Assign owner" control from Entry 038 is how it
  is redistributed); their lead comments (unlinked, authorLabel carries
  the name); every statement (closerUserId nulled, closerLabel intact —
  the money trail keeps the name); and the ActivityLog untouched, because
  actorLabel is denormalised history and deleting the actor must not
  rewrite what happened. DESTROYED: the login, its roles, the agent
  PortalRep profile AND its CV attachment row + the stored file, the
  notifications, and their pending UndoEntry rows. A partner company
  survives its login (Partner.userId nulled). Guards: never yourself,
  never the pinned bootstrap admin (bootstrap.ts recreates it anyway),
  404 on an unknown id — and the user.delete is the LAST statement in
  the transaction on purpose, so any reference the policy failed to
  release raises an FK error that aborts everything and refuses cleanly
  instead of half-deleting. NOT undoable (it retires the acting admin's
  pending entries) and activity-logged ("user_deleted"). UI: a two-step
  confirm that names the person, lists what is kept and what is
  destroyed, says it cannot be undone, and points at Remove for anyone
  who only wants to block access; hidden for yourself and the bootstrap
  admin, with the server enforcing both. Two schema surprises found
  during the audit are written up in IMPLEMENTATION.md: the CV
  attachment would have been orphaned (row AND file) because
  Attachment.portalRepId is SET NULL while PortalRep cascades, and
  Statement.closerUserId / UndoEntry.userId have NO foreign key at all
  (plain String columns), so nothing in the database would have stopped
  them pointing at a deleted account. Verified: tsc clean, vitest
  155/155 (+5), Playwright 27 passed / 2 audit-opt-in skipped (TESTING
  Run 043).
- In progress: —
- Next steps: founder review of this round's four commits (Entries
  037–040).
- Blockers: none new.
- Needs founder confirmation: (i) a deleted person's leads land in the
  ADMIN bucket rather than being handed to a named colleague — the
  admin redistributes them with "Assign owner"; say the word if a
  deletion should ask "give them to whom?" instead; (ii) statements keep
  paying out under a name with no account, which is deliberate (the
  obligation outlives the login). Carried: see Entries 023–039 (incl.
  the WIN1252 local-database recreation, the board's owner tabs, the
  Arabic wording for Organic, undo's one-step/10-minute/no-financials
  rules, the same-stage record labels, admin-only reassignment, and the
  call sheet's single-number/full-chat choices).

## Entry 041 — 2026-08-17 — Founder: Partners & Agents — agents live on the partnership board (ADR-050)
- Done: the section is now "Partners & Agents" and carries BOTH kinds of
  card, with the pipeline itself untouched. A prospect has a `kind`
  ("partner" | "agent", default partner — every existing row keeps its
  meaning and its data; companyName/businessActivity merely became
  nullable and `address`/`speciality`/`agentUserId` were added). The one
  Add button asks WHICH first and swaps the field set beneath it. The
  agent field set is the PUBLIC SIGNUP FORM's, field for field — first
  name, last name, phone, email, address, speciality, CV — reusing
  dict/auth's own Msgs so the CRM form and the public form cannot drift;
  the password is deliberately absent, because the founder is explicit
  that the ADMIN creates the credentials at Won. Requiredness is
  KIND-CONDITIONAL in Zod (one `kindIssues()` helper shared by create
  and edit), never in the database, and the kind is IMMUTABLE after
  creation — `updateProspectSchema` has no `kind` field and the service
  re-validates against the STORED kind and writes only that kind's
  columns. The engine is PARAMETERIZED, not forked: `partnersConfigFor
  (kind)` returns the same partners config with the Won gate swapped, so
  drag, next actions, same-stage records, PP-1's dialed-number picker
  and PP-2's auto-return work on an agent card because it is literally
  the same code path (the new e2e proves it by running an agent through
  didn't-answer → new number → follow-up → Won). PP-4a is the divergence:
  the agent gate mints the whole account in ONE transaction — User
  (email + normalized phone, hashed password AND the passwordPlain
  admin-visibility copy, active, `registrationStatus: "approved"` so
  they never sit in Registrations), the bsystems_agent role and the
  PortalRep profile — the same three writes signupRep makes, minus the
  waiting; duplicate email or phone is refused with the signup path's
  own message and nothing is written. The CV survives the journey: the
  card owns it as an Attachment of kind "cv" (every prospect query
  filters the attachment relation by kind, so it never reaches the
  cold-call player), optional at creation and addable later from the
  card, and at the gate it is RE-PARENTED onto the new PortalRep —
  moved, not copied, so nothing is duplicated or orphaned and the
  agent's profile shows exactly what a self-applied agent's would.
  Verified end to end that a converted agent appears in the Agents
  section and NEVER in the Partners directory, that a converted partner
  behaves exactly as before, and that a public signup still creates only
  a pending user and no card. The rename ("Partnership CRM" → "Partners
  & Agents" / "الشركاء والوكلاء") reaches the nav, eyebrow, h1, page
  titles, the edit modal, the add/save buttons and the two To-Do row
  labels; it is the one sanctioned exception to ADR-037's
  byte-identical-EN rule and every affected e2e assertion moved with it.
  The ROUTE /b-systems/partners-pipeline is unchanged on purpose — no
  dead links, no redirects to maintain.
  brand-auditor on the diff returned FAIL and every finding was fixed
  before the commit: the CV dropzone was marked `required` while its own
  copy said "optional" (which fires the design system's accent required-
  star on a contradiction), and TWO Latin runs sat unisolated inside RTL
  prose — the agent card's phone-number subtitle and the converted-agent
  line's email — the same defect ADR-048 found on the call sheet, now
  generalised into a `.u-ltr` utility that also fixed the pre-existing
  "·"-joined number lists. It also caught the kind chip using a table
  chip at board-card size (now the board's own `.bcard-chips` +
  `.bcard-tag`), the edit modal nesting a chip larger than its own
  caption (now `badge badge--entity`, the badge Registrations and Users
  already use for exactly this), and three byte-identical label clones
  this work had put side by side in one file (`pCommon.address` /
  `pCommon.email` / `pPanel.password`, deleted in favour of dict/auth).
  The nav item now REFERENCES the page title rather than restating it.
  Verified: tsc clean, vitest 164/164 (+9), Playwright 28 passed / 2
  audit-opt-in skipped (+1 new spec, TESTING Run 044).
- In progress: the data-entry role (a least-privilege user who may only
  ADD leads and cards, owning nothing).
- Next steps: as above.
- Blockers: none new.
- Needs founder confirmation: (i) PARTNER cards still require company
  name and business activity while AGENT cards require only name and
  number — that asymmetry is exactly as directed ("the partners as it
  is"), but say the word and partner cards loosen the same way; (ii) the
  partners board has no filter
  sidebar today, so there is NO Kind filter — the chip on every card
  carries the distinction; say the word and it gets the CRM board's
  filter panel (search + kind); (iii) an agent card stores ONE `name`,
  and the Won gate prefills first/last by splitting on the first space
  for the admin to confirm — say so if the card itself should collect
  the two names separately; (iv) the CV is OPTIONAL when the admin
  creates the card (they may be adding someone they met before any CV
  exists) and can be attached later — at signup it stays required; (v)
  a converted agent's account survives deleting their card, mirroring
  the partner rule, and a hard-deleted account leaves the card converted
  with no login. Carried: see Entries 023–040 (incl. the WIN1252 local-
  database recreation, the board's owner tabs, the Arabic wording for
  Organic, undo's one-step/10-minute/no-financials rules, the same-stage
  record labels, admin-only reassignment, the call sheet's single-
  number/full-chat choices, and deletion's admin-bucket landing).

## Entry 042 — 2026-08-17 — Founder: the data-entry role (ADR-051)
- Done: `bsystems_data_entry`, a genuine least-privilege account —
  "just able to add leads or partners or agents... they will not be the
  owner of what they add." Its whole permission set is TWO create
  actions (a B-Systems lead, and a Partners & Agents card of either
  kind, plus that card's CV because the CV is part of adding an agent).
  The wall is built by CONSTRUCTION, not by enumeration: every other
  B-Systems endpoint already names the roles it accepts and none of them
  names this one, so an endpoint written tomorrow refuses it by default;
  only two guards mention the role at all, and both are named for the
  ACT (`requireProspectCreator`) rather than the person. OWNERSHIP uses
  the state that already meant this rather than a new one: `bucketFor`
  returns internal-and-unowned and the route strips any rep, so an
  entered lead lands exactly in A-6's unassigned state (internal bucket,
  no rep, no owner) and the admin hands it on with ADR-047's "Assign
  owner" — a data-entry account is never itself assignable. Because a
  lead nobody owns is invisible on a board organised by owner buckets,
  the Leads sidebar and the CRM board both gained an "Unassigned" owner
  choice (special-cased in listBsLeads, since it is the ABSENCE of an
  owner inside a bucket, not a bucket), and every entered lead
  broadcasts a `needs_owner` notification to the admins, deep-linked
  through the existing Notification.leadId exactly like ready-to-close.
  New `createdByUserId` on Lead and PartnerProspect records who TYPED a
  record in — stamped on EVERY create path, because it is useful audit
  data whoever entered it and it makes the data-entry view a query
  rather than a special case; both are declared as real relations with
  ON DELETE SET NULL, per IMPLEMENTATION.md's ADR-049 lesson that a
  userId column without a relation is invisible to cascade planning.
  Their own page /b-systems/entry is the two Add buttons and a read-only
  record of what they entered, each row labelled from their point of
  view ("Waiting for an owner" / "Picked up"); their nav has exactly one
  item, which is the honest picture of the permission set. They may
  CORRECT an entry they made while it is structurally untouched (a lead
  still in New with no owner, no rep, not archived; a card still in Lead
  and not converted) — never by a clock, and re-checked server-side on
  every PATCH. One general fix fell out of the role: `requirePageRole`
  used to send every failure to /login, which for an account with one
  page made every other URL look like an expired session; a SIGNED-IN
  user now lands on their own home instead, and /login is kept for
  genuinely unauthenticated requests. Seeded as
  entry@b-systems.example / entry123 (demo environments only), and the
  page joins the qa-sweep so it is checked for console errors and
  horizontal overflow at every width like every other screen.
  brand-auditor on the diff returned FAIL and every finding was fixed
  before the commit — the sharpest being a permission that existed on
  the server and nowhere in the UI: the correction right covers CARDS
  too and the component already carried the branch, but the cards table
  never rendered the button. It does now (minus the company field on an
  agent card, which has none). It also caught a card wrapping a form
  that renders its own card, three column labels re-declared instead of
  reusing dict/crm's `common` — in the very modal that edits those
  cells — an Arabic drift between the nav item and the page heading (the
  nav now REFERENCES the page title, as ADR-050 did), an unused string,
  a one-word CTA, and phone/email INPUTS lacking the `dir="ltr"` their
  read-only cells already had.
  Verified: tsc clean, vitest 174/174 (+10), Playwright 30 passed / 2
  audit-opt-in skipped (+2 new specs, TESTING Run 045).
- In progress: —
- Next steps: founder review of this round's two commits (Entries
  041–042).
- Blockers: none new.
- Needs founder confirmation: (i) SCOPE — the role is B-SYSTEMS ONLY,
  because the request named "the CRM of the partners or the CRM of the
  leads", both of which are B-Systems; whether a data-entry user should
  also add BYTEFORCE leads is an open question and today the ByteForce
  API refuses them; (ii) the CORRECTION WINDOW — they may fix an entry
  they made until someone picks it up (still in intake, still unowned);
  say the word and it becomes strictly add-only, or gains a longer
  window; (iii) they may also UNDO their own just-added lead through the
  existing one-step undo, which deletes it only while it has no history
  — deliberately not the same thing as the DELETE they are refused; (iv)
  an entered lead notifies EVERY admin — say so if it should go to one
  named person instead. Carried: see Entries 023–041 (incl. the WIN1252
  local-database recreation, the board's owner tabs, the Arabic wording
  for Organic, undo's one-step/10-minute/no-financials rules, the
  same-stage record labels, admin-only reassignment, the call sheet's
  single-number/full-chat choices, deletion's admin-bucket landing, and
  the deliberate partner/agent asymmetry in card-creation strictness).

## Entry 043 — 2026-08-17 — Accounting module Phase 1: schema, piaster engine, import service (ADR-052)
- Done: the accounting rebuild-on-top began exactly where the approved
  plan pointed (INTEGRATION-PLAN Phases 1–2, founder decisions §7).
  One migration adds the eleven `Acct*` models — income, expenses,
  roster members + effective-dated salary segments, payroll approval
  marks, treasury moves, loans + payments, media ledger, targets,
  per-company settings — every row tagged company
  ("byteforce"|"bsystems", the Brand union: a filter, not a tenant),
  all registered in backup MODELS and resetDb() in the same commit.
  src/lib/accounting/ holds the pure engine (the SPA's functions
  re-implemented line-for-line at Int piaster scale, "now" always a
  parameter), the DB→engine books bridge, and the importer for the old
  app's own JSON export (single company or the "Export ALL" wrapper)
  behind admin-only POST /api/b-systems/accounting/import. Payroll is
  DERIVED at read time — the importer writes roster segments and
  approval marks, never salary rows, so it cannot under-count. Import
  replaces one company's books in one transaction, logs
  acct_books/import, consumes pending undo entries (money is never
  undoable, ADR-045) and returns the engine's reconciliation numbers
  for the founder's side-by-side check. 42 new tests encode the
  business rules (cash basis, approval-gates-cash, auto-payroll incl.
  the linked-row replacement, media pass-through, the 50-piaster loan
  epsilon, treasury carry-forward, client A/R, P&L, departments) and
  prove the import reproduces the old dashboard to the piaster.
  Verified: tsc clean, vitest 216/216 (+42), Playwright untouched 30
  passed / 2 audit skips (TESTING Run 046).
- In progress: Phase 2 — the eleven screens + import UI under
  /b-systems/accounting (next commit).
- Next steps: Phase 2 UI; then Phase 3 cutover is founder-run (export
  from the old app on freeze day, upload here, reconcile totals).
- Blockers: none. NOTE (per founder override this session): commits stay
  LOCAL — no push until the founder tests locally.
- Needs founder confirmation: (i) date/month columns are calendar
  STRINGS mirroring the SPA (ADR-052 §1) — instants would day-shift;
  flag if a DateTime audit trail per money row is wanted beyond
  createdAt/updatedAt. (ii) The SPA reads expense `deduction`/`bonus`
  fields its own form can no longer write — they are imported and
  honoured (payroll net = amount − deduction + bonus) but Phase 2's
  expense form, mirroring the SPA's, does not offer them; say the word
  if the fields should be editable. (iii) Orphan payrollPaid keys and
  dangling rosterId links in the export are dropped/nulled on import —
  arithmetically neutral, noted for transparency. (iv) tsconfig now
  excludes the two gitignored reference archives from typechecking
  (~484 alien errors from their own stacks); they remain untouched on
  disk. Carried: see Entries 023–042.

## Entry 044 — 2026-08-18 — Accounting module Phase 2: the eleven screens + import UI (ADR-052)
- Done: the accounting UI, composed ONLY from existing design-system
  classes and B-Systems tokens (founder decision 8 — the CRM's current
  design is the model). Twelve screens under /b-systems/accounting —
  dashboard (stat tiles, treasury hero, target meter), income (cash-basis
  rows with collect toggle), expenses (approval workflow with Paid /
  On-hold chips, derived payroll section with "from roster" badges and
  the linked-manual-row option), clients (derived A/R ledger + per-client
  statement with running balance; free-text names until Phase 7), payroll
  roster (effective-dated add/edit/toggle), media buying (received/sent
  with live fee split — HIDDEN entirely under company=bsystems: no tab,
  URL bounces), loans (+payments with optional treasury cash moves),
  treasury (month waterfall, system opening balance, movements),
  monthly P&L (by-type cards + 6-month trend meters), departments
  (profitability + overhead, month/all-time), targets, and the IMPORT
  screen (file upload → per-company row counts + piaster-exact derived
  totals for manual reconciliation against the old app). One new nav item
  "Accounting"/"الحسابات" in the bsystems_admin array only. Company is a
  FILTER (switcher + month picker write URL params; every view is
  linkable). 15 new admin-only API routes (21 endpoints incl. Phase 1's
  import) all through requireBsAdmin + a service layer that writes
  ActivityLog inside each transaction and calls invalidateUndo on every
  financial mutation (money is never undoable, ADR-045). New dict module
  src/lib/i18n/dict/accounting.ts (~300 Msg entries) with Arabic seeded
  from the SPA's own AR dictionary. brand-auditor on the new UI returned
  FAIL (narrow) and every finding was fixed before commit — the sharpest:
  the generic positive chip wore the WON/Signal-Pink tint on the majority
  states of the books (Collected/Paid/Active/Settled), diluting the Won
  cue exactly as the ADR-046 precedent warns; it is indigo now, and the
  accent KPI tone was removed from the tile API so it cannot return.
  Verified: tsc clean, vitest 216/216, Playwright 35 passed / 2 audit
  skips (+5 tests: the booking journey, the media-hiding proof, the
  import round-trip, the 63-refusal 403 matrix, the 13-path accounting
  qa-sweep at five widths) — TESTING Run 047.
- In progress: — (Phases 1–2 complete; both commits LOCAL ONLY per the
  founder's no-push override — production auto-deploys from main).
- Next steps: founder tests locally (npm run db:up + npm run dev →
  /b-systems/accounting as admin@byteforce.com; Import screen accepts the
  old app's JSON export). Then Phase 3 cutover: freeze day, final export,
  import, reconcile side-by-side, retire the Worker. Phase 7 later links
  client names to CRM Client records.
- Blockers: none. Commits are NOT pushed — awaiting founder's local test.
- Needs founder confirmation: (i) carried from Entry 043 — string
  calendar dates, imported deduction/bonus honoured but not editable,
  orphan-reference drops on import, tsconfig excludes the two reference
  archives; (ii) SCREEN CONSOLIDATION — none: all eleven SPA tabs map
  1:1 to screens (P&L kept as "Monthly P&L" at /report), Import is the
  twelfth; (iii) the SPA's "Reset everything" and Excel import/export
  menu items were deliberately NOT rebuilt (the CRM has full-system
  backup/restore; a one-click books wipe felt founder-hostile) — say the
  word if either is wanted; (iv) the loans screen keeps the SPA's
  delete-loan action (hard delete with cascade to its payments; treasury
  moves stay, as in the SPA) — confirm that is still the wanted shape.

## Entry 045 — 2026-08-18 — Data Vault Phase 4: schema, services, invariants (ADR-053)
- Done: the vault rebuild-on-top began per the approved plan
  (INTEGRATION-PLAN Phase 4, founder decisions §7.1–§7.4). One
  migration adds five `Vault*` models — employees as assignee CARDS
  (name/title/company/active; every auth column of the reference app
  deleted, not rebuilt), forms, sheets, documents, tasks — plus three
  vault FK columns on the shared Attachment model (files ride the
  storage abstraction + /api/files, founder §7.2: no S3 anywhere; a
  replaced file APPENDS a row, so predecessors stay servable). All
  registered in backup MODELS + resetDb() in the same commit — and the
  pre-existing undoEntry omission from backup MODELS (the silent
  failure INTEGRATION-PLAN §5.5 warns about) was fixed while there.
  src/lib/services/vault/* re-implements the reference rules natively:
  link-XOR-file (Zod union + 422 service assertion), the task RESULT
  GATE (422, nothing commits), lateness computed ONCE at completion
  then FROZEN (no recompute path exists; the pure math mirrors the
  reference lateness.ts over Cairo calendar dates), audited reopening
  (result survives, erased values logged), archive-not-delete on all
  four kinds with read-only-while-archived hardening (ADR-043
  pattern), the duplicate-URL 409 handshake, CSV auto-count with the
  ported header heuristic, grouped vault search. Undo: new
  vault_archive kind — archive/restore are undoable snapshot-inverses;
  every other vault mutation invalidates pending entries; completion
  is deliberately NOT undoable (it freezes a performance record —
  reopen is the audited way back). Platform-wide security upgrade
  ported from the reference: sniffOk now discriminates OOXML
  containers ([Content_Types].xml + word//xl//ppt/), checks the full
  CFB signature, and text-sniffs CSV/TXT — a bare ZIP renamed .docx no
  longer passes ANY upload rule (the old fixture proved the hole; the
  updated test proves the fix). Verified: tsc clean, vitest 266/266
  (+50), Playwright untouched-green (TESTING Run 048).
- In progress: Phase 5 — the six vault screens under /b-systems/vault
  (next commit).
- Next steps: Phase 5 UI (overview, forms, sheets, documents, tasks
  with the result panel, employees, archive) + nav item + vault e2e +
  rbac lines + qa-sweep; then Phase 6 decommission is founder-side
  (fresh start — no data migration, §7.4).
- Blockers: none. Commits stay LOCAL — no push until the founder tests
  (standing override; production auto-deploys from main).
- Needs founder confirmation: (i) XLSX/XLS sheets are stored but not
  auto-counted (CSV is) — counting OOXML needs a spreadsheet
  dependency the stack rules gate behind an ADR; those sheets use the
  manual count + required as-of date, exactly the reference's own
  legacy-.xls path. Say the word if auto-counted XLSX is worth the new
  dependency. (ii) Employee cards carry no email (it was the reference
  app's login/invitation identity — auth, therefore deleted); flag if
  a contact-info email column is wanted on the card. (iii) Vault lists
  ship unpaginated this phase (fresh start; filters + search are
  DB-side) — revisit when tables grow. Carried: see Entries 043–044.

## Entry 046 — 2026-08-18 — Data Vault Phase 5: the six screens (ADR-053)
- Done: the vault UI, composed ONLY from existing design-system classes
  (founder decision §7.8 — the CRM's current design is the model; the
  .dc.html bundle ignored). Seven screens under /b-systems/vault behind
  requireBsAdminPage: OVERVIEW (six stat tiles incl. overdue-highlight,
  vault-wide grouped search whose hits deep-link into pre-filtered
  lists, recent-activity table with Msg-mapped entity/action
  vocabulary), FORMS (table + modal with the duplicate-URL 409
  handshake surfaced as a "save anyway" acknowledgement checkbox),
  SHEETS (link-vs-file rows, CSV auto-count shown with its as-of date,
  Replace file appends a version — the count-pill shows the version
  count, predecessors stay servable), DOCUMENTS (typed files, replace =
  append), TASKS (assignee ecards with open/overdue/completed counts
  that filter the table; open-first deadline-ascending table with live
  Overdue badges, frozen Late verdicts, completed-on stamps; the RESULT
  PANEL opens from Complete — text/files/links, "Save result" vs "Save
  & complete", the server's 422 shown inline; Reopen on completed
  rows), EMPLOYEES (card management, deactivate/reactivate with
  history kept, show-deactivated toggle), ARCHIVE (four per-kind
  sections, one-click restore). ONE new nav item "Data Vault" /
  "خزنة البيانات" in the bsystems_admin NAV array only. Undo: archive/
  restore ride the header Undo (wired in Phase 4); completion instead
  invalidates pending entries — documented in ADR-053 §7. The shared
  ArchiveButton gained an optional confirmText so vault records stop
  borrowing the lead-specific confirm copy. Fixed mid-phase (own
  review, not the auditor): an empty result-panel textarea would have
  NULLed previously saved result text through the additive routes —
  empty now means "leave stored text alone", and the panel prefills
  the saved note. brand-auditor: FAIL (narrow) → all findings fixed
  pre-commit (see TESTING Run 049). Verified: tsc clean, vitest
  266/266, Playwright 40 passed / 2 audit skips (+4 vault e2e: the
  gate journey, CSV count, archive/restore round-trip, the 60-refusal
  403 matrix; +1 vault qa-sweep at five widths incl. the 390px menu) —
  TESTING Run 049.
- In progress: — (Phases 4–5 complete; both commits LOCAL ONLY per the
  founder's no-push override — production auto-deploys from main).
- Next steps: founder tests locally (npm run db:up + npm run dev →
  /b-systems/vault as admin@byteforce.com: add an employee card, a
  task, try completing without a result, upload a CSV sheet, archive/
  restore a document, watch the header Undo after an archive). Then
  Phase 6 founder-side: retire the port-3001 Vault app (fresh start —
  nothing migrated).
- Blockers: none. Commits are NOT pushed — awaiting founder's local
  test.
- Needs founder confirmation: carried from Entry 045 — (i) XLSX/XLS
  manual counts (CSV auto-counts), (ii) no email on employee cards,
  (iii) unpaginated lists this phase. New: (iv) task reassignment and
  result-link removal are edit-modal/log-visible only — links cannot be
  deleted once recorded (append-only reading of the result record);
  say the word if link removal is wanted. (v) The reference app's
  per-column sort controls were not rebuilt (default orders: forms/
  documents newest-first, sheets by user-entered date, tasks open-first
  by deadline) — flag if column sorting matters day-one.

## Entry 047 — 2026-08-18 — ADR-054: modules at the switcher, per-company brand, module import/export
- Done: four founder directives (A–D) plus one design amendment, delivered
  as three local commits (NO PUSH — the founder's standing local-test rule):
  (1) 61ad026 — Accounting and Data Vault became switcher-level MODULES:
  top-level route groups (accounting)/(vault) with their own <html> root
  layouts and app shells (same chrome components; no notifications bell by
  design), URLs now /accounting/* and /vault/*, APIs /api/accounting/** and
  /api/vault/**; EntitySwitch is the four-segment module switcher
  (BYTEFORCE | B-SYSTEMS | ACCOUNTING | VAULT, module segments admin-only,
  non-admins see exactly what they saw); proxy.ts gates both module paths to
  bsystems_admin; the two items left the B-Systems nav; the in-page tab
  strips retired in favour of the shells' header navs (AcctModuleNav keeps
  ?company=&month= on every link; VaultModuleNav keeps ?company=); ShellNav
  matches active state on the path of a query-carrying href. (2) 5501945 —
  directive D: token scopes went bare-[data-brand]; ModuleBrandScope
  re-stamps the company brand on a div around the whole shell (accounting
  byteforce-default|bsystems; vault byteforce|bsystems|neutral-on-All);
  ModuleLogo wears the active company's real mark (neutral: the home
  lockup); PLUS the founder's design amendment — the accounting DASHBOARD
  keeps the ORIGINAL SPA's design (gradient treasury hero with the corner
  geometry, KPI cards with inline-start accent edges and colored figures)
  as token-driven .acct-hero/.acct-kpi classes; ByteForce gained its
  sanctioned --gradient-hero (orange→violet, hero moments only), both
  brands + neutral gained the functional --color-warning amber; brand
  audit passed after documenting the meter-fill sanction. (3) this commit —
  directives B+C: accounting EXPORT beside Import emitting the ORIGINAL
  SPA's exact JSON shapes (single-company migrate() doc + the ALL-companies
  wrapper, EGP numbers, SPA filenames, omit-null optional fields) with
  vitest round-trip proofs — old-file→import→export identical engine
  dashboards for every month (also proven against the founder's REAL
  backups/all-companies-2026-08-17.json), export→import→export a fixpoint;
  the vault got module-scoped export/import (five Vault* tables + vault
  Attachment rows + base64 files, own app marker, REPLACE import behind a
  ticked confirm box); both admin-only, ActivityLog'd (new "export" action,
  "vault_backup" entity type), destructive imports invalidate undo.
  Verified per commit; final gate: vitest 274/274, Playwright 43 passed /
  2 audit skips (TESTING Run 050).
- In progress: — (all three commits LOCAL ONLY, awaiting the founder's
  local test).
- Next steps: founder tests locally — see "how to test": sign in as
  admin@byteforce.com, use the header switcher to move BYTEFORCE ⇄
  B-SYSTEMS ⇄ ACCOUNTING ⇄ VAULT; in /accounting flip the company switcher
  and watch the whole module re-brand (dashboard hero included); in /vault
  set the company filter (All = neutral look); import/export live on
  /accounting/import ("Import / Export" tab) and the Data section at the
  bottom of /vault.
- Blockers: none. Commits NOT pushed.
- Needs founder confirmation: carried from Entry 046 — (i) XLSX/XLS manual
  counts, (ii) no email on employee cards, (iii) unpaginated vault lists,
  (iv) result links not deletable once recorded, (v) no per-column sort.
  New: (vi) the kept-SPA dashboard eyebrow renders Signal Pink as a
  multi-word run under the B-Systems company (the SPA did exactly this;
  B-Systems brand rules normally cap pink at single words) — say the word
  if it should fall back to muted ink under bsystems. (vii) The module
  switcher labels read ACCOUNTING / VAULT (الحسابات / الخزنة) — flag if
  different wording is wanted.

## Entry 048 — 2026-08-19 — WhatsApp everywhere, Partners/Agents filter + chips, nav slider, column cap

- Done: four founder requests, four commits, all verified and pushed
  (production deploys from main):
  (1) a857484 — "a WhatsApp (message on WhatsApp) button on every lead next
  to the call button": waHref in src/lib/phone-dial.ts (explicit +/00 kept;
  locally-typed Egyptian mobiles get 20 prefixed; other 0-leading numbers
  get NO link rather than a wrong one — unit-tested), and the button beside
  every Call control: both CRM board cards (guarded chips), both lead
  detail headers, and a second big outlined button on the call sheet. New
  tab, noopener, neutral link-ink (no WhatsApp green in the palette).
  (2) f83f6c6 — "the agents as cards are separated from their partners":
  the Partners & Agents board wears the boards' disclosure filter card with
  Kind (All | Partners | Agents) + the one-box search (name / company /
  number), query-param driven, narrowed server-side (prospectKindWhere /
  prospectSearchWhere, integration-tested); "also add call and whatsapp in
  agents and partners": chips on prospect cards, the pair on the prospect
  detail header, chips beside EACH alternative number, on the directory
  partner's number, and beside each agent's phone (shared NumberActions).
  (3) b5cf66b — the header nav is a real slider (founder screenshot:
  "Registrations" clipped): chevrons appear over the strip's ends only when
  it overflows, the clipped edge fades (masked, works on every header
  ground, RTL-flipped), a press pages max(70% of the strip, 160px), the
  active item auto-scrolls into view; all four shells compose ShellNav so
  it lands everywhere. Plus: the vault header logo is PINNED to the real
  B-Systems mark (founder: "add the bsystems logo for the vault").
  (4) column cap — "add a slider in the column itself when it passes five
  leads": .col-cards caps at min(62vh, 510px) ≈ five cards and scrolls
  inside with a VISIBLE thin stage-tinted scrollbar, on all three boards;
  drags now ride a DragOverlay (aria-hidden visual clone; source card
  ghosts at 35%) so a scrolled/clipped column can never swallow the dragged
  card — proven by a drag from a scrolled column in e2e.
- Verification (TESTING Run 051): tsc clean per commit; vitest 279/279;
  Playwright final gate 46 passed / 2 audit skips (baseline 43 + 3 new
  founder-behavior tests); brand audit PASS. Implementation traps written
  up in IMPLEMENTATION (2026-08-19): the third phone normalisation, board
  card test-geometry contract, DragOverlay + auto-scroll drop drift, the
  squeezed-strip 30px lesson.
- Needs founder confirmation:
  (i) HIS MESSAGE WAS CUT OFF — "so the stages of the agents are as
  following" arrived with no list. Agent cards currently run the SAME
  stages as partners on the Partners & Agents board (Lead → Didn't Answer →
  Following Up → Meeting Setting → Won / Lost). If agents need their OWN
  stage set, send the list — that is a pipeline-config change
  (partnersConfigFor) we will gate and test separately.
  (ii) wa.me country-code rule: Egyptian mobiles typed locally (01x…) are
  assumed +20; 0-leading numbers that are NOT Egyptian mobiles (landlines,
  foreign trunk formats) deliberately show no WhatsApp button. Flag if a
  different default is wanted.
  (iii) A prospect's NON-ANSWERING numbers list carries no call/WhatsApp
  chips on purpose (that pile did not answer); alternative numbers do.
  (iv) The column cap is ~5 cards (min(62vh, 510px)) — say the word to size
  it differently.
  Carried items from Entry 047 remain open.
- Next steps: founder tests on production: a board card's WhatsApp chip and
  the call sheet's big WhatsApp button; /b-systems/partners-pipeline →
  Filters → Kind = Agents; call/wa chips on a prospect page's numbers, a
  directory partner, and the Agents section; narrow the window until the
  header arrows appear and slide; stack 6+ leads in one column and watch it
  scroll inside itself — then drag one of the deep cards out.
- Blockers: none.

## Entry 049 — 2026-08-19 — To-Do: assign a task's lead, or take it yourself

- Done: founder request (verbatim, on /b-systems/todo) — "I can assign
  these to do as an admin or just take it myself." Implemented as ADR-055:
  a to-do row is a projection over a LEAD's latest dated record, so
  assigning the task IS reassigning that lead, through the admin-only
  endpoint ADR-047 already built. No task entity, no assignee column, no
  new route.
  · src/lib/services/todo.ts — the two LEAD-backed kinds (follow_up,
    meeting) now carry leadId / ownerUserId / ownerName / ownerType; the
    stagedLeads select gained ownerUserId, ownerType, owner.name,
    salesRep.name and partner.companyName (ownerName resolves in that
    order, as every other owner surface does).
    Partner-prospect / statement / milestone rows stay bare on purpose —
    admin-owned subsystems with nobody to hand over to.
  · src/lib/services/leads.ts — assignLeadOwner accepts a bsystems_admin
    target and resolves ownerType "admin" (the exact state bucketFor()
    already gives an admin-CREATED lead; OWNER_TYPES has carried it since
    V2 §1) — admin FIRST, the precedence bsRoleOf/bucketFor already use.
    The rule sits inside assignLeadOwner, NOT in ownerTypeForRole(), so
    the assignable roster keeps excluding admins.
    Self-assign (target === actor) skips notifyUser — no bell for your own
    click — while the ActivityLog row and the ADR-045 undo entry are still
    written.
  · src/components/shared/TodoBody.tsx — one optional `rowActions` render
    prop, so the shared list stays brand-neutral. Its rows call it and the
    B-Systems side renders the muted owner CHIP (bucket · owner / rep /
    partner company, the same label the board and the lead detail show),
    the lead detail's own AssignLeadButton (compact variant), and a new
    "Take it" button — hidden when the row is already the admin's.
  · src/components/bsystems/TodoRowActions.tsx — those row controls and
    the owner-chip composition, B-Systems-scoped: components/shared never
    imports the B-Systems lead-action client module, so the ByteForce
    To-Do route carries none of it.
  · src/components/bsystems/leadActions.tsx — TakeLeadButton (POSTs the
    same assign endpoint with the admin's own id, inline error, refresh)
    beside AssignLeadButton, which gained a `small` flag for the row.
  · src/app/(bsystems)/b-systems/(app)/todo/page.tsx — builds the
    rowActions render prop ONLY for bsystems_admin, with the lead-detail
    page's pre-translated role labels. Every other role and the ByteForce
    To-Do page render exactly as before; the real wall is requireBsAdmin
    on the endpoint.
  · src/lib/i18n/dict/todo.ts — one new key, takeIt (EN + AR). The modal
    reuses the existing assignLead.* keys; the owner chip reuses
    ownerTypeLabel + ownerFilters.unassigned. No existing English string
    touched.
- Review round (same commit — eight reviewer findings adjudicated against
  the code: four distinct defects, all real and all fixed; the other four
  were duplicate reports of the same two. ADR-055 carries the reasoning):
  · The owner label was a bare account name with "Unassigned" as its
    fallback, so a lead assigned to an internal REP, or owned by a partner
    company with no login, or left ownerless by a deleted account, read as
    unassigned on the screen used to hand work out. todoFor now selects
    salesRep.name + partner.companyName and falls back owner → rep →
    partner company; the row shows the app's owner chip (bucket · name)
    and keeps "Unassigned" for ADR-051's real state.
  · TodoBody's `assign` prop made components/shared import the B-Systems
    "use client" lead-actions module — dead code in the ByteForce route's
    client graph. Replaced by a `rowActions` render prop plus the new
    components/bsystems/TodoRowActions.tsx. The unread `selfName` field
    disappeared with it.
  · assignLeadOwner resolved the bucket through ownerTypeForRole FIRST, so
    an account holding bsystems_admin AND bsystems_sales landed in the
    INTERNAL bucket on "Take it" — the admin's own task would have
    surfaced on every internal-sales board and To-Do. Admin now wins
    first, matching bsRoleOf/bucketFor precedence everywhere else.
  · TodoAssign.selfName was declared and populated but never read — a
    required field on a public interface with zero read sites. Gone with
    the prop rewrite above.
  · Nothing was refuted: every finding reproduced against the code.
- Verification: tsc clean; vitest 284/284 — baseline 279, +3 for the
  feature (to-do rows carry lead ownership while prospect rows do not; an
  admin takes a lead: admin bucket, NO self-notification, undo restores
  the previous owner; a second admin target IS notified) and +2 for the
  review round (the owner name falls back rep → partner company while a
  bare internal lead keeps a null name; a multi-hat admin+sales account
  taking a lead lands in the ADMIN bucket and stays off the internal
  sales To-Do). New e2e/todo-assign.spec.ts, 3 passed
  (admin row shows owner + Assign + Take it while a partner-prospect row
  shows neither, assign-through-the-modal then take-it-back with the lead
  detail agreeing, the agent finds the task on THEIR To-Do with no
  controls, internal sales sees no controls). e2e/todo.spec.ts re-run
  green alongside; its assertions now pin the composed chip ("Admins ·
  Elmur", "Agents · Karim Adel", "Internal · Omar Farouk"). The existing
  assign guard test now proves data-entry and ByteForce logins are refused
  (admins are legal targets by design); the roster test still proves
  admins are never OFFERED. Full gate on the final tree: Playwright 49
  passed / 2 skipped (TESTING Run 052).
- Needs founder confirmation:
  (i) THE BYTEFORCE TO-DO GOT NO ASSIGN CONTROLS. ByteForce leads have no
  account ownership to move — salesRepId points at a SalesRep NAMEPLATE
  (a card on the reps board), not at a login, so there is no "his system"
  to hand the work to. If you want the equivalent there, say which: give
  ByteForce staff real logins that own leads, or make the To-Do row
  re-point the lead's sales-rep nameplate instead.
  (ii) Admins are still absent from the Assign dropdown (ADR-047: the
  admin bucket is where an UNASSIGNED lead sits). "Take it" is therefore
  the only way a lead lands with an admin — which matches your two
  options, but say the word if you want to hand a lead to a NAMED admin
  colleague from the list.
  (iii) Taking a lead yourself does not notify you (no bell for your own
  click); it is still in the activity log and still undoable.
  Carried items from Entries 047 and 048 remain open.
- Next steps: founder test on /b-systems/todo — an overdue row now shows
  who owns it plus "Assign owner" and (when it is not already yours)
  "Take it"; assign one to an agent and confirm it appears on his To-Do;
  take one back and check the lead page reads "Admins · <your name>";
  press Undo on the header afterwards.
- Blockers: none.

## Entry 050 — 2026-08-19 — Two founder fixes: a drag handle for touch, and a zoom-proof layout

- Done: two founder reports, one session, two commits (ADR-056).
  (A) "in the mobile interface, the scroller of the columns and the CRM is not
  working — when I try to scroll using the cards it drags the card. I should
  have a button to drag the card... I cannot reach the leads under the column
  because I cannot scroll."
  · NEW src/components/shared/CardGrip.tsx — `<CardGrip>` (a real
    `<button type="button">`, 26 x 44px centred on the card's inline end, six
    dots, aria-label from the new `common.dragHandle` key, EN + AR) and
    `useMouseOnlyListeners()`, which gates dnd-kit's `onPointerDown` to
    `pointerType === "mouse"`.
  · BsBoard / InternalBoard / PartnersBoard — the card body renders the grip
    (so the DragOverlay clone is identical to the card it replaces and nothing
    reflows at pick-up); the shell keeps the gated listeners and drops
    `{...attributes}` and `touch-none`. The clone passes no `drag` prop, so its
    grip is inert and `tabIndex={-1}` inside the existing `aria-hidden` wrapper.
  · design-system.css — `.bcard` gains `position: relative` and
    `touch-action: manipulation`; `.bcard:has(> .bcard-grip)` gains the 34px
    inline-end gutter (so the Agents page's read-only mini board is untouched);
    the new `.bcard-grip` rule is the ONE place in the app allowed
    `touch-action: none`; `.board` gains `overscroll-behavior-x: contain` so
    panning columns cannot trigger the OS edge-swipe back.
  (B) "when I zoom in and out the UI gets so scattered."
  · The four app shells wrap `<main class="page">` in `<div class="shell-body">`
    (`container-type: inline-size`), and `.board`'s full-bleed breakout is
    rewritten in `cqw` — the content width EXCLUDING the scrollbar, which is the
    quantity `vw` cannot express. The ±8px scrollbar fudge is deleted; the old
    vw pair stays above as a legacy fallback.
  · `.col-cards`'s cap becomes `clamp(2 TALL cards + gap + padding, 62vh,
    5 REFERENCE cards + 4 gaps + padding)` off `--bcard-h-max` / `--bcard-h` /
    `--bcard-gap` / `--col-cards-pad-b` (429px floor, 928px ceiling).
  · Swept from the ranked list: `.undo-fab`'s `100vw` (scrollbar-inclusive) →
    `100%`, which for a fixed element excludes it; `.acct-hero-value`'s
    `clamp(36px, 6vw, 60px)` → `6cqi` against the hero card itself, so the
    figure keeps its proportion to its own px-sized label across the zoom range.
  · Two defects the new spec FOUND: the header's module switcher pushed the page
    48-64px sideways between ~400px and ~555px (BUG-010 — it now leaves the
    header at ≤600px, riding into the sheet with Log out), and ShellNav's
    integer `scrollWidth - clientWidth` hid the slider chevron when a label was
    clipped by under 1px at a fractional zoom (BUG-011 — measured off the items'
    fractional rects now, with logical start/end from `direction`).
- Verification: tsc clean on both commits. vitest 284/284 (unchanged — neither
  commit touches a service). Playwright, three targeted runs, all
  `.last-run.json` `"status": "passed"`: commit 1's board set 15/15; commit 2's
  zoom + nav + board set 18/18; commit 2's blast-radius set (qa-sweep, the two
  portal journeys, accounting, vault, undo, impersonation) 23/23. BOTH new specs
  were seen RED first — e2e/board-touch.spec.ts measured scrollTop 0 with
  `touch-action: none` back on the card, and e2e/zoom.spec.ts failed at the 50%
  and 80% zoom models with +7px and +2px of real horizontal page overflow before
  the CSS change. Full numbers in TESTING Run 053.
- Review round + FULL GATE on the final tree (folded into both commits, no new
  ADR — ADR-056, IMPLEMENTATION and BUG-009 amended in place). Six findings
  adjudicated against the code; four fixed, two refuted:
  · FIXED — `--bcard-h: 176px` was documented as "the RICHEST card" and was not.
    Measured in the real app: the seeded B-Systems card is 186.3px, 190.4px with
    the name at its 2-line clamp, 202.4px with a long key datum too. Split into
    `--bcard-h` (176px, sizes the CEILING, deliberately short) and
    `--bcard-h-max` (204px, sizes the FLOOR) — floor 373px → **429px**. A6 now
    seeds names that WRAP, so its live-card oracle and the frozen constant
    cannot drift apart in silence again.
  · FIXED — the grip was a full-card-height rail, so stacked cards made one
    unbroken 26px `touch-action: none` strip down the whole column, starting at
    the horizontal centre of a 390px phone. 26 x 44px centred now; a new
    assertion caps its height at half a card, and a new gesture proves the
    gutter beside it scrolls.
  · FIXED — e2e/board-touch.spec.ts reset the column with `el.scrollTop = 0`
    between two touch gestures, which can swallow the next swipe that starts
    inside that scroller. Real `touchSwipe` resets, live geometry for every
    sample point.
  · FIXED — e2e/byteforce-board.spec.ts asserted `clientHeight <= 520`, true
    under the old flat 510px ceiling at any viewport and true today only because
    this file happens to run at 1280x720. It derives the clamp from the CSS's
    own custom properties now.
  · REFUTED — "the ceiling moving 510px → 928px is a regression". It is the fix:
    510px was 2.9 cards and the founder asked for about five. Comment and
    CHANGELOG now state the 692-1497px band inside which "the middle is
    unchanged" is true.
  · REFUTED — "cap the floor to the viewport so the column always fits the
    screen". At 300% that resolves to well under one card, i.e. exactly the
    0.83-of-a-card column BUG-009 exists to delete. The floor is a floor on the
    column BOX; past ~2x the screen is shorter than two cards and the page
    scrolls. Wording corrected instead.
  Gate on the final tree: `npx tsc --noEmit` clean · vitest **284/284**, 23
  files · FULL Playwright **59 passed / 2 skipped** (the audit opt-ins),
  `.last-run.json` `"status": "passed"`, `failedTests: []`, 9.1m. Brand audit
  PASS on the changed surfaces (no hex/font-family added, tokens only, logical
  properties throughout — `inset-inline-end` / `inset-block` / `margin-block`).
  TESTING Run 054.
- Needs founder confirmation:
  (i) THE CENTRED COLUMN STILL SHIFTS BY HALF A SCROLLBAR. The BOARD's jump is
  gone. What remains is that every page's centred content moves by SB/2 —
  7.5px at 100% zoom, 15px at 50% — when a page grows long enough to gain a
  vertical scrollbar (or short enough to lose one). One line fixes it,
  `html { scrollbar-gutter: stable both-edges }`, and the cost is a permanent
  reserved strip of 15/zoom px on BOTH sides of EVERY page at every width — a
  30px dead band at 100% on a 1440 monitor, taken out of content. We did not
  ship it unasked. Say the word and it is one line.
  (ii) THE COLUMN CAP'S SIZE. The floor and ceiling are now honest (never
  shorter than two whole cards, never more than about five). The MIDDLE is still
  62vh, which on a normal laptop window resolves to ~471px — about 2.5 of the
  richest cards, or 3.2 of the lighter ByteForce ones. So "about five cards" is
  what you get when you zoom OUT, not at your usual zoom. If you want five cards
  at normal zoom, that is one number: drop 62vh and let the ceiling
  (5 cards = 928px) rule. It will make a full column about twice as tall as it
  is today. Two consequences that ARE already live and worth knowing: on a
  screen taller than ~1500 points a full column is taller than it used to be
  (558px at 1440x900, 893px at 2560x1440, against the old flat 510px), and past
  about 200% zoom the column box is taller than the screen, so the second card
  is reached by scrolling the page.
  (iii) THE COMPANY SWITCHER LEAVES THE HEADER EARLIER. It used to stay in the
  header down to 400px; it now moves into the burger menu below 600px, because
  between roughly 400 and 555px it was pushing the whole page sideways. Nothing
  is lost — it is in the menu, same as Log out — but the header looks different
  on a narrow window and at 300% zoom.
  (iv) A STYLUS NOW NEEDS THE GRIP, like a finger. A pen obeys the same browser
  scrolling rules as a touch, so letting it drag the whole card would re-create
  exactly the bug you reported. A mouse is unchanged.
  (v) CARDS ARE 22px NARROWER INSIDE, to make room for the grip rail. Rich cards
  (long company name + Call + WhatsApp + the two meta buttons) may run one line
  taller — MEASURED since: the richest B-Systems card is 186.3px, 190.4px once
  the name wraps to its second line, 202.4px with a long key datum as well.
  Worth an eyes-on pass on all three boards, in English and Arabic.
  Carried items from Entries 047, 048 and 049 remain open.
- Next steps: founder test on the PHONE first — open /byteforce/crm with a long
  column, swipe with a finger starting ON a card (the column should scroll),
  swipe sideways (the board should slide), scroll past the bottom of a column
  (the page should keep going), then drag one card to the next stage by the grip
  on its edge. Then on the desktop: set the browser to 50%, 80% and 200% zoom on
  a board page and check nothing runs off the side and the board does not move
  when you filter it. Answer (i) and (ii) above and the rest is one line each.
- Blockers: none.

## Entry 051 — 2026-08-20 — The agents pipeline: its own six columns, and Qualified is the account gate
- Done: the founder's answer to the open question on the Partners & Agents
  board — *"agents stages : lead , contacted , didn't answer , meeting settting ,
  qualified , lost , when he is in qualified he becomes an agent and we create a
  user for hiim and fill in the data of him and I can assing leads for agents
  also"* — shipped in three commits (ADR-057).
  COMMIT 1, the engine:
  · `AGENT_STAGES` (the founder's column order, pinned by a test) + `contacted` /
    `qualified` in `STAGE_LABELS`.
  · `configs/partners.ts` rewritten so the shared body reads ROLE SLOTS
    (`activeActions`, `sameStageExtras`, the terminal guard,
    `attendedDestinations`) instead of literal stage keys; `agentsConfig` is the
    same builder with `followUpStage: "contacted"`, `wonStage: "qualified"`,
    `terminalStages: [qualified, lost]` and the `won_agent` / `create_agent`
    pair. `transition.ts` needed no stage edits — the core was already
    slot-driven — only `PipelineConfig.triggers` so §10.2a can carry PA-*.
  · `SAME_STAGE_FORM_TARGET` (a literal map) superseded by
    `SAME_STAGE_FORM_SLOT`, which names the slot.
  · SPEC §7.2a (the agent card + its Qualified gate table), §10.2a (PA-1…PA-5),
    §7.2's "six columns" line scoped to partner cards, A-5 amended, §13/§14
    updated. 43 engine tests: one per PA row, illegal moves both ways, and a
    describe block proving the PARTNER config's arrays are byte-identical.
  COMMIT 2, the data and the server:
  · `prisma/migrations/20260819180000_agent_stages` — agent rows only,
    `following_up -> contacted`, `won -> qualified`, plus the ActivityLog
    rewrite and the pending-undo retirement. Idempotent by construction.
  · `todo.ts` — the prospect query widened to the union of both configs'
    follow-up slots; the per-row branch reads the card's own config. Without it
    every agent follow-up would have vanished from the admin To-Do silently.
  · `undo.ts` — refuses to write back a stage the card's board does not have.
  · `backup.ts` — a pre-change export is normalised on import.
  · `partners.ts` — `addAlternativeNumbers` uses the card's config (it was
    calling `transition` with the PARTNER config on agent cards; it worked only
    because both kinds share `didnt_answer`), and PP-2/PA-2's trigger now comes
    from the engine result instead of a literal.
  · A dedicated migration integration test that executes the SHIPPED SQL, twice.
  COMMIT 3, the board and the words:
  · `PartnersBoard` split into `<ProspectPipeline>` (one kind, its own columns,
    its own drag state, its own DndContext, `${kind}:${stage}` droppables,
    `data-pipeline` on `.board`) and a dispatcher; Kind = All stacks a Partners
    section then an Agents section.
  · `ProspectEventPanel` and `pages.tsx` `keyDatum` now resolve through
    `partnersConfigFor(kind)` — the panel was consulting the PARTNER config on
    every card, which would have offered an agent the partner columns and had
    every one rejected by the server.
  · Two new stage token families in ALL THREE scopes + the Tailwind bridge + the
    `[data-stage-key]` bindings; `stageColors.ts` gained both keys (its default
    is `lost`, so Qualified would have painted as a loss).
  · `brand-tokens.test.ts` gained the three-way parity guard neutral.css never
    had, plus a stage-key coverage test over every pipeline.
  · i18n: `contacted` / `qualified` in `stageMsgs` with real Arabic, and eight
    NEW sibling keys. No existing English string edited.
  · Seed ships one agent card per agent stage; e2e gained `agent-pipeline.spec`
    (stacked view, both column sets in order, a drag in each board, the
    cross-board no-op, an Arabic pass, and the gate→assign→his-board→his-To-Do
    loop) and journey 3's column locators are scoped to `[data-pipeline]`.
  REVIEW ROUND (same day, folded into these three commits before pushing).
  Every reviewer finding was checked against the code and the schema; all were
  real and all are fixed:
  · THE MIGRATION'S UNDO GUARD retired only the agent-card entry, which promoted
    the OLDER entry beneath it to the head of `pendingUndoFor` — the button then
    offered to revert something that was not the admin's last action, with a
    fingerprint that still matched (ADR-045's `honesty` guard). It now retires
    the affected user's WHOLE pending set, scoped by the OLD stage in the undo
    SNAPSHOT — which also makes statement 3 genuinely idempotent, so the file's
    header claim is now true of every statement.
  · `HistoryPanel` mapped the literal `"PP-2"` to §10.2's prescribed wording, so
    PA-2 lost the "Returned to Lead — new number added" pill the day agent cards
    got their own row ids — inconsistently, since pre-deploy rows kept it. The
    map moved to `historyPhrases.ts` and is BUILT from the configs'
    `triggers.numberAdded` slots.
  · `importBackup` normalised only the cards, so a restored agent's History kept
    speaking the partner vocabulary. One `normaliseAgentStages(tx)` helper now
    mirrors the SQL statement for statement, with a test that runs BOTH against
    identical fixtures and diffs the whole world.
  · `/api/health` probed one column from migration 2 of 12, so a DATA-ONLY
    migration that never applied hid behind `ok: true`. It now diffs the
    committed migration folders against `_prisma_migrations`.
  · The seed shipped five of the six agent columns — `qualified`, the gate
    itself, was empty. It now ships the agent analogue of `wonProspect`.
  · Two literal stage comparisons survived the slot sweep (`pages.tsx`,
    `ProspectEventPanel.tsx`); both read their config's slot now.
  · Two stacked boards each owned a `message`, so a stale partner toast sat
    under the agent one at the same fixed coordinate; and a filtered-out section
    claimed "No partner cards yet." while partner cards existed. One toast slot
    on the dispatcher, and `filtered` picks `noMatches`.
- Verification: `npx tsc --noEmit` clean on all three commits and on the final
  tree. vitest **311 passed / 0 failed**, 25 files (307/24 before the review
  round). Playwright, FULL SUITE on a copied config at port 3111 (3100 was held
  by another project's `next start`, 3000 by the founder's dev server — nothing
  was killed): **64 passed / 0 failed / 2 skipped**,
  `test-results/.last-run.json` → `{"status":"passed","failedTests":[]}`, read
  directly. Migration RE-PROVED after it changed, on a throwaway Postgres with a
  REAL `prisma migrate deploy` (folder parked so the ledger built like
  production's): 11 migrations, then exactly 1, then 0 — 21/21 assertions pass,
  and the old statement 3 was pasted back to confirm the new guards go RED.
  Numbers in TESTING Run 056. Brand audit by hand: PASS.
- Founder-facing: CHANGELOG entry "Agents get their own columns".
- Next: nothing blocking. The ADR carries three alternative arrangements for the
  Kind = All view (drop it, tabs, or one superset board) for the founder to pick
  if the stacked page reads too tall on his monitor — **needs founder
  confirmation**, but the shipped arrangement is the one the lead engineer
  specified and is fully tested.

## Entry 052 — 2026-08-21 — The accounting row ✓ goes green while the row is settled
- Done: the founder screenshotted the accounting row action buttons and said
  *"when I click on the right sign it becomes green"*. Offered the choices, he
  picked the button itself: **the ✓ turns green on settled rows — "so the
  buttons column shows at a glance which rows are approved. Clicking it again
  returns it to the normal colour and puts the row back On hold."** Shipped in
  one commit.
  · One shared `SettleToggle` in `src/components/accounting/forms.tsx` now
    renders BOTH check toggles, which until now were byte-identical in every
    state: income (`row.collected`, PATCH `toggleCollected`) and expenses
    (`row.paid` — the manual PATCH and the AUTO payroll row's POST
    `/api/accounting/payroll-paid`, which is the row kind in the screenshot and
    needed no separate work once the component was shared). State is read from
    the same row truth the status chip reads, so button and chip cannot
    disagree, and the round trip is the API's existing toggle in both
    directions.
  · `.row-toggle--acct-settled` (design-system.css, in the `.acct-chip` block —
    the same accounting fence) swaps in for `.row-toggle--restore` on the
    settled state: `--color-acct-positive-tint` background,
    `--color-acct-positive` ink, border a `color-mix` of the same ink exactly as
    `.acct-chip--off` does with warning. Colour only — no size, no padding, no
    radius — so the action column never reflows on a flip. No new token, no hex
    anywhere. **Correction after review:** the pair did NOT already exist in all
    three brand scopes. In `branding/b-systems/tokens.css` it had been sitting
    inside the `.bs-mesh` rule since the day it landed, below the
    `[data-brand="bsystems"]` block — so the B-Systems scope declared nothing,
    and a bare `var()` with no fallback means no green at all there. It painted
    only because the accounting root layout stamps `data-brand="byteforce"` on
    `<html>` and `ModuleBrandScope` re-stamps just an inner `<div>`, so the
    byteforce value inherited through. Moved into the brand scope, and
    `brand-tokens.test.ts` now reads tokens per SCOPE (brace-matched) instead of
    per file — which is why every guard had been blind to it — with a new
    three-scope check over `--color-acct-*` beside the ADR-057 stage one.
  · NOT BY COLOUR ALONE: `aria-pressed` on both toggles, with the accessible
    NAME fixed to the state it represents — `Collected` on income, `Paid` on
    expenses — and the flipping action wording in `title` only. **Corrected
    after review:** the first cut put the action wording in `aria-label` too, so
    a collected row announced "Mark pending, pressed" — name describing the next
    action while `pressed` described the current state, the WAI-ARIA APG
    anti-pattern, and it made the title a duplicate of the name into the
    bargain. Income still gains `markCollected` / `markPending` with real Arabic
    (تعليم كمحصّل / إعادة إلى المعلّق) — they are its titles now, matching the
    `approveMarkPaid` ⇄ `markOnHold` pair expenses already had.
    `toggleCollected` is retired from use but KEPT in the dictionary with a
    comment — shipped English strings are never edited or removed.
  · Also after review: the ✓ is `disabled` while its own request is in flight
    (two fast clicks used to fire the reverse toggle behind the first and land
    back on the original state), and a failed toggle renders a `.row-error`
    beside the row's buttons instead of failing silently — which mattered more
    once the button's colour became the row's primary state cue.
  · Boundary recorded, not changed: un-settling an income row that is in the
    view only because its CASH landed there takes it out of that month — cash
    cleared, so the row goes back to its own month, pending. Holding it would
    park an uncollected amount in a month it does not belong to. The e2e now
    walks that leg too, not just the issue-month one.
  · Both brands: the module stamps `data-brand` per company (ADR-054 directive
    D) and the accounting green pair is byte-identical in `byteforce`,
    `b-systems` and `neutral`, so the ByteForce and B-Systems books read the
    same. #1B7A44 on #E6F4EC = 4.73:1, AA for normal text.
- Decision record: **no new ADR.** The accounting green is an existing,
  deliberate exception to the R4 "no green anywhere" ruling (ADR-031
  Resolution), created by commit 8fe9e05 for `.acct-chip--good` — and it turned
  out that exception had a code comment and a CHANGELOG line but **no ADR at
  all**. It is written down now as **ADR-054 — Addendum (2026-08-21)**, which
  states the original exception in full and then records this extension. The
  exception does not widen: same two tokens, no new hue, no new scope, one more
  consumer inside the same accounting fence on the same money-row-status
  semantics. The addendum says explicitly that taking this green OUTSIDE
  accounting WOULD be a widening and would need its own ADR against R4.
- Verification (final, after the review fixes): `npx tsc --noEmit` clean.
  vitest **312 passed / 0 failed**, 25 files — the 311 baseline plus the new
  accounting three-scope token test. Playwright **FULL SUITE**:
  **65 passed / 0 failed / 2 skipped** (the two standing `e2e/audit.spec.ts`
  opt-ins), `test-results/.last-run.json` → `{"status":"passed"}` with an empty
  `failedTests`, read from the file rather than inferred from a piped summary.
  `e2e/accounting.spec.ts` holds 5 tests: the four pre-existing ones untouched,
  assertions included, plus the new one. It asserts `aria-pressed`, the state
  CLASS and the flipping `title` on all three row kinds in BOTH directions, and
  samples the resolved background exactly once — under the B-Systems brand,
  against the ByteForce one — because a class flips from the same React branch
  under either brand and proves nothing about tokens. Rows are booked into
  `2099-01`; the one honest caveat, now written into the spec's own comment, is
  that the ✓ stamps TODAY's date, so an income row's cash sits in the current
  month between a click and its un-click (which is exactly what the cash-month
  leg exercises). Numbers in TESTING Run 058. Brand audit by hand: PASS. Port
  note: 3000 and 3100 were both free this session, so the stock config ran on
  3100 and no process was touched.
- Founder-facing: CHANGELOG entry "The ✓ on an accounting row goes green when
  the row is settled".
- Next: nothing blocking. One thing worth the founder's eye when he tests: the
  green ✓ is now the SECOND cue for a settled row, beside the Collected/Paid
  pill in the Status column — if he'd rather the pill went away now that the
  button carries it, that is a one-line change, but nothing was removed without
  him asking.

## Entry 053 — 2026-08-21 — One month of someone's pay, without touching their salary
- Done: the founder, on the expenses screen: *"when I edit an expense of the
  type of payroll and it is being edited it doesn't automatically edit in the
  actual payroll roster because it can be because of a deduction or something"*.
  Answered in the opposite direction to the words — it must NOT edit the roster,
  because `memberAt()` effective dating would apply that change from the month
  FORWARD, permanently — and shipped in two commits (ADR-058).
  · COMMIT 1, deduction and bonus become writable. `AcctExpense.deduction` /
    `.bonus` have existed since the accounting migration and `expenseAmount()`
    has always netted them, but nothing in either app could WRITE one: the form
    body carried ten keys and neither of these, and the ORIGINAL SPA had no
    field either (a full grep of `Accounting/` for /deduction|bonus/i returns
    four hits, two of them the word "bonus" in prose). A deduction could only
    ever arrive by importing the old file — the gap he hit. Now: two optional
    EGP fields on the expense modal, shown only for type payroll; both on
    `ExpenseRowDto`, both in `expenseSchema` (so POST and PATCH validate them
    server-side for free), both written by `resolveExpenseData`. NO MIGRATION —
    the columns predate this work (`migration.sql:35-36`).
  · COMMIT 2, the month-only override. A derived salary row now offers BOTH
    payroll paths side by side, worded as opposites: **"Edit in roster"**
    (*"…from this month FORWARD"*) and the new **"Adjust this month only"**
    (*"…THIS MONTH ONLY. The roster salary, and every other month, stay exactly
    as they are."*), which opens the modal prefilled to CREATE the linked
    override — person, month, department, the derived salary as the base,
    adjustments empty — and the modal names the person and the month so it says
    which path he is in. The engine already made a linked manual payroll row
    replace the derived one for its month; only the UI could not reach it. The
    mechanism was already named by the original on this very form ("Pick a
    person only if this should REPLACE their automatic salary for this month",
    already in our dictionary with real Arabic), so this is a shortcut to a
    concept he has been shown, not a new one.
  · THE PAID-STATE TRAP, settled as the SINGLE-OWNER APPROVAL INVARIANT: for any
    (person, month) the approval has exactly one owner — the `AcctPayrollPayment`
    mark while the salary is derived, the covering expense's own `paid` while an
    override exists — and the mark is kept as a SHADOW of the covering row so
    the approval, and its ORIGINAL date, transfer at every boundary instead of
    being dropped or duplicated. Approve an auto row, override it: it stays
    Paid, and the tile moves by the deduction, never by a whole salary. Delete
    the override: the derived row returns with the approval it was carrying.
    The SPA had no transfer at all (it orphaned the mark and resurrected the row
    from a possibly months-stale value) — a deliberate correction, not a port.
  · Two money guards the original also lacked: a deduction larger than
    base + bonus is REFUSED server-side (a negative net turns an expense into
    income and hands the treasury cash), and clearing a field stores NULL rather
    than 0 so the exported document keeps the shape the old app reads.
  · REVIEW ROUND, folded into these same two commits — five real defects, each
    reproduced against the real database before and after the fix:
    (1) HIGH, money. The shadow deleted the approval mark on ACQUIRE, so
        "+ Add expense → Payroll → pick a person" (which ships Status = On hold)
        destroyed that person-month's approval, and deleting the row could not
        rebuild it: 500,000 piasters of approved spend left March and never came
        back. Acquire now PARKS; only the ✓ and Status → On hold un-approve.
    (2) HIGH, money. Two linked payroll rows for one person-month both counted a
        full salary (1,000,000 piasters for one 5,000 EGP salary) — `covered` is
        a Set, `monthExpenses` is not. Refused now on create and on update, with
        the existing row named in the 400.
    (3) MEDIUM, money. The negative-net floor existed only on the form; the
        IMPORT is the only path that has ever populated these columns and let
        `{amount: 5000, deduction: 9000}` through as a −400,000 expense that
        ADDS cash. Refused by name, before the REPLACE transaction.
    (4) LOW, audit. The mark's `paidDate` was rewritten with the day the
        override was typed. The upsert re-asserts (`update: {}`); the test that
        should have caught it now seeds a distinct earlier date.
    (5) LOW, money. A paid override for a month the roster does not pay left an
        orphan mark; reactivating that person later materialised an
        ALREADY-APPROVED salary. The shadow now writes only where the roster
        actually posts one.
    Plus two presentation fixes: the Arabic labels of the two payroll paths
    opened with the same word (they now differ at word one, as English does),
    and the override modal's month/person are LOCKED so its banner can never
    describe a save that lands elsewhere.
    Seven distinct findings, all reproduced, all fixed — none refuted. Each has
    a permanent regression test; ADR-058 decisions 1, 4 and 5 were amended in
    place so the record and the code say the same thing.
  · REQUIREMENT 7 AUDITED, NOTHING TO FIX: every surface — dashboard, P&L,
    treasury, departments, accounts payable, the expenses page and its section
    totals — already sums through `expenseAmount()`. The only raw `.amount`
    reads for a payroll row are the two that must be the BASE (the modal's edit
    field and the new sub-line). Proven by test rather than changed.
- Tests: 74 accounting unit + integration (engine 39, new
  `accounting.integration.test.ts` 22, import/export integration unchanged and
  green), `e2e/accounting.spec.ts` 7/7. Two new e2e journeys: the fields with
  the row maths and the server refusal, and the founder's full override journey
  including both paid directions and the revert. TESTING Run 059.
  After the review round, the FULL gate on the final tree (TESTING Run 060):
  `npx tsc --noEmit` clean · `npx vitest run` **347 passed / 26 files** (+8, all
  regression guards for this round) · `npx playwright test` **67 passed / 2
  skipped**, `test-results/.last-run.json` `{"status":"passed","failedTests":[]}`
  read from the file · brand audit **PASS** (one finding fixed: the newly
  reachable `.field-input:disabled` had no token-driven look) · and a MONEY
  PROOF measured end to end — a 200 EGP deduction and a 300 EGP bonus over two
  roster salaries move the month total, the P&L, accounts payable and the
  treasury by exactly themselves and nothing else, with two people counted
  twice in neither the rows nor the money and `committedSalary` fixed at
  1,200,000 piasters throughout.
- Found and fixed on the way: BUG-012 — `e2e/accounting.spec.ts` was ALREADY RED
  on a clean tree. Its cross-brand paint comparison sampled a settled ✓'s green
  the instant the class landed, and `.row-toggle` transitions `background-color`
  over .15s, so it read a different alpha every run. Verified pre-existing by
  stashing this work and re-running. Now polls until the paint stops moving.
- In progress: nothing mid-flight; tree clean, both commits amended with the
  review round and PUSHED to `origin/main` (production redeploys from it).
- Next steps: the four founder-confirmation items below. `/phase-gate` still
  owns the phase's Definition of Done, but the FULL vitest and Playwright
  suites are green on this tree as of Run 060, so it starts from a known-green
  baseline rather than an unknown one.
- Blockers: none.
- Needs founder confirmation:
  (1) THE ROW'S MATH LINE. `Base EGP 5,000 − deduction EGP 200 + bonus EGP 50`,
      muted, under the net. The original app showed the NET ONLY on every screen
      and had no breakdown anywhere, so there was nothing to mirror — this
      presentation is ours, deliberately kept to the original's density. Anything
      richer (a column per part, a tooltip) is a design decision he should make.
  (2) THE WORDING OF THE TWO PATHS — "Edit in roster" (from this month forward)
      vs "Adjust this month only". Both hints are new EN + AR strings; the AR is
      hand-written to read as a genuine contrast
      («من هذا الشهر فصاعدًا» vs «هذا الشهر فقط»).
  (3) DELETING A PAID OVERRIDE returns the derived salary APPROVED, dated the
      day that person-month was actually approved (the parked mark's own date;
      the override's own date only when the approval originated there). The
      alternative — returning it On hold so he re-approves consciously — is
      defensible; we chose not to lose an approval silently, because that
      direction costs a full salary in the month's cash.
  (4) A SECOND payroll row for the same person and month is now REFUSED with
      *"{name} already has a payroll row for {month} — edit that row instead of
      adding a second one."* Refusing is the safe answer (two rows pay him
      twice), but he may prefer the modal to warn him BEFORE he types, or to
      offer "open the existing row" instead of an error after Save.

## Entry 054 — 2026-08-21 — One pipeline for partners and agents, a Waiting column, and the login as its own step
- Done: the founder's requirements list, section 1 (plus his answer to the scope
  question — *"Same stages for both"*), shipped in four commits, each
  type-checking clean with its own tests.
  (1) THE ENGINE (ADR-059): `PARTNER_STAGES` and `AGENT_STAGES` collapse into one
      `PROSPECT_STAGES = lead · contacted · didnt_answer · meeting_setting ·
      waiting · qualified · lost`, in his dictated order. The two kinds now
      differ in exactly three slots — what Qualified requires, what it creates,
      and its row id — asserted key by key. Contacted and Waiting open no field
      group at all (items 1.2 / 1.1), Qualified never asks for credentials
      (1.3), and `followUpStage` is null so no stage implies a follow-up (2.1).
      `requiredGroupFor` / `requiredGroupForTarget` are exported so the board
      and the panel ASK the engine whether a move opens a form instead of
      restating the rule; `cancelledDestinations` becomes a config slot. SPEC
      §7.2 and §10.2 rewritten normatively (PP-1…PP-9), §7.2a/§10.2a superseded.
      The Waiting token family lands in all three brand scopes at once, because
      the guard test fails the moment a new stage exists without one.
  (2) THE DATA + THE SERVER: the migration walks partner rows
      `following_up → contacted` and `won → qualified` with the ActivityLog
      rewrite and the pending-undo retirement, mirroring ADR-057 statement for
      statement with the predicate inverted; the restore helper is generalised
      to `normaliseProspectStages` and the anti-drift test EXTENDED to execute
      both shipped folders and diff SQL against TypeScript. Account creation is
      lifted out of the stage move into `createAgentAccount` /
      `createPartnerLogin` behind an admin-only route. The To-Do is driven by
      the follow-up RECORD, never by the column.
  (3) THE BOARD + THE WORDS: one board again (one DndContext, one overlay, one
      toast), the Kind filter filtering cards rather than boards, every
      partner-facing "Won" now "Qualified", the account button, and the honest
      "Qualified, no account yet" state. New EN+AR keys throughout; every
      existing English value left byte-identical and marked `@deprecated`.
  (4) DOCS: ADR-059, this entry, the changelog in his voice, IMPLEMENTATION
      notes on the four traps, TESTING Run 061.
  (5) THE REVIEW ROUND (folded back into the four commits above, not a fifth):
      fourteen reviewer findings adjudicated against the code and the schema.
      Six real ones fixed: the ONE board judged every drop with the PARTNER
      config, so an agent dragged into Qualified opened a modal with no fields
      in it (PP-6 says a pure move); the To-Do filtered Didn't Answer out by
      COLUMN while the engine offers "Record a follow-up" there, so the record
      went nowhere (SPEC §7.2c wins); a follow-up recorded on a meeting card
      took the MEETING off the To-Do and off the card; `importBackup`'s
      TypeScript twin bumped `@updatedAt` where the SQL does not, which would
      strand a restored card's pending undo on a 409 for ever and re-sort the
      board; a qualified PARTNER with no login was indistinguishable from one
      with an account; and the stage-token guard scanned the FILE rather than
      the `[data-brand]` scope — the exact blind spot the accounting-green guard
      beside it was rewritten to close. Two dead/stale artefacts removed
      (`SAME_STAGE_FORM_SLOT`, four schema and service comments naming the
      deleted `won_agent` gate). One refuted: widening the migration's stranding
      guard to every card the statements moved would destroy its documented
      idempotence. Five new regression tests, and two of the fixes were
      mutation-proved (narrow the migration predicate → the new fixture fails;
      restore the Prisma `updateMany` → the parity test fails on
      `fingerprintValid`).
- Verification: tsc clean; vitest 361/361; Playwright 71 passed / 2 skipped /
  0 failed with `.last-run.json` green; brand audit PASS (no hardcoded colours
  or fonts, no new class or string, 44 stage tokens IN SCOPE in all three of
  byteforce + b-systems + neutral, Waiting among them, plus the Tailwind bridge
  and the `[data-stage-key]` binding). The migration was PROVED TWICE on a
  throwaway database — once for Run 061 and again for the review round: schema
  deployed WITHOUT the new folder, production-shaped rows written in the retired
  vocabulary, then the real `prisma migrate deploy`, then a second deploy and a
  raw re-execution for idempotence (Run 062 has the before/after counts).
- In progress: nothing mid-flight; tree clean, four commits LOCAL and unpushed.
- Next steps: `/phase-gate` on a known-green baseline, then push.
- Blockers: none.
- Needs founder confirmation:
  (1) QUALIFIED IS STILL TERMINAL (SPEC §11 A-14). A card qualified by mistake
      can only be walked back inside Undo's 10-minute window, or deleted. That
      mattered less when qualifying minted an account; now that it costs
      nothing, mis-qualifying is cheaper to do and just as hard to undo.
  (2) THE WAITING COLOUR is DERIVED, not chosen: the arithmetic RGB midpoint of
      Meeting Setting and Qualified in each brand, per the rule
      DESIGN-APPLICATION-SPEC §1.3 already applies to Negotiation. On the
      B-Systems ramp that lands it close to the Sending Proposals hue — a
      different board, never the same page, but his eye should confirm it.
  (3) `lead` IS NOW OFFERED AS A NEXT ACTION in the panel, not only reachable by
      dragging a card back. It falls out of "the action set is the column set",
      which is what makes Waiting leave in both directions by construction.
  (4) A PARTNER'S LOGIN moved to the same explicit button as the agent's, because
      the Qualified gate no longer carries a password. A partner who converts
      today therefore has no account until someone presses it — deliberate, and
      the state is labelled on the card, but it is a change in what "converted"
      hands him.

## Entry 055 — 2026-08-22 — Five founder asks: roster lock, campaigns cost line, B-Systems dept, the phone module bar, the real app icon
- Done:
  - ADR-060 (all five asks in one decision — they share one constants file
    and one design). Four commits, each type-checked and tested on its own:
  - (3.2) The expense row's "Edit in roster" shortcut is REMOVED — a salary
    can never be edited from the expenses screen. The Payroll Roster page
    (module nav) is the only place a salary changes; the row keeps the ✓
    approval, the ADR-058 "Adjust this month only" override, and the
    `from roster` badge now carries a hint (new key `fromRosterHint`, EN +
    real Arabic) saying where the salary lives — delivered twice after
    review: as the badge's title (hover, desktop) AND as visible text
    appended to the adjust modal's banner, because a title tooltip never
    shows on touch. Dead keys `editInRoster` / `editInRosterHint` deleted
    WITH the affordance — not a reword; every surviving English string is
    byte-identical (e2e-asserted; `adjustBanner` itself untouched — the
    pointer is a separate appended sentence).
  - (3.3) New expense type `media_campaign` — "Media Buying / Campaigns" /
    "شراء الإعلانات / الحملات": an ordinary cost against profit, BOTH
    companies (the strict-equality media gates were left untouched and are
    now pinned by tests). Constants-only: engine, dropdowns, P&L, Zod and
    reports all pick it up. Round trip over the founder's REAL books passes
    unedited — no historical number moved.
  - (3.4/3.5) `bsystems` department — "B-Systems" both languages (brand
    names stay untranslated). ONE change serving both of his items: the
    expense modal's "— Overhead —" select, the roster's Department select,
    the income modal and the departments report all render from ACCT_DEPTS.
    Bonus fix (called out in the ADR): the income modal no longer lists
    "Other" twice.
  - (4.1) The module bar: ≤820px the rigid header switcher leaves the header
    and a full-width 1fr-cell bar renders under it in all four shells — one
    tap, ≥44px targets, current module inverted, cannot overflow any width
    (the strip was overflowing +44px at 601px — BUG-010's band moved when
    ADR-054 added the fourth segment). Sheet switchers re-grounded (they
    inherited the indigo header's white ink onto the white sheet) and
    tap-sized — after review, ≥44px in BOTH axes (the EN toggle segment was
    ~35px wide), and both e2e tap-size loops pin width as well as height.
    Also after review: below ~340px the longest bar labels outgrow a 1fr
    cell — the cut is now a visible ellipsis (the label rides in its own
    span because text-overflow never applies to a grid container), asserted
    by a new 320px module-bar test. qa-sweep permanently samples 601px.
    Desktop untouched; single-entity users get no bar.
  - (4.2) The install identity: (home)/icon.svg now embeds the OFFICIAL
    B-Systems mark (placeholder gone), plus root apple-icon.png and
    manifest.ts ("B-Systems", real-mark PNGs incl. maskable). Proven on the
    built app (e2e/app-icon.spec.ts) that root metadata injects without a
    root layout. All other group icons untouched.
  - Review fold (same session, before push): three reviewer findings — all
    low, all real — fixed inside these same commits: (1) bar labels ellipsize
    below ~340px instead of clipping silently, (2) sheet switcher segments
    are ≥44px in both axes and the tests pin width too, (3) the roster
    pointer is visible text in the adjust modal, not only a hover title.
  - Gate discovery (Run 064): the full suite exposed a latent AIM bug in
    board-touch's grip-drag test — dnd-kit's edge auto-scroll slides the
    board under a held finger, so a PRE-drag drop coordinate landed one
    stage too far once accounting.spec (heavier this batch) warmed the run.
    Product correct; test re-aims at the LIVE column and pins the modal
    eyebrow's stage (IMPLEMENTATION has the full mechanism).
  - Docs: ADR-060, TESTING Runs 063–064, IMPLEMENTATION (seven traps + the
    auto-scroll aim note), CHANGELOG.
- In progress: nothing — the tree is clean; the four commits (review fold
  included) pushed to origin/main after the Run 064 full-tree gate.
- Next steps: founder to see the confirmation items below; consider
  re-typing his two real campaign expenses (his call).
- Blockers: none. (Port note: another workstream held 3100 mid-session; the
  app-icon e2e ran on a deleted COPY of the config at 3200 — no process was
  killed.)
- Needs founder confirmation: (1) the B-Systems DEPARTMENT sits beside the
  B-Systems COMPANY filter — confirm he means a service line, not the
  company scope. (2) whether to re-type his two existing campaign expenses
  from "Media Spend (pass-through)" to "Media Buying / Campaigns" (no number
  moves either way). (3) iOS saves made inside ByteForce also carry the
  B-Systems mark (4.2 as written; flag only if he objects). (4) old-app
  exports are one-way once the new ids are in use: identical totals there,
  but raw-id labels and no departments-report line for bsystems-tagged rows.

## Entry 056 — 2026-08-23 — Three founder asks: date-only follow-ups, the Today chip, the Today-only To-Do
- Done:
  - (1) "remove the time of the follow up just the date" — every follow-up
    form lost its time input (ByteForce LeadEventPanel + board modal,
    B-Systems roleForms for all four roles, the prospect panel, the portal
    group forms), and every surface that printed a follow-up due date with a
    clock is date-only now: both boards' key datums (Next/Response), the
    stage records (GroupHistory → lead details + call sheet), the prospect
    card line, and the To-Do rows. NO schema change: dueAt stays a UTC
    instant, absent time defaults to 09:00 Cairo server-side (the V2 §3
    agent convention, now universal; `followUpSchema.time` stays optional so
    the API keeps accepting it). Meetings untouched — every meeting/
    reschedule time input and display keeps its time. Four `followUpTime`
    dict keys are now unreferenced and KEPT with comments (house convention;
    EN strings byte-identical).
  - (2) The Today chip — "a little filter in top of the follow up column":
    both lead boards' Following Up column heads carry a token-styled
    aria-pressed toggle ("Today · N", real Arabic "اليوم"), counting the
    cards whose latest follow-up falls on today's CAIRO day (new pure
    `sameCairoDay` helper; never local-time parts). Client-side over loaded
    cards, default OFF, plays with column scroll, drag-drop (the droppable
    is still the whole column) and the FilterPanel. Prospect board: no chip
    (no follow-up column since ADR-059). e2e: toggle on/off, count
    agreement, overdue card disappears/reappears, Arabic RTL pass.
  - (3) shipped in the following commit this same session: the To-Do goes
    Today-only (no Overdue section) and drops the partner/agent pipeline
    rows at the SERVICE (`prospect_follow_up` / `prospect_meeting` gone);
    statements and milestones stay with due-before-end-of-today semantics —
    a payment expected yesterday still shows TODAY.
  - Docs: ADR-061, this entry, CHANGELOG, IMPLEMENTATION (the follow-up-vs-
    meeting time-input distinction), TESTING Runs 065–066.
- In progress: nothing — three commits, tree clean, not pushed (founder
  pushes after his own look, as agreed).
- Next steps: founder to review the confirmation items below.
- Blockers: none.
- Needs founder confirmation: (1) **Overdue items are now INVISIBLE on the
  To-Do** — by his instruction ("remove all the overdue section"), an
  overdue follow-up/meeting no longer appears there at all (it still shows
  on the board cards); this supersedes the earlier remain-visible-until-
  completed principle for overdue items. Statements/milestones expected
  before today still show under Today so money never vanishes — confirm
  both halves. Same reading on the board: while the Today chip is PRESSED,
  the Following Up column hides overdue follow-ups too (the label means
  literally today; default-off keeps them visible) — confirm this reading,
  or the chip grows to include overdue. Carried from Entry 055: (2) the B-Systems DEPARTMENT sits
  beside the B-Systems COMPANY filter — confirm he means a service line,
  not the company scope. (3) whether to re-type his two existing campaign
  expenses from "Media Spend (pass-through)" to "Media Buying / Campaigns"
  (no number moves either way). (4) iOS saves made inside ByteForce also
  carry the B-Systems mark (4.2 as written; flag only if he objects).
  (5) old-app exports are one-way once the new ids are in use: identical
  totals there, but raw-id labels and no departments-report line for
  bsystems-tagged rows.

## Entry 057 — 2026-08-23 — Founder 2.2/2.3: the To-Do learns to be checked off
- Done:
  - Founder items 2.2 (link CRM stages with To-Do tasks) and 2.3 (manual
    task completion), on top of the Today-only shape ADR-061 just shipped.
    Three commits, local only (not pushed):
  - (1) `8c894e9` — the STATE: `TodoDone` (one row per manually-checked
    task, keyed to the UNDERLYING record via four unique cascade FKs, dueAt
    snapshot, completer id + label), a real migration
    `20260823071649_todo_done` proved on a throwaway Postgres (from-scratch
    deploy + idempotent re-deploy), the `setTodoDone` service (liveness
    walls: only a live task in today's Cairo window is checkable; uncheck
    deletes — the checkbox is its own undo), two brand-partitioned routes
    re-deriving access from the record (`requireLeadAccess` / admin-only
    money kinds; prospect-parented records 404 per ADR-061), backup MODELS +
    db-reset registration, 17 new integration cases.
  - (2) `01dbf41` — the PROJECTION + UI: `todoFor` items carry `recordId`;
    manual marks subtract from Today (valid for the Cairo day they were
    made — a checked-but-pending statement/milestone RETURNS tomorrow,
    money never vanishes); a derived Done section (moved / superseded /
    meeting outcome / paid / milestone completed; auto beats manual and is
    not restorable; manual unchecks back to Today); the checkbox first in
    every row for every role in both apps (native input, string-free client
    component, pre-translated aria); 13 new i18n keys with real Arabic,
    existing EN byte-identical; e2e todo-done.spec (check, uncheck,
    auto-done via the board's drag event, agent role + 403 walls).
  - (3) docs: ADR-062, SPEC §5.8 + §13 clause, CHANGELOG in the founder's
    voice, IMPLEMENTATION note on the identity trap, TESTING Runs 068–070
    (070 is the ship gate: tsc clean, 408 vitest, 85 e2e + 2 skips with
    `.last-run.json` "passed", the migration re-proved 14/14 from scratch and
    idempotent on a throwaway Postgres, brand audit PASS).
  - Review round folded into the same three commits (no new ADR — the shape
    held, four edges did not): **auth before the record lookup** on both done
    routes (an anonymous POST was getting 404 vs 401 and could tell a real
    record id from a made-up one — `requireUser` now runs first, with
    `requireLeadAccess(leadId, user)` and a new `assertRole` so the money
    branch keeps one session round-trip); **the checkbox survives a dead
    network** (a rejected fetch was leaving the row's control disabled with no
    message — try/catch/finally); **the Done section says "Completed today"**
    on the page instead of only in the ADR; **a delayed meeting is documented
    as a MOVED task, not a completed one** (SPEC §5.8); and **§13's scope-wall
    clause is now backed by real tests** — a new
    `todo-done-routes.integration.test.ts` drives the actual route handlers
    with only the session stubbed. Found on the way and filed, not fixed:
    BUG-013 (undoing a T-7 delayed reschedule leaves `outcome: "delayed"` —
    pre-existing, lives in the undo snapshot's ref ordering).
- In progress: nothing — tree clean, three commits, pushed after the gate.
- Next steps: founder to review the confirmation items; BUG-013 when the undo
  system is next opened.
- Blockers: none.
- Needs founder confirmation: (1) NEW — a follow-up DUE TODAY whose lead
  moved stage on an EARLIER day lists under today's Done as "Moved to
  {stage}" (the Done window keys on the task's due date; the alternative —
  filtering by when the move happened — needs history scans). Confirm this
  reading. (2) NEW — meaning of the checkbox on MONEY rows: checking a
  statement/milestone hides it for TODAY ONLY and it returns tomorrow while
  still pending (deliberate — money never vanishes; the real completion is
  Mark paid / the milestone check). Confirm that is the wanted behaviour.
  (3) NEW — a meeting DELAYED to another day leaves today's To-Do with NO
  Done row (it is a moved task; it comes back to Today on its new date).
  Giving it a "Meeting delayed" Done row would mean snapshotting the
  pre-reschedule instant — a schema column — so it waits on his word.
  Carried from Entry 056: (4) overdue items invisible on the To-Do +
  the pressed Today chip hiding overdue follow-ups — confirm both readings.
  Carried from Entry 055: (5) the B-Systems DEPARTMENT beside the B-Systems
  COMPANY filter — confirm he means a service line. (6) re-typing the two
  campaign expenses to "Media Buying / Campaigns" (no number moves).
  (7) iOS saves inside ByteForce carry the B-Systems mark. (8) old-app
  exports one-way once the new accounting ids are in use.

## Entry 058 — 2026-08-25 — The follow-up time comes back, optional — and the app learns to tell chosen from default
- Done:
  - One founder request, verbatim: *"let's get the time back for the follow
    up but it's not mandtory"*. A REFINEMENT of ADR-061 (three days old),
    not a revert: the day-only default stays the norm, the time becomes an
    available extra. Two commits, both carrying the review fixes of (4) below:
  - (1) `8ed1119` — the MARKER and the SERVER: `FollowUp.dueTimeSet Boolean
    @default(false)` (a boolean, not a second copy of the wall clock —
    `dueAt` stays the single source of the instant), written from the wire by
    `followUpDueTimeSet` in groups.ts and stamped in `persistGroup`; the real
    migration `20260825093000_follow_up_due_time_set` with its backfill,
    proved on a THROWAWAY Postgres over real legacy rows (rewound to the
    pre-migration state, 5 rows planted across both sides of Egypt's DST →
    3 marked chosen / 2 left as days; re-run twice unchanged; `migrate diff`
    "No difference detected"); the same rule twinned into `importBackup`
    (`backfillFollowUpDueTimeSet`) so restoring a pre-marker backup cannot
    flatten legacy times, with a parity test that runs the shipped migration
    SQL and the twin against identical fixtures; 9 new integration cases + 3
    unit cases.
  - (2) this entry's own commit — the FORMS and the DISPLAY: the optional time input back
    on all four follow-up forms (internal LeadEventPanel, bsystems roleForms
    including the light agent/partner variants, partners ProspectEventPanel,
    portal groupForms) — no `required`, beside the date in the meeting forms'
    two-column grid, labelled with the house's existing optional idiom via
    `optionalLabel(locale, followUpTime)` so ADR-061's four surviving
    `followUpTime` keys are RE-referenced (English byte-identical) instead of
    duplicated; one new Msg `optionalSuffix` ("(optional)" / "(اختياري)").
    Every payload builder omits the key when the box is blank. Every
    follow-up display went conditional — `todo.ts` `withTime` is per row on
    Today AND Done, plus `formatCairo(dueAt, dueTimeSet)` on the B-Systems
    board (Next + the negotiation Response datum), the ByteForce board, the
    prospect card and `GroupHistory` (the one line behind lead detail,
    prospect detail and the call sheet). Meetings untouched. New
    `e2e/follow-up-time.spec.ts` (blank ⇒ date / chosen ⇒ clock on records +
    board + To-Do; 23:45 still belongs to today; an Arabic pass), and the
    three ADR-061 "no time input" assertions flipped to "optional input
    present, not required".
  - (3) docs: ADR-063 (the marker, the backfill rule and its one false
    negative, the alternatives), CHANGELOG in the founder's voice,
    IMPLEMENTATION note on the omit-the-key-when-blank trap (met from the
    opposite direction to ADR-061's) and the Cairo-wall-clock SQL,
    TESTING Run 071 (tsc clean, 420 vitest, 88 e2e + 2 skips with
    `.last-run.json` "passed", the migration proof with before/after counts).
  - (4) REVIEW ROUND before the push — five findings adjudicated against the
    code and the schema, four fixed, one refuted-as-stated-but-documented, all
    folded into the two commits above (no third commit for the fixes):
    - **The restore could invent a clock (medium, FIXED).** `importBackup` ran
      the ADR-063 backfill unconditionally, so it also rewrote rows from a
      POST-marker export that legitimately carry `dueTimeSet = false`. Proved
      red first with a new round-trip test (a date-only row at 10:00 Cairo came
      back `true`), then gated on the payload's era —
      `predatesFollowUpDueTimeSet(rows)`, since a pre-marker export has no such
      key at all. Two new integration cases: the post-marker round-trip stays
      untouched, the pre-marker export is still backfilled.
    - **The seed broke the backfill's own invariant (low, FIXED).** Four demo
      follow-ups sat at 10:00–13:00 Cairo with no marker — the state the rule
      calls impossible, and the reachable population that made the bug above
      visible. Three now say `dueTimeSet: true`; the fourth moved to 09:00
      Cairo and stays unmarked, so the demo has one example of each shape.
    - **Four stale i18n comments (low, FIXED).** The `followUpTime` keys still
      read "UNREFERENCED since ADR-061"; ADR-063 re-references all four through
      `optionalLabel()`. Comments replaced in auth/crm/internal/partners dicts —
      strings untouched, English still byte-identical. (`todo.ts`'s two
      genuinely-unreferenced keys keep their notes.)
    - **The blind-twin doc comment (medium, same fix).** "Rows already marked
      are never touched, so this is safe to run on any database" was true only
      of rows marked TRUE. Corrected in place.
    - **The spring-forward hour-shift (low, REFUTED as a defect, DOCUMENTED).**
      A posted 00:30 on 2026-04-24 prints as 01:30 — but that wall clock does
      not exist that night, and no instant both keeps the posted DAY and shows
      00:30. Re-measured over every 2026 transition: 45 date×time cases, 45
      keep their day, 3 clocks move (all the non-existent midnight hour).
      Accepted as an ADR-063 consequence and noted beside the nudge in
      groups.ts; no behaviour change.
  - FINAL GATE on the shipped tree (TESTING Run 072): `npx tsc --noEmit`
    clean; `npx vitest run` **32 files / 422 passed** (+2 for the new backup
    round-trip cases); the FULL Playwright suite **88 passed + 2 skipped / 0
    failed** in 11.9m with `test-results/.last-run.json` read directly as
    `{"status":"passed","failedTests":[]}` (3100 was held by the
    `D:\Healthcare App` server again, so the config was copied to port 3111
    and the copy deleted); and a MIGRATION RE-PROOF on a throwaway Postgres —
    16 checks, 0 failures: 15/15 from empty, "No pending migrations" on the
    second deploy, then rewound and re-deployed over planted legacy rows so
    the backfill was watched classifying **14:30 → time-set and 09:00 →
    date-only in BOTH August (UTC+3) and January (UTC+2)**, idempotent on a
    hand-replay (`UPDATE` matched 0 rows).
  - Brand audit over the changed UI (roleForms, LeadEventPanel,
    ProspectEventPanel, portal groupForms, GroupHistory, internal/pages,
    partners/pages, b-systems crm page): **PASS** — no hex/`font-family`/`rgb()`
    in any added line, no new CSS custom property (so the all-three-scopes law
    is not triggered), inputs use the shared `field-input`/`field-label`
    classes, no physical left/right utilities added (RTL, A-12), no `data-brand`
    touched, zero emoji in 521 added lines.
- In progress: nothing — tree clean, two commits, pushed after the gate below.
- Next steps: founder to confirm the backfill reading below.
- Blockers: none.
- Needs founder confirmation: (1) NEW — THE BACKFILL'S ONE FALSE NEGATIVE.
  Old follow-ups get their times back by the rule "any stored instant that is
  not 09:00 on the Cairo clock was really chosen" — true for every row written
  while the form demanded a time. The cost: a follow-up where someone
  DELIBERATELY typed 09:00 before ADR-061 now shows as a date only, because
  09:00 is also the slot the system fills in when nobody chooses. It errs
  toward showing less rather than inventing a time; confirm that is the
  trade he wants (the alternative needs history scans and still guesses).
  Carried from Entry 057: (2) a follow-up DUE TODAY whose lead moved stage on
  an EARLIER day lists under today's Done as "Moved to {stage}". (3) the
  checkbox on MONEY rows hides for TODAY only. (4) a meeting DELAYED to
  another day leaves today's To-Do with NO Done row. Carried from Entry 056:
  (5) overdue items invisible on the To-Do + the pressed Today chip hiding
  overdue follow-ups. Carried from Entry 055: (6) the B-Systems DEPARTMENT
  beside the B-Systems COMPANY filter. (7) re-typing the two campaign
  expenses to "Media Buying / Campaigns". (8) iOS saves inside ByteForce
  carry the B-Systems mark. (9) old-app exports one-way once the new
  accounting ids are in use.

## Entry 059 — 2026-08-25 — Meeting Setting reads like a diary; "didn't answer" learns to count
- Done:
  - **Founder request 1 — "the column of meeting setting should be in time order
    always in order of these meetings taking place and also add the today filter
    on top."** ADR-064, commit 1.
    - `orderMeetingColumn(cards, meetingStage)` — a new pure module,
      `src/lib/board-order.ts` — sorts ONLY the Meeting Setting cards, soonest
      meeting first, and writes them back into the slots they already occupied,
      so every other column keeps its `updatedAt desc` untouched. Called
      server-side by the three components that build the card lists (the
      B-Systems CRM page, `internal/pages.tsx`, `partners/pages.tsx`), so a
      phone receives the board already ordered.
    - The sort key is the instant the card SHOWS (`meetingAt`, the same latest
      `Meeting.datetime` each board's `keyDatum` prints). No datetime ⇒ sorts
      LAST, never hidden; several such cards keep their incoming order; an
      unparseable instant degrades to "last" instead of NaN-poisoning the sort.
    - The ADR-061 Today chip is REUSED on that column on all three boards —
      `useTodayFilter` was generalised from `(leads, enabled)` reading
      `followUpDueAt` to `(items, at)` with an instant accessor (`null` = no
      chip). Same component, same count, same `aria-pressed`, same post-mount
      Cairo-day sampling, same "a filtered column still accepts drops".
    - The prospect board gets its first chip. ADR-061 skipped it only because
      ADR-059 left it no follow-up column; it has a meeting column.
    - One new string pair: `noTodayMeetings` ("No meetings today" / "لا توجد
      اجتماعات اليوم") — the filtered empty state must not name follow-ups in a
      column that holds none.
  - **Founder request 2 — "make the didn't answer button a counter so we can
    know how many times we tried."** ADR-064, commit 2.
    - `Lead.noAnswerCount Int @default(0)` + migration
      `20260825204500_lead_no_answer_count` (`ADD COLUMN IF NOT EXISTS`, backfill
      guarded so a boot replay matches nothing). Existing flagged lead ⇒ 1,
      unflagged ⇒ 0.
    - `noAnswer` is KEPT and maintained as `noAnswerCount > 0`: the
      backup/restore path recreates rows verbatim, so dropping the column would
      break restoring any older backup file — and every existing reader, filter,
      query and test keys on the flag. The invariant is asserted on every
      transition in the new integration suite.
    - Pressing "Didn't answer" now always counts (no longer idempotent — that is
      the feature); the Answered press resets to 0; a stage move still
      auto-clears both (ADR-039 addendum); undo restores the PREVIOUS count
      exactly, including for a stage move, with a fallback for entries recorded
      before this ADR.
    - `importBackup` gained the migration's twin (`backfillNoAnswerCount`) — a
      pre-tally backup would otherwise restore flagged leads at 0 and the marker
      would silently disappear. Un-gated, unlike ADR-063's twin, because
      "flagged with a zero tally" is not a state any write path can produce.
    - The card offers BOTH buttons now — it used to be one button that flipped,
      which made a second attempt unrecordable.
    - One `NoAnswerBadge` for all five places the marker shows. One attempt reads
      "No answer" as always (English byte-identical); from two up it reads
      "No answer · 3", the Today chip's own shape. `title`/`aria-label` carry the
      sentence: "Tried once" / "Tried 3 times", "محاولة واحدة" / "عدد المحاولات: 3".
  - **Migration proved on a throwaway database** (fresh cluster, `migrate
    deploy`, column dropped to recreate today's production shape, rows planted):
    BEFORE 2 flagged + 1 unflagged, no count column → AFTER both flagged rows at
    count 1 and the unflagged at 0 → a row hand-set to 4 survived a REPLAY of the
    same SQL unchanged. Invariant `noAnswer === count > 0` held throughout.
  - **Tests** (Run 073): board-order unit 9/9; the no-answer tally integration
    suite 12/12; the five neighbouring integration suites re-run 74/74; e2e
    `meeting-order` (5, new) + `follow-up-today` (3) + `prospect-pipeline` (8) +
    `no-answer` (3, two new) + `byteforce-board` (2) + `undo` (1) all green,
    `.last-run.json` `"status": "passed"` both rounds. `npx tsc --noEmit` clean
    per commit. Arabic/RTL passes on both features.
  - **Brand audit over the changed UI** (both boards, both card bodies, the
    partners board, the two lead details, the call sheet, the new badge): PASS —
    zero hex / `rgb()` / `hsl()` / `font-family` in any added line, and **no new
    CSS custom property**, so the all-three-scopes law is not triggered: the chip
    rides `.today-chip` and the badge rides `.badge--noanswer`, both already
    token-driven and unchanged. (The ship-gate round below re-tuned the VALUE of
    the existing `--bcard-h-max`, which is a component-local property on
    `.col-cards`, not a brand token — it exists in no brand scope, so the law is
    still not triggered.) No physical left/right utilities added (RTL, A-12); no
    `data-brand` touched; no emoji.
  - **Ship-gate review round — five distinct findings, all five FIXED, none
    refuted** (TESTING Run 074; folded into ADR-064 and IMPLEMENTATION notes
    13-15 and into the two commits themselves, not a new ADR and not a third
    commit). Full gate on the final tree: `tsc --noEmit` clean, `vitest run`
    447/447, the FULL Playwright suite 95 passed / 2 skipped (the opt-in audit
    spec) with `.last-run.json` `"status": "passed"`, and the migration re-proved
    8/8 on a throwaway database.
    (1) MEDIUM, the real one: the tally was a read-modify-write with the
    read OUTSIDE the transaction, so two racing presses recorded one attempt and
    the loser's undo entry carried a stale count behind a fingerprint that
    matched — now an atomic `{ increment: 1 }` with the undo prior taken from
    inside the transaction, plus two CONCURRENT integration cases against the
    real Postgres. (2) ADR-064 justified the sort key with an `arranged:false` +
    datetime row no write path can produce — wording corrected, and persisting
    that slot deliberately NOT done (it would print a time nobody agreed to).
    (3) the badge's `aria-label` sat on a bare `<span>`, where ARIA forbids a
    name — `role="img"` added. (4) a default drop into Meeting Setting vanished
    behind its own new Today chip — the filter now releases when a card lands in
    the column, on all three boards. (5) the card-height constant was measured
    against a two-button meta row that no longer exists — re-measured in
    Chromium (195.4px unflagged, 235.5px flagged: the badge wraps the chips row
    AND the third button wraps the meta row), `--bcard-h-max` 204 → 220px, and
    the A6 e2e fixture now flags its lead so the floor is measured against a real
    worst-case card.
  - **Migration RE-PROVED** on a throwaway cluster, more faithfully than Run 073:
    every migration deployed from EMPTY, the ADR-064 one PARKED so the two legacy
    rows exist before it runs, then deployed for real — flagged ⇒ 1, unflagged
    ⇒ 0 — then `migrate deploy` a second time (no pending migrations, tallies
    unchanged) and the SQL body replayed against a lead hand-set to 5, which
    stayed 5. Column shape `integer NOT NULL DEFAULT 0`. 8/8 checks passed.
- In progress: nothing — tree clean, both commits pushed.
- Next steps: founder confirmations (1)-(2) below; nothing else outstanding.
- Blockers: none.
- Needs founder confirmation: (1) NEW — A SINGLE ATTEMPT SHOWS NO NUMBER. The
  badge reads plain "No answer" for the first try and only grows a number from
  the second ("No answer · 2"), because "· 1" reads as clutter and the badge
  being there already says it happened once; hovering always says it in words
  ("Tried once"). Confirm that is the reading he wants, or we print "· 1" too.
  (2) NEW — MOVING A CARD STILL WIPES THE COUNT. ADR-039 clears the marker on any
  stage move; the tally goes with it, so "we tried 4 times before they finally
  answered" is not kept once the card moves on. The activity log still holds
  every attempt. Confirm, or we keep the number as history on the lead.
  Carried from Entry 058: (3) the follow-up backfill's one false negative (a
  deliberate pre-ADR-061 09:00 now shows as date-only). Carried from Entry 057:
  (4) a follow-up DUE TODAY whose lead moved stage on an EARLIER day lists under
  today's Done as "Moved to {stage}". (5) the checkbox on MONEY rows hides for
  TODAY only. (6) a meeting DELAYED to another day leaves today's To-Do with NO
  Done row. Carried from Entry 056: (7) overdue items invisible on the To-Do +
  the pressed Today chip hiding overdue follow-ups — which now applies to the
  MEETING chip too, by design (same rule, same column head). Carried from Entry
  055: (8) the B-Systems DEPARTMENT beside the B-Systems COMPANY filter. (9)
  re-typing the two campaign expenses to "Media Buying / Campaigns". (10) iOS
  saves inside ByteForce carry the B-Systems mark. (11) old-app exports one-way
  once the new accounting ids are in use.

## Entry 060 — 2026-08-25 — The bell marks what is unread; the installed app receives real web push
- Done:
  - **Founder request 1 — "make a distict mark or a color for the un opened
    notifications."** ADR-065 §1, commit 1.
    - `NotificationsBell` signalled read-ness with a single Tailwind
      `opacity-60` on READ rows — an ABSENCE, which reads only against a
      brighter neighbour and not at all when every row is new. An unread row now
      carries four positive cues: a tinted well (`--color-primary-tint`), a 3px
      bar down its logical inline start (`--color-accent`), a dot in that same
      accent, and a title at weight 700.
    - The dot carries the WORD "Unread" (`role="img"` + `aria-label` + `title`,
      the ADR-064 `NoAnswerBadge` precedent), so the meaning never rides on
      colour alone.
    - **NO NEW TOKEN** — deliberately. `--color-accent` is the same accent the
      bell's count badge already wears, so the count and the marked rows read as
      one statement in both brands; the hover deepens the tint with
      `color-mix()` over two existing tokens rather than adding a third. ADR-057's
      three-scope law cannot be broken by a token that was never introduced.
    - `border-inline-start: 3px solid transparent` sits on EVERY row, so marking
      one costs no width and the text never shifts, and Arabic gets the bar on
      the right with no second rule.
    - `<p>` inside `<button>` became `<span>` while we were there (invalid HTML;
      `.bell-item-title` is `500 14px/20px`, byte-identical to what
      `text-sm font-medium` rendered).
    - `e2e/notifications.spec.ts` proves it in BOTH brands and in Arabic: two
      unread rows marked, one opened and its mark gone while its neighbour keeps
      its own, the computed bar 3px on the right under RTL, the count untouched.
  - **Founder request 2 — "I want it to shoot me actual notifications."**
    ADR-065 §2-§5, commit 2.
    - `PushSubscription` (userId, endpoint UNIQUE, p256dh, auth, userAgent,
      createdAt, lastSeenAt; cascade on user delete) + migration
      `20260825230000_push_subscription`, hand-written with `IF NOT EXISTS`
      guards and a `pg_constraint` lookup for the FK so a boot replay is safe.
    - `public/sw.js` — a push-only service worker at the origin ROOT (scope `/`
      for free, no `Service-Worker-Allowed` header). Handles `push`,
      `notificationclick` (focus an open window, then navigate) and
      `pushsubscriptionchange`. **No `fetch` handler and no caching at all** — a
      caching worker is how a deploy gets stranded behind a stale bundle.
    - `/api/push/public-key` (session-gated, `force-dynamic`, `no-store`),
      `/api/push/subscribe`, `/api/push/unsubscribe`. The user id always comes
      from the session, never the body.
    - `src/lib/services/push/` — `config` (the flag + the keys), `payload`
      (pure: the deep link and the privacy rule), `subscriptions` (the store and
      its wall), `send` (`web-push`, dynamically imported, behind a test seam),
      `deliver` (recipients, fan-out, pruning, the fire-and-forget scheduler).
    - **The ONE central write.** There were THREE places a `Notification` row was
      created, not one: `notifyAdmins`, `notifyUser`, and a
      `tx.notification.create` of its own inside `addLeadComment`. All three now
      funnel through a private `writeNotification()`, which is where the push is
      hooked — so all six live types push, and every future type does too.
      `notifyUser` widened to carry `mention`.
    - **The push wall is the bell's wall**, deliberately the same predicate:
      addressed rows to that account, `userId: null` broadcasts to B-Systems
      admins only, never to a deactivated or unapproved account.
    - **The privacy rule:** a push carries the notification's own title and body
      and nothing else — exactly what `listNotifications` already showed that
      recipient. A unit test pins the payload to four keys.
    - **Impersonation is refused server-side** (403 on `impersonatorId`) — an
      admin acting as someone else would otherwise have registered their own
      phone against that person's account. The public-key route returns `null`
      in that session so the offer is not even made.
    - `PushToggle` at the foot of both bells: three honest states (offer /
      on-with-a-turn-off / blocked-by-the-browser) plus the iPhone-not-installed
      truth. `Notification.requestPermission()` is the FIRST statement after the
      click, because iOS refuses a request it cannot attribute to a gesture.
    - **Feature-flagged and INERT without keys**, which is what production is on
      this deploy: no control, no service worker registered at all, no send, no
      request. `e2e/push-notifications.spec.ts` asserts
      `navigator.serviceWorker.getRegistrations()` is EMPTY after browsing both
      apps, that `/api/push/*` all 401 anonymously, that the key route answers
      `{key: null}`, and that no console error appears anywhere on that path.
    - `PushSubscription` registered in `backup.ts` MODELS and `db-reset.ts`; the
      round-trip is asserted. It needs no restore twin (new table, no legacy
      shape) — reasoning recorded in ADR-065 §6.
    - `next.config.ts` gained ONE header, scoped to `/sw.js`: no-store, because
      Cloudflare caches `.js` by extension and a stale worker at an edge outlives
      the deploy that fixed it.
  - **Migration proved on a throwaway cluster** (own port, own data dir, never
    `.pgdata/dev`): `migrate deploy` from empty (17 migrations), the table/index/
    FK inspected, a duplicate endpoint refused with SQLSTATE 23505, a user delete
    cascading its device away, `migrate deploy` again (no pending), then the
    migration file replayed by hand twice more with the rows intact.
  - **Secret sweep clean**: no generated key in any tracked file, in any commit
    of this series, or in the staged/unstaged diff; no `.env*` file touched by
    any commit; no `NEXT_PUBLIC_*VAPID*` name anywhere; no client component
    reaching the keypair; and the BUILT client bundle contains zero occurrences
    of `web-push`, `vapidDetails`, `VAPID_PUBLIC_KEY` or `VAPID_PRIVATE_KEY`.
- Decisions: ADR-065 (the unread mark; web push via a service worker and VAPID;
  the runtime-read public key and why `NEXT_PUBLIC_` was rejected; the feature
  flag; the iOS constraints; the payload privacy rule).
- Tests: Run 075 — see `docs/TESTING.md`.
- Next / open:
  - **Needs founder action (not a code task):** set `VAPID_PUBLIC_KEY` and
    `VAPID_PRIVATE_KEY` on the host and restart. Until then the feature is
    invisible by design. Names and instructions are in `README.md` → Deploy →
    "Phone notifications (web push)"; the generated pair was handed over out of
    band and is not in this repository.
  - Deferred deliberately: a "your devices" list so a person can see and revoke
    the phones they have registered (each device can already turn itself off,
    and nobody yet has more than one); a per-type mute; and any real end-to-end
    delivery test, which needs a real push service and a real phone — the
    founder's first press IS that test.

## Entry 061 — 2026-08-26 — Accounting and the Data Vault become per-admin, and the wall is the live database row
- Done:
  - **Founder request, verbatim — "I want to have the ability to block some
    admins from acsessing accounting or data vault."** ADR-066, two code commits.
  - **The model: two flags, not two roles.** `User.canAccessAccounting` and
    `User.canAccessVault`, both `Boolean @default(true)`. A capability ROLE was
    rejected deliberately: the role union is iterated in a dozen places
    (`bsRoleOf`, `landingFor`/`LANDING_PRIORITY`, `bucketFor`,
    `ownerTypeForRole`, `listAssignableOwners`, the To-Do scope,
    `staffRolesForBrand`, `EntitySwitch`'s `BS_ROLES`, the edge proxy) and a
    module role would have had to be excluded from every one of them — the same
    cross-cutting shape ADR-051 had to fight from the other side. The flags
    touch nothing that walks roles.
    The `true` default IS the backfill: every account, admin or not, came out of
    the migration exactly where it went in, and the migration contains no
    `UPDATE` that could be wrong.
  - **The flags NARROW `bsystems_admin` and can never grant.** One pure
    predicate — `canUseModule` in `src/lib/auth/roles.ts` — checks the ROLE
    first and the flag second. This is load-bearing, not tidiness: `true` is the
    column default, so every non-admin row in the table carries it, and a guard
    that read the flag first would have handed the whole company the books at
    migration time. The test that protects the ORDER asserts the 403 BODY (a
    non-admin must get the role message, never a module message), because the
    status code is 403 either way.
  - **The server is the wall, and it reads the LIVE row.** Commit 1:
    - `requireModule` / `requireAccounting` / `requireVault` replaced
      `requireBsAdmin` in **all 40** route files under `src/app/api/accounting`
      (18) and `src/app/api/vault` (22).
    - `requireModulePage` / `requireAccountingPage` / `requireVaultPage`
      replaced `requireBsAdminPage` in **all 21** page and layout files in the
      `(accounting)` and `(vault)` route groups. No server actions and no other
      auth entry point exist in either group — grepped, not assumed.
    - The flags ride in `requireUser`'s existing per-request User read (ADR-017)
      and are deliberately NOT in the JWT: a revoked admin is refused on his very
      next request, with no sign-out. Proved by a test that flips the flag
      underneath a live session — 200, then 403.
    - The hole this could have shipped with is 40 files deep, so
      `module-access.integration.test.ts` READS both directories and fails if any
      `route.ts` misses the new guard or still mentions the old one; the same
      sweep covers the pages. A route added tomorrow cannot skip the wall.
  - **The edge proxy stays coarse, on purpose.** It runs on the edge runtime with
    no database, so the only material it could gate on is the JWT — which is
    exactly what this ADR refuses to put the flags into. It still lets a blocked
    admin through and the page guard refuses him against the live row a
    millisecond later. Reasoning written at the line in `src/proxy.ts`.
  - **The refusal is honest:** `/no-access?module=…`, a brand-neutral page in the
    `(home)` group (outside the proxy matcher and both module groups, so no loop
    is reachable) that names the module, says nothing else changed, points at
    Users, and links back to the person's own dashboard. New i18n keys with real
    Arabic; NO new CSS and NO new token — it reuses the sign-in shell's existing
    neutral classes.
  - **No self-lockout.** `updateUser` refuses `canAccess* : false` when
    `actor.id === userId` — the exact twin of the "you cannot remove your own
    admin access" rule beside it. It refuses a `false` specifically, never "the
    field is present", because the edit modal posts both flags on every save of
    an admin including your own row; a test pins that no-op path still passing.
    The UI locks the two boxes on your own row and writes the reason under them —
    the courtesy, not the rule.
  - **Impersonation honours the impersonated user's flags** in both directions,
    and needed no code: `impersonate()` signs in AS the target, so `requireUser`
    reads the target's row. Two tests pin it precisely BECAUSE it is invisible in
    the diff.
  - **The UI stops offering the door.** Commit 2:
    - `EntitySwitch` takes the whole bearer instead of `roles` and calls the SAME
      `canUseModule` predicate the guards call. The prop is REQUIRED, so a call
      site that forgets it fails to compile. One component still renders the
      desktop pill, the ADR-060 phone module bar and the burger sheet, so the
      three can never disagree. Fewer than two segments still returns `null`,
      exactly as for a single-company account.
    - Users grows a **Modules** fieldset under the role boxes, shown only once
      B-Systems admin is ticked; a blocked admin's row wears a muted
      "No Accounting" / "No Data Vault" badge (existing `.badge--archived`).
    - `EntitySwitch` held the ONLY links into `/accounting` and `/vault` anywhere
      in the codebase — grepped. ADR-054 had already removed both from the nav,
      and notifications deep-link to leads only.
  - **Backup/restore needs no twin backfill**, and that is a decision, not an
    omission: `user` was already in `MODELS`; a pre-ADR-066 payload restores on
    the column default (`true`), which is exactly the access that export was
    taken under, and a modern payload states both flags on every row. Written at
    the `MODELS` entry so the next reader does not hunt for a missing twin.
  - **Migration proved on a THROWAWAY cluster** (own port 5777, own data dir,
    never `.pgdata/dev`): deploy every migration EXCEPT the new one, insert a
    pre-existing admin and a pre-existing non-admin, apply ADR-066, confirm both
    accounts hold both modules; then `migrate deploy` again AND the migration
    file replayed by hand, and the same assertion re-run — `migrate status` clean,
    18 migrations, no drift.
- Decisions: ADR-066 (flags not roles; the flag narrows and never grants; the
  live row not the token; all 40 routes and all 21 pages; why the edge proxy
  stays coarse; the `/no-access` refusal; no self-lockout including why the
  pinned admin is not exempt; impersonation; the switcher; why no restore twin).
- Tests: Run 076 — see `docs/TESTING.md`.
- Next / open:
  - Deferred deliberately: a per-module read-only mode (the founder asked to
    BLOCK, not to demote, and a read-only accounting module is a different
    feature with its own forty walls); an activity-log entry naming which module
    was taken and by whom (the generic `users_admin_edit` row already records
    that the account was edited and by whom — a per-flag trigger is worth doing
    the day he asks who took it away); and per-module access for the ByteForce
    CRM or the portal, which nobody has asked for and which the predicate would
    have to be widened to express.
  - Known consequence, recorded not hidden: the pinned bootstrap admin's module
    flags are NOT self-healed by `ensureAdminExists` or the seed, so a block
    applied to `admin@byteforce.com` survives a deploy — which is the point, but
    it means a second admin who blocks the founder is the only one who can
    unblock him.
## Entry 062 — 2026-08-29 — ONE CRM: the two company apps merge into a single shell, and the company lives in the URL
- Done: the shell / routing / nav / access half of the founder's merge request
  (ADR-067). His words: *"I need to completely merge the systems and byte force
  CRMs, and I want the switching to be inside the CRM… The entire interface
  changes and all of that. I don't need that. I don't want it. I just want the b
  systems CRM. I can have a switch button between b systems and byte force, and
  the entire boards change accordingly… make sure that this is there, and there
  is no confusion in it."*
  - **The company is one answer, in one file.** `src/lib/crm/company.ts` — pure,
    no next-auth, no Prisma — states which companies an account's roles let it
    see and which one is on screen. It NARROWS and can never grant; 44 unit
    tests walk every role combination against every shape a `?company=` value can
    arrive in, and one asserts the property outright over all 64 role subsets.
  - **Three server guards, and the directory is the assertion.**
    `requireCompanyPage` (the four shared addresses), `requireCompanySection`
    (the twenty-one company-exclusive ones), `requireBsAdminCompanyPage`. A Next
    server layout can read neither searchParams nor the pathname, so the layout
    can only ask "does this account hold ANY company" — the per-company refusal
    lives in every page, and `page-company-guards.test.ts` reads the whole route
    directory and fails naming any `page.tsx` that skips it, reaches for a
    company-blind guard, or calls the throwing `bsRoleOf` before its company is
    pinned. ADR-066's pattern, applied where the structural hole would have been.
  - **`bsRoleOrNull`**, because widening `/b-systems` to ByteForce staff made
    fifteen call sites of a THROWING helper reachable overnight — and a throw in
    the layout would have shown a ByteForce teammate a 500 instead of his own CRM.
  - **The redirect map** (`lib/crm/legacy-routes.ts`, applied in the proxy before
    the sign-in check): ten rules, query merged rather than replaced, sign-in
    still consolidated, catch-all so nothing under `/byteforce` can 404. It is
    permanent furniture, not a transition — pushes already on his phone carry the
    old addresses and nothing can rewrite them. 307 until he confirms §2 below.
  - **One shell.** The `(byteforce)` route group and `AppNav` are deleted; all
    eight ByteForce screens re-mounted under `/b-systems` — dashboard, board (with
    its drag, its didn't-answer tally, its Today chips and its filters), the rep
    DIRECTORY with the Unassigned bucket and the archive tab, lead detail, call
    sheet, Clients, To-Do. Nothing was lost; the checklist is below.
  - **The switch** renders in the shell so no screen can forget it, names the
    company in WORDS above the segments (never colour alone), and is not rendered
    at all for an account with one company — asserted negatively, on every nav
    destination and inside the burger sheet. It renders EXACTLY ONCE at every
    width: review (Run 080) found the first draft had also pushed it into the
    burger sheet, following the house rule "every control stays reachable from
    the sheet" past the condition that makes it true — that rule is for controls
    whose header twin is hidden below 820px, and this one has no header twin. On
    a phone with the burger open, an account holding both companies saw two live
    `Switch company` groups. Dropped from the sheet; both specs now assert
    COUNTS, because the old `toBeVisible()` passed just as happily with two.
  - **The nav table is checked against the guards** (`src/lib/crm/nav.test.ts`,
    27 cases, added in review). `nav.ts` had claimed this in its own header
    comment while the property was covered only by an e2e. The test now reads
    each nav href's page file, extracts the companies and roles the guard there
    admits, and fails the table if it offers a door the server would shut —
    including the ADR-051 data-entry carve-out, mutation-checked.
  - **The module bar dropped to three cells.** `BYTEFORCE` + `B-SYSTEMS` became
    one `CRM` segment, so the bar asks "which module" and the company switch asks
    "which company". ADR-060's overflow contract improves rather than survives:
    wider cells at 320/390px, one fewer segment in the desktop pill.
  - **The bug this merge could have shipped:** three plain `method="get"` filter
    forms REPLACE the whole query string on submit, so applying a filter on the
    ByteForce board would have dropped the company and bounced him back to
    B-Systems — looking like data loss, not a nav bug. All three carry a hidden
    company input, with an e2e per company.
  - **The API namespaces did not move, and that is the point.** No route handler
    learned about `company`; accepting one from a request is the single way this
    merge could have widened access.
- Decisions: ADR-067 (one shell; chrome stays B-Systems in both modes and the
  SPEC conflict that creates; `?company=` and the three alternatives rejected;
  the redirect map and why it is permanent; the switch's placement against the
  ADR-060 module bar; the nav-per-company table; narrowing-only access with the
  layout-cannot-be-the-wall consequence; what deliberately did not change).
- Tests: Run 077 — see `docs/TESTING.md`.
- **NEEDS FOUNDER CONFIRMATION** (three visible consequences of what he asked
  for, none of them hidden in a diff):
  1. **The ByteForce-branded app shell is retired.** He said he does not want the
     whole interface to change when he looks at ByteForce work, and that is what
     this delivers — but SPEC §4 still defines App A as the ByteForce-branded
     app, and CLAUDE.md rule 6 restates it. The ByteForce brand TOKENS are
     untouched and still used by the accounting module; it is one shell that
     retired, not a brand. SPEC needs an edit once he confirms.
  2. **A ByteForce-only teammate now sees B-Systems chrome** at a `/b-systems/...`
     address, with a "ByteForce staff" role line. He said "same app, locked to
     ByteForce", so this follows — but it is what Sara will actually see on
     Monday.
  3. **ByteForce work carries the B-Systems browser-tab icon**, because the
     ByteForce route group owned that favicon. Same accepted trade-off ADR-060
     part E recorded for the iOS home-screen icon.
- Also worth his eye, decided rather than discovered: the ByteForce nav keeps its
  OWN Arabic (its "CRM" is المبيعات, not the B-Systems إدارة العملاء), because
  that is the word ByteForce staff read today; and the accounting module's
  `?company=` still defaults to ByteForce while the merged CRM defaults to
  B-Systems — the two are deliberately NOT wired together, and making the module
  switch carry the company across is a separate question worth asking him.
- Next / open:
  - **The next workstream ports the screens' data layer** — see the handover in
    the session notes: brand as a required first positional on `listBsLeads`,
    `listOwnLeads`, `adminHome`, `adminWonLeads`, `salesWonLeads` and especially
    `closerWonLeads` (which filters on `ownerUserId` with NO brand predicate and
    is safe today only because ByteForce leads never carry an owner).
  - **Still to come from the same request:** the twelve-hour clock everywhere
    (display only — `formatCairo`, never `wallClockParts`), and the negotiation
    response date getting its own To-Do kind and wording.
- Blockers: none.

### ADR-067 inventory checklist — every ByteForce screen, action and guard, ticked
- [x] `/byteforce` dashboard → `/b-systems?company=byteforce` (brand-scoped
      metrics; the B-Systems agent/partner counts do NOT render there)
- [x] `/byteforce/crm` board → `/b-systems/crm?company=byteforce` — six columns,
      no Negotiation; drag, drop-opens-form, didn't-answer tally, Today chips,
      search + type filters, Clear link
- [x] `/byteforce/leads` rep DIRECTORY → `/b-systems/leads?company=byteforce`
      (rep cards + per-rep counts + the Unassigned card), not the B-Systems table
- [x] `/byteforce/leads/rep/:repId` → `/b-systems/leads/rep/:repId?company=byteforce`
      — including `unassigned` and `?view=archived`, the only door to the archive
- [x] `/byteforce/leads/lead/:leadId` → `/b-systems/leads/lead/:leadId?company=byteforce`
      (LeadEventPanel, GroupHistory, HistoryPanel, LeadChat, ArchiveButton)
- [x] `…/call` call sheet, with the tel: link and the back link that keeps the
      company
- [x] `/byteforce/clients` → `/b-systems/clients?company=byteforce` — ClientsBody
      and ClientEditForm, kept SEPARATE from Won Leads
- [x] `/byteforce/todo` → `/b-systems/todo?company=byteforce` — the plain daily
      list, no admin assign controls, no statement/milestone rows
- [x] `/byteforce/login` → `/login` (ADR-028 preserved)
- [x] The five nav items, with their own EN and Arabic labels
- [x] The notifications bell, still on `/api/byteforce/notifications`
      (`isAdmin: false`, unchanged)
- [x] The eleven `/api/byteforce/**` routes — untouched, still the brand wall
- [x] The three ByteForce page guards, now company-aware and fail-closed
- [x] Undo, the impersonation bar, the language toggle, the burger sheet

## Entry 063 — 2026-08-29 — ONE CRM, part two: the company reaches the DATA, and the ByteForce inventory is walked in a browser
- Done: the screens-and-data half of the founder's merge (ADR-067 §10-11),
  continuing Entry 062. Entry 062 gave every ByteForce screen a home in the
  merged shell; this entry makes sure each one is showing the right ROWS, and
  proves it against a running app rather than a diff.
  - **The company became an argument, not a literal.** While each company had
    its own route group, "whose rows is this screen showing" was answered by
    which FOLDER the page lived in. One shell ends that. Six queries were still
    deciding for themselves — `listBsLeads`, `listOwnLeads`, `adminHome`,
    `adminWonLeads`, `salesWonLeads`, `closerWonLeads` — and now take `brand` as
    a REQUIRED first positional with NO default, so every page passes the company
    IT resolved and the figures on a screen cannot disagree with the company in
    its address. The missing default is the point: a default lets a forgotten
    argument be silently wrong instead of a compile error. The compiler then
    listed all thirty-odd call sites.
  - **One of the six was a live bug, not a latent one.** `closerWonLeads` — the
    screen with commission money on it — filtered on `ownerUserId` ALONE, with
    no company anywhere in the query. It returned the right rows only by
    accident: a ByteForce lead has never been given an owner, because only
    `assignLeadOwner` sets one and that is B-Systems-locked. That is a fact about
    today's WRITE paths, not a rule about this READ, and the merge puts an
    assign-capable screen one switch away from ByteForce work.
  - **The To-Do speaks each company's own pipeline.** Its stage vocabulary came
    from a literal `["following_up","meeting_setting","negotiation"]` in four
    places, and from two more in the completion checkbox. B-Systems negotiates;
    ByteForce never has. Both now read the stages from `configForBrand`, so the
    list and the checkbox judge a row by the SAME rule, taken from the pipeline
    the lead actually runs on. `configForBrand` moved into the engine beside the
    two configs it picks between.
  - **The Done section stopped reading the other company's marks.** It used to
    fetch every completion mark made today across both companies and discard what
    it could not match. The rows shown were always right — they are matched by
    record id — but a mark carries the NAME of whoever ticked it, so a ByteForce
    To-Do was reading B-Systems colleagues to throw them away.
  - **The inventory is walked, not asserted.** `e2e/company-inventory.spec.ts`
    opens each ByteForce screen in the merged shell and checks it shows its own
    content: the rep directory rather than the B-Systems table, the archived tab
    that is the only door to the archive, the call sheet's dial link, Clients
    kept separate from Won Leads. It also pins the two things a merge breaks
    quietly — the boards stay two pipelines (seven columns with Negotiation, six
    without, checked across one switch) and a filter does not ride along on that
    switch pretending to be applied.
- Decisions: ADR-067 extended with §10 (the company as a required argument, the
  `closerWonLeads` bug, and why the argument opens no new screen) and §11 (the
  To-Do's stage vocabulary and the marks scoping, including why that one is
  asserted against the query rather than the output).
- Tests: Run 078 — 609 vitest + 124 Playwright, 0 failed. Every new assertion was
  mutation-checked; one had to be rewritten because it could not fail.
- Next / open, for the workstream after this one:
  - **The twelve-hour clock**, everywhere, EN and AR — display only. The centre is
    `formatCairo` in `src/lib/datetime.ts`; `wallClockParts` in the same file must
    NOT be touched (its `hour12:false` feeds every Cairo-day window and the DST
    anchor, and its `% 24` cannot correct the "12" that `hour12:true` emits at
    midnight). Two stragglers: `LeadChat`'s own formatter, and the meeting
    notification body in `services/leads.ts`, which concatenates the raw form
    time into a STORED string that is also pushed to his phone — reformat that
    from the instant, never by string-munging. `e2e/same-stage.spec.ts` asserts
    `toHaveCount(0)` on a `\d{2}:\d{2}` pattern that a one-digit 12-hour clock
    stops matching: widen it to `\d{1,2}:\d{2}` or it will pass while testing
    nothing.
  - **The negotiation response To-Do row** — its own kind and wording ("check
    their response"), EN and real Arabic. No migration: `FollowUp.context`
    already carries `after_negotiation`. Discriminate on the RECORD's context,
    not the lead's current stage, so a Done row keeps its wording after the deal
    moves on. Both files it lands in were touched here, so re-read them first.
  - Worth asking him which of his three phrasings he wants on that row: "see
    their response" / "check their response" / "check with them".
- Blockers: none.

### ADR-067 part-two checklist — every switchable screen, verified in a browser
- [x] Home — ByteForce dashboard figures under `?company=byteforce`, B-Systems
      admin home under `?company=bsystems`, each from its own scoped query
- [x] CRM board — ByteForce cards only; six columns, no Negotiation; the
      B-Systems board still seven; tally and Today chips per company
- [x] Leads — the rep DIRECTORY under ByteForce (no table on the page), the flat
      filterable table under B-Systems
- [x] Rep drill-down, the Unassigned bucket and the archived tab
- [x] Lead detail and call sheet, each carrying its company onward
- [x] Clients (ByteForce) and Won Leads (B-Systems) — separate screens, separate
      tables, each refusing the other company
- [x] To-Do — rows, deep links, checkbox, Done section and money rows, all
      per-company, with the other company's marks no longer even read
- [x] Filters do not survive a switch; the company does survive every filter form
- [x] Every B-Systems-only section refuses `company=byteforce` with a 200 and a
      redirect, never a 404 and never a stack trace

## Entry 064 — 2026-08-29 — ONE CRM, part three: a twelve-hour clock everywhere, and the response he is waiting for gets its own row
- Done — the third and last part of the same founder request (ADR-067 covered the
  shell, routing, nav and access; Entry 063 covered the screens' data). Three
  commits, each `npx tsc --noEmit` clean with its own tests:
  - **`55ffe2a` — a guard test that could not fail.** Found before starting, in
    the merge's own anti-hole sweep: four literal BACKSPACE bytes where the
    regex meant `\b`, so its filter matched no file and the "a shared page still
    narrows its roles" check skipped everything. It read green because it never
    ran — and it is the assertion that keeps the add-only data-entry account out
    of the four shared screens. Fixed and mutation-checked. Filed as BUG-015.
  - **`c578558` — the twelve-hour clock, everywhere.** *"Use the twelve hour
    timing, not the twenty four hour timing. And this is through the entire
    system."* One function in one file, because `formatCairo` is the only clock
    in the product; the locale became a REQUIRED argument, which turned "find
    every screen" into 48 compiler errors. Arabic renders natively — Arabic month
    name, latin digits, CLDR's own ص / م — because a latin date with an Arabic
    marker glued on renders BACKWARDS in an RTL page and no styling at the call
    site could have fixed it (the value is concatenated into a sentence before it
    reaches the screen). The lead chat's private formatter, which had been
    printing 24-hour in English and 12-hour in Arabic for months, is gone; a
    sweep test fails any screen that builds a clock of its own — that claim was
    an overstatement when this commit was written and is now true: review found
    the sweep was a blocklist of option names, and three real clocks walked
    through it (`toLocaleDateString` with an `hour`, `timeStyle`, and a bare
    `toLocaleString(locale)` on a Date). It is now a pattern rule PLUS a file
    INVENTORY, so an API nobody predicted fails until it is routed through
    `datetime.ts` or allowlisted with a reason (ADR-068 §7, Run 080). The meeting
    notification body — the one formatted time that is STORED and pushed to his
    phone — is reformatted from the instant, never by munging the string.
    Storage did not move: the wire layer keeps `"HH:mm"`, and a round-trip test
    now pins it at exactly the two hours (`00:00`, `12:00`) where flipping the
    wrong flag would send a write twelve hours wrong with a clean typecheck.
  - **`f1318d3` — the negotiation response row.** *"Make sure that the response
    date is made in the to do list as see their response or check their response
    or check with them in the negotiations."* Its own To-Do kind, labelled
    **"Check their response" / "التحقق من ردّهم"**. No migration — the record has
    carried `after_negotiation` since his same-stage request; only the To-Do was
    not reading it. Same record, same id, same checkbox, same mark, same
    today-only window, same walls; an older client posting the old name ticks the
    very same row. The kind is read from the RECORD's stored context, never the
    lead's current stage, so a Done row keeps its wording after the deal is
    answered and moves on the same afternoon. ByteForce's endpoint refuses the
    word outright — that pipeline has no negotiation stage, and a two-member enum
    is a permanent proof of it.
- Documentation: ADR-068 (the clock's two layers and the prohibition on the
  storage half; the required locale; the Arabic bidi decision; the ICU-drift
  guard; the stored notification body; the To-Do kind and why it is read from the
  context); SPEC §2, §4.1, §4.4, §5.8 and §6 amended — §4.1/§4.4/§6 record
  ADR-067's conflict in the SPEC itself rather than only in an ADR; IMPLEMENTATION
  gained thirteen traps met in practice; CHANGELOG written in his voice for the
  whole three-part batch; BUG-015; TESTING Run 079.
- Brand audit: **PASS.** This batch adds ZERO CSS, zero tokens and zero colours —
  it touched no file under `src/themes/` or `branding/`, and the hardcoded-value
  grep over the diff comes back empty. `brand-tokens.test.ts` still green, so
  `branding/byteforce/tokens.css` remains fully populated in all three scopes even
  though the CRM no longer stamps `data-brand="byteforce"` — the accounting
  module still needs it. RTL: no physical left/right CSS added; the Arabic clock
  is bidi-correct BY CONSTRUCTION (a natively Arabic string), which is precisely
  why the marker is ص / م rather than a latin PM.
- Tests: Run 079 — **652 vitest + 126 Playwright, 0 failed**, both full suites on
  the final tree, Playwright from a temporary config on port 3178 (verified free,
  deleted after, never committed). Baseline taken first: 609 vitest on the
  unchanged tree. Seven pinned 24-hour assertions were UPDATED, none deleted —
  including one negative assertion that would otherwise have kept passing while
  testing nothing, because a twelve-hour hour is one digit.
  Then **Run 080**, the review gate over the whole fourteen-commit batch: five
  findings adjudicated, all five reproduced against the code, none refuted, four
  distinct fixes — the clock sweep hardened from a blocklist into a pattern rule
  plus a file inventory (three real clocks had been walking through it), the nav
  unit test that `nav.ts` claimed actually written, BUG-015's record corrected to
  name the two regexes that really broke, and the duplicated company switch
  removed. **682 vitest + 126 Playwright, 0 failed**, both full suites re-run on
  the final tree, plus an explicit MERGE ACCEPTANCE PASS (every role combination
  → reachable companies; every retired `/byteforce` address → where it lands;
  the board, To-Do, Leads, Won Leads/Clients and lead detail each confirmed to
  switch). All step-1 fixes were folded into the commits that introduced the
  defects; no follow-up commits were appended.
- In progress: nothing. The founder's request is complete across ADR-067 and
  ADR-068.
- Next steps:
  - Show him the three parts together and collect the confirmations below.
  - The `/byteforce/…` redirects are 307 (temporary) on purpose. Promote them to
    308 only AFTER he confirms the shell retirement — a permanent redirect is
    cached by browsers forever and forecloses a cheap rollback.
  - BUG-014 (`prospect-stages-migration` row-order flake) is still open and still
    unrelated; it did not reappear in any run of this batch.
- Blockers: none.
- Needs founder confirmation (carried forward from Entry 062, plus three new):
  1. **The ByteForce-branded CRM shell is retired.** ByteForce work now wears
     B-Systems chrome at a `/b-systems/…` address. SPEC §4.4's definition of
     "branded" is amended to say so. (Entry 062, unresolved.)
  2. **A ByteForce-only teammate sees the B-Systems shell**, with no company
     switch. He gains nothing and loses no screen — but the interface he opens is
     not the one he opened last week. (Entry 062, unresolved.)
  3. **ByteForce work carries the B-Systems browser-tab icon**, because there is
     one app now. (Entry 062, unresolved.)
  4. **NEW — in Arabic, dates now read in Arabic.** `20 أغسطس 2026، 6:30 م`
     rather than `20 Aug 2026, 18:30`. This was forced by the clock, not chosen
     for its own sake: an Arabic AM/PM marker on an English date renders
     backwards in an RTL page, and leaving the date English while the clock went
     Arabic would have put two date styles on one screen. Digits stay latin, like
     every other number in the system.
  5. **NEW — the wording on the negotiation row.** He offered three: *"see their
     response"*, *"check their response"*, *"check with them"*. **"Check their
     response"** was chosen as the one that is an instruction and still fits on a
     chip. One line to change if he prefers another.
  6. **NEW — the accounting module still defaults to ByteForce** while the merged
     CRM defaults to B-Systems, and the two `?company=` switches are deliberately
     NOT wired together. Carrying the company across the module switch looks like
     an improvement and would silently change what `/accounting` opens on. Worth
     asking; not done.

## Entry 065 — 2026-08-29 — the ACCESS audit the merge never got, run after the fact against live code
- Why: three adversarial reviewers were commissioned for the ADR-067/068 batch.
  Two ran and Entry 064 / Run 080 adjudicated them. The THIRD — the ACCESS lens,
  asking whether anybody gained reach they did not have — died on a server error
  partway through and never reported, and the batch had already been pushed to
  production. That is the single highest-risk property of the whole change, so
  it has now been reviewed properly, against `c98d856..4239dfa` as it actually
  runs.
- **Verdict: nobody gained access.** Every one of the 24 merged pages was diffed
  against its pre-merge guard (`git show c98d856:<path>`); every role set is
  byte-for-byte the one it had. The five ByteForce pages that used to lean on the
  deleted `(byteforce)` layout each carry their own
  `requireCompanySection("byteforce", …, ["byteforce_staff"])`. The claim that no
  API route learned about `company` was verified, not believed: the batch touches
  exactly two API files, both `todo/done`, and neither reads one — the two
  namespaces are still the brand wall. `bsystems_data_entry` is still shut out of
  every pipeline screen. No input can produce a company an account does not hold.
- Done: four real defects found and fixed, none of them an access hole, each with
  a regression test that was mutation-checked (broken, watched go red, restored):
  - **BUG-017** — the merge's own anti-hole guard sweep, twice more (BUG-015's
    family): one assertion could never pass on a Windows checkout (it compared
    against a literal LF while the worktree is CRLF), so the shipped suite was
    RED at HEAD; and a page could satisfy the sweep by NAMING a guard in a
    comment. Now line-ending agnostic, comment-stripping, call-shape matching,
    collecting every offender, and covering `route.ts` as well as `page.tsx`.
  - **BUG-016** — `setTodoDone` never read `brand` on the UNCHECK path, so the
    company wall both To-Do routes attribute to that service existed for only
    half the endpoint.
  - **BUG-018** — `public/sw.js` decided whether to navigate an open window by
    PATHNAME alone. The merge moved the company into the query string, so a
    tapped ByteForce notification could focus a window sitting on B-Systems and
    leave him there. The file was untouched by the batch, which is why nothing
    caught it.
  - **BUG-019** — a repeated `?company=` was junk to the server (fall back to the
    default) and the FIRST value to the client chrome, so the page could render
    one company's rows under the other's label; `withCompany` was the in-repo
    helper that manufactured that shape. Both halves now use one predicate.
- Tests: `npx tsc --noEmit` clean; FULL `npx vitest run` **45 files / 691 tests,
  691 passed / 0 failed**; FULL `npx playwright test` **126 passed / 0 failed /
  2 skipped** of 128, with `test-results/.last-run.json` read directly
  (`{"status":"passed","failedTests":[]}`). Playwright ran from a temporary
  config copy on port **3137**, verified free first and deleted afterwards; the
  checked-in config is untouched. Run 081 in TESTING has the full adjudication.
- Correction carried into the record: Run 080's "682 passed / 0 failed" for this
  commit is not reproducible from a fresh checkout on this machine — the guard
  sweep was red. See BUG-017.
- Blockers: none.
- Needs founder confirmation: nothing new. The six items carried in Entry 064
  stand unchanged; this run changed no product behaviour he would notice except
  that a tapped notification now lands on the company it named.
- Standing recommendation, not done: add `.gitattributes` (`* text=auto eol=lf`)
  so no byte-level assertion can ever flip on a checkout again. It rewrites the
  whole working tree, so it wants a quiet moment rather than the middle of a
  live-fix week.

## Entry 066 — 2026-08-29 — the WhatsApp chip turns green, and the green belongs to the record
- Why: one founder request, transcribed verbatim in ADR-069 — *"when I click on
  the WhatsApp button, it should turn to be green … it signals not just for my
  user, for any user that we have contacted this lead through WhatsApp."* It
  reads like a colour change and is not: the "not just for my user" clause makes
  it shared persisted state, and the word "green" collides with the standing
  no-green ruling (ADR-031-Resolution R4).
- Done, in two commits:
  1. **The shared mark.** Three columns on `Lead` and three on `PartnerProspect`
     (`whatsappSentAt` / `whatsappSentById` / `whatsappSentByLabel`), a real
     Prisma migration, one service, three guarded endpoints, and 13 integration
     cases. The write is CONDITIONAL (`whatsappSentAt: null` in the WHERE), so
     the FIRST message is the one that is kept however many people press; every
     press still writes its own `whatsapp_sent` ActivityLog row, which is where
     "who messaged them most recently" is answered from instead of a second pair
     of columns arguing with the first.
  2. **The green everywhere, plus the docs.** One `WhatsappChip` component on
     every surface that shows the control — both companies' board cards, the lead
     detail, the call sheet, the partner/agent board and detail, the partner
     directory and the Agents list — a new fenced token pair, and four e2e cases.
- The wall: each endpoint carries exactly the guard that already governs READING
  that record (`requireLeadAccess` / `requireBrandStaff("byteforce")` /
  `requireBsAdmin`). Nobody can mark what they cannot see, and the actor is the
  session's — the request carries no body at all, so there is nothing to claim.
  `requireProspectCreator` was deliberately NOT used: data entry can create a
  card but has no screen that shows one, so it would have gained reach.
- The link is never blocked: `preventDefault` is never called, the mark goes out
  through `navigator.sendBeacon` (with `fetch(…, {keepalive:true})` as the
  fallback), nothing is awaited, no `router.refresh()` fires, and every failure is
  swallowed. The chip's optimistic green is STICKY so a stale re-render cannot
  un-green it under his hand.
- Brand: green outside accounting needed its own recorded exception, so it has
  one — `--color-contact-made` / `--color-contact-made-tint`, declared in all
  three scopes, identical in both brands, spent by exactly one class (`.wa-sent`).
  Same VALUES as the accounting pair on purpose (the product keeps exactly one
  green) but its own NAME, because `--color-acct-*` is fenced by name and that
  fence is doing work. Two new brand tests, both mutation-checked. Contrast
  4.73:1, and an e2e reads the PAINTED colour off the live chip in both companies
  — the only check that catches a token declared outside its `[data-brand]` block.
- Migration: proved on a THROWAWAY cluster (never `.pgdata/dev`) — virgin apply,
  `migrate deploy` twice, the file replayed by hand twice with the catalogue then
  showing exactly one FK and one index per table, and `prisma migrate diff`
  reporting **No difference detected** against the schema.
- Tests: `npx tsc --noEmit` clean on both commits. FULL `npx vitest run` **46
  files / 706 tests, 706 passed / 0 failed**. Playwright: the new
  `whatsapp-sent.spec.ts` (4 passed) plus the six specs that touch the chip
  (`call-sheet`, `partners-agents`, `byteforce-board`, `board-touch`,
  `data-entry`, `prospect-pipeline` — 19 passed), each verdict read from
  `test-results/.last-run.json` (`{"status":"passed","failedTests":[]}`) and not
  inferred from an exit code. Run 082 in TESTING. The FULL Playwright suite is
  the phase gate's job and has not been re-run here.
- **Review gate, same day (Run 083).** Six reviewer findings adjudicated against
  the code, five fixed and one refuted, then the whole tree re-gated:
  - **The mark bumped `updatedAt` (medium, fixed).** Prisma applies `@updatedAt`
    client-side, so the conditional `updateMany` stamped it on a record whose
    pipeline state the press never touched — which broke undo's integrity
    fingerprint (flag "didn't answer", press WhatsApp, and the Undo pill 409s for
    ever) and re-sorted the card to the top of a board that orders by
    `updatedAt desc`. Both halves are gone: the write is now a raw conditional
    `UPDATE`, the `normaliseProspectStages` precedent. Deliberately WITHOUT
    `invalidateUndo` — with `updatedAt` untouched the pending inverse still
    applies, so retiring it would have cost him a working Undo for opening
    WhatsApp. Two integration cases pin it (they failed before the fix).
  - **The marked call-sheet button lost its verb and its number** from its
    accessible name (fixed): that surface now composes `restLabel — sentLabel`
    instead of swapping, and prints the sentence in visible words under the
    button, because `title` never appears on the touch device that screen exists
    for.
  - **The optimistic green was per-element** (fixed): the prospect detail prints
    the chip more than once for one record, so pressing one left its siblings
    plain. The pressed set moved into a module store keyed by `markUrl`, with a
    new e2e case asserting the sibling greens with no reload.
  - **`fireMark`'s comment overclaimed** (fixed, comment only): the boolean means
    DISPATCHED, not delivered — the paint is optimistic, which is what ADR-069 §4
    decided and now what the code says.
  - **`.call-cta--wa`'s CSS comment still said "no green here"** 45 lines above
    the rule that makes it green (fixed).
  - **Refuted:** nothing — the sixth finding was the duplicate half of the call
    sheet one and is answered by the same fix.
- **Final gate on the shipped tree.** `npx tsc --noEmit` clean. FULL
  `npx vitest run` **46 files / 708 tests, 708 passed / 0 failed**. FULL
  Playwright suite **131 passed / 0 failed / 2 skipped**, the verdict read from
  `test-results/.last-run.json` (`{"status":"passed","failedTests":[]}`) and not
  inferred from an exit code — on a temporary config copy on port 3141, so no
  other workstream's server was touched.
  Migration RE-PROVED on a fresh throwaway cluster (virgin `migrate deploy`,
  deployed twice, the file replayed by hand twice, `migrate diff` → *No
  difference detected*). Brand audit over the changed UI: **PASS** — no hex or
  `font-family` entered any component, the ADR-069 green stayed exactly one
  fenced pair (`--color-contact-made` / `-tint`) in all three scopes spent by
  `.wa-sent` alone, and the one new visible element reuses `.call-line`/`.u-muted`.
- **One unrelated flake fixed on the way, in its own commit.** The first full
  Playwright pass failed on `follow-up-time.spec.ts`: its `logFollowUp` helper
  clicked "Save record" and returned, so the caller's next `page.goto` could abort
  a save still in flight and the To-Do then showed the PREVIOUS follow-up. A race
  in the helper, not in the app — nobody navigates in the milliseconds between the
  click and the response. The helper now waits for the POST and for the panel to
  close (which only happens on a 2xx). No product code changed, and the re-run was
  green.
- Blockers: none.
- Needs founder confirmation (two NEW, on top of the six carried from Entry 064):
  1. **There is no unmark.** Nothing removes the green — not a stage move, not
     archiving, not a button. Erasing the signal quietly would defeat the point
     of asking for it, so removing it was left unbuilt rather than guessed at. If
     he wants one (mis-click, wrong number) it needs its own audit answer: who
     un-said it, and when.
  2. **A self-signed-up agent has no record to carry the mark.** The Agents list
     reads the agent's PIPELINE CARD, which exists for every agent minted from
     the board (PP-4a) and not at all for one who came through the public signup
     form (`signupRep` creates a User + PortalRep and nothing else). Those chips
     stay plain links. Covering them means putting the mark on a third record
     kind — worth doing, not worth guessing.

## Entry 067 — 2026-08-29 — the Vault gets a LINKS section: a saved URL is a Form with two more fields
- Founder request (Arabic, in substance): *"The Vault is split into sections —
  Sheets, Forms, Archive and others. I want a new section for saving the
  important, repeated links we keep needing to find again: a portfolio, a
  content calendar, a video used over and over, a Google Drive folder or Sheet,
  a document, an image, a website, a reference, or any other URL. Call it Links,
  or Resources if that reads clearer. Adding one shows five fields — Link Name,
  URL, Company, Category (with suggestions AND the ability to type a new one)
  and Type. After adding it appears as a row: Link Name — Company — Category —
  Type — Open Link, and I can Edit, Delete and Open. So the Vault is not only a
  place for Sheets, Forms and Archive, but a central place for the resources we
  use constantly, instead of hunting for them every time."*
- Done, in two commits:
  1. **`4f85015` — the model and the server.** `VaultLink` built in
     `VaultForm`'s image (company, name, url, notes, archived/archivedAt,
     timestamps, the same two indexes) plus his two new fields: `category` FREE
     TEXT and `type` closed at his eight. A real migration
     (`20260829150000_vault_links`), the Zod schemas (`zHttpUrl` reused —
     http/https only, server-side), the service with the duplicate-URL handshake
     and the category folding, three routes behind `requireVault()`, registration
     in both backups + `resetDb` + the activity-log entity types + the undo and
     archive delegate maps, and 22 integration cases.
  2. **The section and the docs** — this entry's own commit, which is why it
     names no hash. `/vault/links` in its
     neighbours' image (VaultHead, filter card, table, Edit + Archive), the
     add/edit modal with a native `<datalist>` of the eight suggestions plus
     everything he has typed, the row reading Name — Company — Category — Type —
     Open link with the HOST under the name, search + three filters, Links in the
     module nav beside Forms, in the Archive tab, in the overview tiles and in
     the vault-wide search. 9 e2e cases, EN + real Arabic + RTL, tokens only.
- **The judgement calls, all four recorded in ADR-070:**
  - **Named LINKS**, not Resources — every row is a URL, so the literal name can
    never drift; *Resources* would blur the line with Documents/Sheets, which
    hold files. Renaming is three Msg pairs.
  - **His "Delete" became the Vault's ARCHIVE** — ADR-053's law, and Archive is
    one of the sections he listed himself. Said plainly in the CHANGELOG, the
    commit and below.
  - **Category is his words and is never translated** — the eight SUGGESTIONS
    carry Arabic, a STORED category renders verbatim in both languages. The only
    liberty is near-duplicate folding (case/whitespace adopt the spelling already
    on file), done in JS because Prisma's `mode: "insensitive"` is ILIKE and a
    `%` he typed would be a wildcard.
  - **The URL is untrusted** — http/https only, enforced at the ROUTE (a posted
    `javascript:` is 400 with nothing written), every link `target="_blank"
    rel="noopener noreferrer"`, and the host printed under every name so he can
    see where it goes before he presses it.
- **Review round, folded back into the same two commits (TESTING Run 085).**
  Eight reviewer findings, **six distinct** (two pairs were duplicates), each
  checked against the code and the database before it was believed. All six were
  real; **none was refuted**, and all six are fixed:
  1. **A category's spelling was a life sentence** (medium). The fold scan ran
     unchanged on the update path, where the spelling "already on file" is the
     edited row's OWN — so re-spelling `investor deck q4` to `Investor Deck Q4`
     answered 200 and changed nothing, and with archived rows in the scan and no
     hard deletes there was no state in which a typo could be fixed. The row is
     now excluded from its own scan, and a deliberate re-spelling renames the
     whole fold group, archived rows included.
  2. **Our own eight split into two categories per concept** (medium). The fold
     compared raw strings, so picking the Arabic `بورتفوليو` with `Portfolio`
     already on file opened a second category holding half his links — our
     vocabulary manufacturing the near-duplicate the fold exists to end, one
     click away on the page that carries the language toggle. The suggestion
     PAIR is now the identity, in the service and in the datalist.
  3. **The URL rule was true of the three doors, not of every write path** (low).
     A vault backup import `createMany`s rows verbatim without re-running the
     schema. The anchor now renders only for a real `http:`/`https:` address;
     anything else reads *not openable*. The import gap is module-wide and is
     recorded as a trap rather than quietly widened here.
  4. **`mode: "insensitive"` is ILIKE on the read filter too** (low) — and the
     earlier note had **wrongly** waved this through as "one row too many".
     Measured against a live cluster: `?category=%` returned **every link in the
     vault**. The filter value is now escaped to a literal.
  5. **The category select read "All" while a category filter was applied** (low)
     — options came from live rows, the value from the query. The applied value
     is now an option of its own.
  6. **The Open anchor failed WCAG 2.5.3** (low): the visible *"Open link"* was
     not in its accessible name, so voice input could not activate it. The name
     now begins with the visible words.
- Gate, on the FINAL tree (TESTING Run 085): `npx tsc --noEmit` **clean**; **FULL**
  `npx vitest run` → **47 files / 735 tests, 735 passed / 0 failed** (links
  integration now **27 cases**, five added); **FULL** Playwright on a config COPY
  on port **3147** (3100 verified free but never used — it may belong to another
  workstream — and the copy deleted) → **142 tests: 140 passed, 2 skipped
  (`audit.spec.ts`, opt-in), 0 failed**, verdict read from the summary line AND
  `test-results/.last-run.json` (`{"status":"passed","failedTests":[]}`);
  brand-audit **PASS** (no hex/rgb/font-family, no new token, scope intact, no
  physical left/right). Migration **re-proved from scratch** on a throwaway
  cluster: virgin deploy of 20 migrations, deployed twice, replayed by hand
  twice, catalogue showing exactly one `VaultLink` with 11 columns and its three
  indexes plus the primary key, an Arabic name and category round-tripped on a
  UTF8 cluster, and `migrate diff` → *No difference detected*.
  (Run 084's earlier per-commit numbers stand as they were recorded.)
- In progress: nothing mid-flight; the tree is committed and clean.
- Next steps: if he confirms the two items below, the Delete question is a
  one-line service change and the rename is three dictionary pairs. The
  module-wide backup-import gap (no re-validation of URL columns on restore,
  which touches VaultForm and VaultSheet as well as VaultLink) is written up in
  IMPLEMENTATION and wants a decision about the backup format, not a patch here.
- Blockers: none.
- **Needs founder confirmation (two NEW, on top of the eight carried from Entries
  064–066):**
  1. **His "Delete" is the Vault's ARCHIVE.** He wrote Delete; nothing in this
     module has ever been hard-deleted (ADR-053), and Archive is one of the
     sections he listed in the same sentence. An archived link leaves every list
     and count and returns whole from the Archive tab. **If he meant destroyed
     for good, that is a separate decision** with its own audit question (who
     destroyed it, and can anyone tell it existed) — deliberately not guessed at
     in either direction.
  2. **The section is called Links, not Resources.** He offered both. Links is
     literal because every row is a URL; Resources is the wider word and would
     invite files, which Documents and Sheets already hold. One word to change if
     he prefers the other.

## Entry 068 — 2026-08-31 — the CALENDAR: the CRM's meetings and each person's own time on one grid, and everybody else's hours read only as BUSY
- Session opened by pulling `main` — the working copy was **20 commits behind**
  (the ADR-067 merge, the twelve-hour clock, the WhatsApp mark, the Vault's
  Links). Two pulled migrations were unapplied and the Prisma client was stale,
  which is why `tsc` opened the session with a page of `whatsappSentAt` errors
  that had nothing to do with this work. `prisma generate` + `migrate deploy`
  cleared them.
- He then asked whether a calendar he had started in an earlier session survived
  it. **It did not** — no branch, no stash, no untracked file, no commit in
  either repo's full history, nothing in the two published artifacts, and the
  only local transcript is this session's. Searched and reported before
  proposing to rebuild, rather than quietly starting over.
- Founder request, verbatim: *"The calendar is a page, a new page, which takes
  all the meetings that is from the meeting settings in the CRM and put it in a
  calendar, with the ability for every single user to add their own schedule on
  the calendar. So let's say whenever X is sitting a meeting and Y has to be
  with in this meeting, the X will look at the calendar and see if Y has any
  other meetings other than the CRM. It's a personal stuff. It's another offline
  meeting or something."* And on the look: *"Sample calendar UI, using also the
  brand and everything, but nothing crazy… good looking, creatively sound, but
  not that crazy. And of course it has to be functional with the buttons and
  everything."*
- **Four decisions were put to him before a line was written**, because the ask
  contains a collision the product has never had to answer: SPEC §3's hard rule
  (an agent may never read another's leads) against *"X will look and see if Y
  has any other meetings"*. He took the recommended option on all four. They are
  ADR-071 §§1–4.
- Done, in one working tree:
  - **The wall, in one file.** `services/calendar.ts` gives every entry a
    **detail level** — `full` where the viewer's EXISTING scope already reaches
    (the To-Do's `leadWhere`, not a second wall) and `busy` otherwise: a time and
    a name, with title, href, note, leadId, mode and outcome all null. Busy
    entries are BUILT that way, never stripped, so the fields a leak would need
    do not exist on the object.
  - **Two tables** (`20260831120000_calendar`): `CalendarEvent` — a person's own
    time, deliberately with **no company column** — and `MeetingAttendee`, the
    "Also blocks" join that lets a meeting occupy somebody other than the lead's
    owner. The CRM half of the grid stays a **projection** over the Meeting rows
    that already exist (ADR-041's philosophy), so nothing can drift from the
    board.
  - **The page** at `/b-systems/calendar`, one address for both companies with
    `?company=` and `?y=&m=` on the URL — a month is bookmarkable and
    forwardable, and only the selected day and the person filter are client
    state. `requireCompanyPage` + an explicit `company === "byteforce"` branch,
    then the four B-Systems pipeline roles with ADR-051's data-entry account
    still carved out.
  - **The grid**, in tokens only: month cells with chips, a day panel with the
    links and actions, prev/Today/next, a person filter that matches on WHOSE
    time it is, a legend that states the busy rule on the page, and the add/edit
    modal. Sunday-first (Egypt works Sun–Thu; Fri/Sat tinted as the weekend),
    logical properties throughout, EN + real Arabic.
  - **"Also blocks"** on the B-Systems Meeting Setting form — checkboxes, not a
    `<select multiple>`, and `attendeeUserIds` optional in `meetingSchema` so
    every existing caller, test and stored payload stays byte-identical. The ids
    are narrowed to the company's active roster **inside the same transaction**
    that writes the meeting.
  - **Three endpoints** under their own `/api/calendar/**` namespace — a personal
    entry has no company, so a company-namespaced route would have forced an
    answer to a question the record does not ask. The owner comes from the
    session; there is no `userId` on the wire.
  - **One refactor, on purpose:** `startOfCairoDay` moved from `services/todo.ts`
    to `lib/datetime.ts`, because the month window needs the identical
    midnight-DST clamp and two copies of a DST correction is two chances to fix
    only one of them. Same body, same behaviour.
- Gate, on the FINAL tree: `npx tsc --noEmit` **clean** (source; the `.next`
  errors that remained were stale artifacts naming the retired `(byteforce)`
  route group and cleared on a rebuild). **FULL** `npx vitest run` → **49 files
  / 767 tests, 767 passed / 0 failed**, including 12 new grid cases and 18 new
  calendar-scope cases. **FULL** `npx playwright test` → **148 passed, 0 failed,
  2 skipped** (`audit.spec.ts`, opt-in), verdict read from the summary AND
  `test-results/.last-run.json` (`{"status":"passed","failedTests":[]}`), with 8
  new calendar cases and the calendar added to both QA sweeps (clean console and
  zero horizontal overflow at 1440/1024/768/601/560/390, both companies).
  `next build` **succeeds**, with all four new routes registered. Migration
  applied to dev and verified column-by-column against the live catalogue; the
  integration suite deploys it from zero into a virgin cluster on every run.

  **The e2e suite could not run at all at first and did not say so** — two runs
  reported `1 passed … 14 did not run` with exit code 0 because Playwright's
  Chromium binary was not installed on this machine (`npx playwright install
  chromium` fixed it). The tell was that the only passing test was the one that
  never opens a browser. Written up as IMPLEMENTATION trap 9.
- **One real failure, found and fixed by the suite, not by reading:**
  `nav.test.ts` reads each nav href's page file and demands a literal
  `company === "byteforce"` branch. The first draft branched on `"bsystems"`
  instead — functionally identical, but the test's reasoning is sound and the
  page now handles ByteForce explicitly.
- **Five more bugs caught before any of them shipped** — four by re-reading the
  code, one by the browser:
  1. **The edit form would have silently un-shared an entry.** It had no way to
     read the stored `shared` value, so fixing a typo re-posted the default. The
     service now returns it for an entry the viewer OWNS and `null` for
     everybody else's — a round trip that also refuses to tell anyone how a
     colleague set their own toggle.
  2. **Paging months would have stranded the day panel** — `useState` is not
     re-initialised by a server navigation, so September's grid would have sat
     above a panel reading "Nothing on this day" over an August date.
  3. **The title named the wrong month.** `grid.from` is the grid's first CELL,
     and August 2026's grid starts on 26 July — so the page printed "July 2026"
     over an August calendar.
  4. **The busy contract leaked through the DOM.** Every rendered string obeyed
     "a time and a name", and then `data-kind="meeting"` and a Meeting/Personal
     chip said whether a colleague's blocked hour was work or private. Busy
     entries are now kind-agnostic in the markup, asserted in the e2e.
  5. **The end time did not follow the start** — the only one the browser
     found, by doing what a person does. Pushing a 09:00–10:00 entry to 11:30
     left the end at 10:00; the server refused it correctly, and the person was
     left reading an error for a mistake the form had made. The end now carries
     the duration already chosen.
- In progress: nothing mid-flight; the tree is committed and clean.
- Next steps: the four confirmations below. Each is a small change if he wants
  it — the cross-company busy view is a predicate, the partner-funnel meetings
  are one line of the projection, and the ByteForce meeting form needs the same
  three-line wiring the B-Systems one got.
- Blockers: none.
- **Needs founder confirmation (four NEW, on top of the ten carried from Entries
  064–067):**
  1. **Availability does not cross the company switch.** An account holding both
     companies reads free under one label while busy under the other. A busy
     block carries no company information at all, so showing them across both
     would leak only "this person is occupied at this hour" — but that is still
     new information crossing a wall this codebase treats as a permission, so it
     was not taken without him.
  2. **Partner and agent pipeline meetings are absent**, inheriting ADR-061's
     To-Do exclusion. They are real commitments for availability purposes even
     though they are not To-Do rows.
  3. **"Also blocks" is on the B-Systems meeting forms only.** The ByteForce
     internal form and the portal/agent form submit no attendees — valid, since
     the field is optional, but a ByteForce meeting can therefore only ever
     occupy its lead's owner.
  4. **"Added through the portal" was read as the merged CRM shell**, not App C.
     Agents and partners get the calendar where they already work; a second
     surface under `/portal` is a separate route, guard and e2e set.

## Entry 069 — 2026-08-31 — POSTPONE / NOT ANSWERING: a holding column a lead comes back OUT of, and a popup that always asks why
- Founder request, verbatim: *"We need to add a column in the CRM called
  postpone slash not answering for all the leads that are filling out or falling
  out of the CRM, not answering, not attending the meeting, we are no showing.
  All of that will be there. When we move the lead there, the pop up will be as
  he not answering at all, or is he no show in the meeting? Or is he not
  interested right now at all? these will be the three options and will be the
  the option as other will be written with the user, but these will be the three
  main options. And, of course, edit in the CRM across the entire system."*
- **Three decisions were put to him first**, because SPEC §10's transition
  tables are normative and each answer changes what gets built rather than how
  it looks. He took the recommended option on all three: an ORDINARY ACTIVE
  stage (reversible, not a second Lost) · KEEP BOTH the didn't-answer counter
  and the new column · BOTH internal CRMs, leaving the partners funnel and the
  portal alone. They are ADR-072 §§1–3.
- Done, in one working tree:
  - **The stage.** `postponed` added to `INTERNAL_STAGES` and `BSYSTEMS_STAGES`,
    immediately before the terminal pair — structural, not aesthetic: every
    active stage precedes `won`/`lost`, and the array IS the board's column
    order. **Reversibility cost one thing: leaving it out of `terminalStages`**,
    because the core already offers every active action from any non-terminal
    stage. `postponeStage` is a config SLOT, absent where the stage does not
    exist, exactly as `negotiationStage` and `didntAnswerStage` are.
  - **The popup**, in one shared component used by BOTH boards
    (`components/shared/PostponeFields`): his three named reasons and Other, as
    radios rather than a select — four options is under the threshold where a
    dropdown earns its collapse, and this is the one form whose whole purpose is
    choosing between them. **Other makes you write something; the three named
    reasons do not** (a no-show is fully described by its name, and forcing a
    sentence is how `asd` gets typed). The rule is one Zod `.refine`, so it holds
    for the form, the API and anything else that ever posts the group.
  - **`PostponeInfo`** (`20260831160000_postpone_stage`) — built in `LostInfo`'s
    image, one column wider. A TABLE, so it ACCUMULATES (§5.2): a lead parked,
    revived and parked again keeps both rows. Deliberately NOT merged into
    `LostInfo` — one row says "not now", the other says "never", and a shared
    table would reduce that to reading the lead's current stage.
  - **No move without a reason:** `requiredGroupForTarget` returns
    `{ group: "postpone" }` for the stage, so a bare transition is refused by the
    engine before anything is written. He described the popup before he described
    the column.
  - **A no-show reaches it from the meeting outcome:** `cancelledDestinations`
    grew from `[following_up, lost]` to `[following_up, postponed, lost]` on both
    internal configs. An ATTENDED meeting still cannot land there.
  - Registered everywhere a field group has to be: the backup model list, the
    UNDO delete map, `resetDb`, `getLeadDetail`, and the lead-history renderer on
    all three detail surfaces.
- **The conflict this uncovered, and the carve-out it needed.** ADR-039's
  addendum says ANY stage move clears the didn't-answer marker and ADR-064's
  tally — *"any stage move signals the client was reached"*. That is right for
  every destination the product had and **precisely backwards for this one**,
  whose first named reason IS "not answering at all": clearing there would erase
  *"we tried him five times"* at the exact moment that number becomes the reason
  for the move, destroying what ADR-064 exists to record. `applyLeadEvent` now
  carves out exactly that one destination and nothing else. Nothing in the code
  could have flagged it — the rule reads as a general truth and its comment
  argues for it well. It surfaced only because an integration case was written to
  assert HIS stated intent ("keep both") rather than to assert what the code did.
- **What came free, and what did not.** The boards and both dashboards iterate
  the stage arrays, so **the column and its per-stage counts appeared with no UI
  change at all** — the pipeline engine paying out. The COLOUR did not: `stageKey`'s
  default branch is `"lost"`, so a stage with no case renders in the Lost ramp —
  no error, no warning — painting a paused lead in the colour of a dead one, the
  exact confusion the column exists to end. Three switches had to be extended and
  they fail differently; `brand-tokens.test.ts` caught all three, and a named
  anti-aliasing test now guards `postponed` the way ADR-059's already guards
  `waiting`. There is also a THIRD brand scope — `src/themes/neutral.css` —
  which the token test enforces and which two files' worth of tokens would have
  missed.
- Gate, on the FINAL tree: `npx tsc --noEmit` **clean**. **FULL** `npx vitest
  run` → **50 files / 784 tests, 784 passed / 0 failed**, including 7 new engine
  cases, 10 new integration cases and 1 new brand-token guard. **FULL**
  `npx playwright test` → **154 passed, 0 failed, 2 skipped** (`audit.spec.ts`,
  opt-in), verdict read from the summary AND `test-results/.last-run.json`
  (`{"status":"passed","failedTests":[]}`), with 6 new cases in
  `e2e/postpone.spec.ts`. `next build` succeeds. Migration applied to dev and
  read back column-by-column from the live catalogue (6 columns, 2 indexes); the
  integration suite deploys it from zero into a virgin cluster on every run.
- **Three test-fixture failures worth naming, none of them the feature:** the
  e2e helper omitted `companyName`, which the B-Systems create route makes
  MANDATORY (a 400 that reads as "the feature is broken"); a `data-stage-key`
  assertion was written as a descendant when both attributes sit on the same
  column element; and Playwright's `webServer` build outran its 300s timeout on a
  cold `.next`, fixed by warming the build once first. All four traps are in
  IMPLEMENTATION.
- In progress: nothing mid-flight.
- Next steps: the three confirmations below.
- Blockers: none.
- **Needs founder confirmation (three NEW, on top of the fourteen carried from
  Entries 064–068):**
  1. **A no-show reaches the column through the CANCELLED meeting outcome** —
     the product records a no-show as a cancelled meeting, so that destination
     list grew by one. Attended still cannot land there.
  2. **The column sits BEFORE Won and Lost**, not after them. Reasoned from the
     "every active stage precedes the terminals" property, but it is the one
     choice here that is purely about where his eye lands — one array entry to
     move if he wants it at the end.
  3. **A postponed lead still projects nothing onto the To-Do** (free — the
     projection requires the matching stage) **but its arranged meetings still
     appear on the calendar**, because a meeting keeps its slot until it is given
     an outcome. If parking a lead should also clear its diary, that is a separate
     rule.

## Entry 070 — 2026-09-01 — MINDOO: a THIRD company, and what a third value breaks that a second one never did
- Founder request, verbatim: *"we need to add a third CRM called Mindoo with the
  exact same switch mechanic and the exact same info and details."*
- **Four decisions were put to him first**, because "the same as the other two"
  is not a specification — the two are not the same as each other. He chose: a
  copy of **B-SYSTEMS** (its pipeline, not ByteForce's) · **one staff role**,
  `mindoo_staff` · **CRM only**, no Accounting and no Data Vault · **no brand of
  its own**. They are ADR-073.
- **What the architecture already got right.** `company` appears in 114 files
  and the honest expectation was a grind. It was not: only **seven** places
  branched on the company as a binary, because ADR-067 had made the rest
  table-driven. `CompanySwitch` already renders `companies.map(...)`, so the
  third segment needed **no change at all**; the boards and both dashboards
  iterate the stage arrays, so Mindoo's columns and per-stage counts appeared
  free.
- **What it did not.** `a === "x" ? p : q` is total with two values and a
  TRAPDOOR with three — it compiles, warns about nothing, and hands the new
  member the else branch. All four such branches would have given Mindoo
  B-Systems' answer (`configForBrand`, `staffRolesForBrand`, the calendar
  roster, lead-chat mentions). All four are `Record<Brand, …>` tables now, so
  the compiler demands an answer for every company that exists.
- **The silent hole a faithful copy would have shipped.** The B-Systems config
  is ROLE-AWARE: Won is reserved for two named B-Systems roles because agents
  and partners must never close a deal (SPEC §3). Point Mindoo at that config —
  the obvious implementation — and you get the right eight columns, the right
  forms, and **no way to win anything**: `mindoo_staff` is in neither list, so
  the action is simply absent. No error, no empty state, just a missing option
  in the middle of a pipeline that looks complete. `mindooCrmConfig` exists for
  that one reason. A copied permission is only faithful if the thing it protected
  against came along too, and Mindoo has no external agents.
- **A cross-company hole that ADDING a company opened.** `checkMilestone` looked
  a milestone up by **id alone** — safe while one company had milestones, since
  the route's `requireBsAdmin` was the whole test. Mindoo wins the same way, so
  an id stopped being proof of anything: a B-Systems admin could have reached a
  Mindoo milestone, and Mindoo's staff a B-Systems one. Both functions take a
  required `brand` now and answer **404**, not 403, so neither company can
  enumerate the other's ids. Adding a tenant does not only require new walls — it
  can invalidate the reasoning behind old ones.
- Also done: `requireCompanySection` accepts one company OR several (Won Leads
  belongs to B-Systems AND Mindoo; ByteForce is still refused, its win writing a
  Client rather than a Won Deal) · `crmEngineRole(company, user)`, because
  handing a role-aware config "the account's role" stopped being well-defined
  once an account can hold roles in several companies · `crmRolesFor(company)`,
  one helper the nav contract test **calls** instead of parsing branches out of
  source · `BsBoard` and `BsEventPanel` take the company as a REQUIRED prop
  instead of importing `bsystemsCrmConfig` · a `/api/mindoo/**` namespace (the
  brand from the ROUTE, never a parameter) · six nav items · seed accounts and
  five demo leads including one in Negotiation.
- **What Mindoo deliberately does not get**, and it is flagged rather than
  guessed: the partner/agent subsystem (Partners & Agents, Registrations,
  Statements, Payments, Profile). Every one exists FOR external agents, and he
  chose one internal staff role — offered, they would be doors onto screens that
  can never hold anything.
- Gate, on the FINAL tree: `npx tsc --noEmit` **clean**. **FULL** `npx vitest
  run` → **50 files / 792 tests, 792 passed / 0 failed**, including the company
  property sweep widened from **64 subsets to 128** (a proof that ran over the
  old roles only would have gone on passing while saying nothing about the new
  company). **FULL** `npx playwright test` → **160 passed, 0 failed, 2 skipped**
  (`audit.spec.ts`, opt-in), verdict read from the summary AND
  `test-results/.last-run.json` (`{"status":"passed","failedTests":[]}`), with 6
  new cases in `e2e/mindoo.spec.ts`. No migration: `Lead.brand` has always been plain
  TEXT held by a union and Zod (ADR-002), so a third company needs no schema
  change at all.
- **Two contract tests were extended rather than weakened.** `nav.test.ts` now
  resolves the shared pages' role set by CALLING `crmRolesFor` — strictly
  stronger than the hand-written ByteForce special case it replaces — and its
  `rolesFrom` ACCUMULATES instead of returning on the first constant, which a
  union argument (`[...BS_PIPELINE_ROLES, ...MINDOO_ROLES]`) had turned into an
  active lie. `company.test.ts` gained the all-three account, the Mindoo-only
  account, and the wider sweep.
- **One self-inflicted detour worth naming:** a JS regex written through a
  non-raw Python string turned `\b` into a literal BACKSPACE on disk, so a
  branch silently never fired and a correct guard reported an empty role list.
  Invisible in an editor; found by dumping the line with `repr`. A `grep -P
  "\x08"` sweep of the tree found nothing else. IMPLEMENTATION trap 1.
- In progress: nothing mid-flight.
- Next steps: the three confirmations below.
- Blockers: none.
- **Needs founder confirmation (three NEW, on top of the seventeen carried from
  Entries 064–069):**
  1. **The partner/agent subsystem is excluded from Mindoo.** If it really is to
     have external agents, that is a second role set and its own ADR.
  2. **Mindoo keeps no books and no vault records.** Accounting and the Data
     Vault still show two companies; adding a third there needs Mindoo brand
     colours, because both modules re-skin to the selected company.
  3. **Users are administered from B-Systems.** Accounts are platform-wide, so
     there is no Mindoo Users page — a Mindoo teammate is created by the
     B-Systems admin.

---

## Entry 071 — 2026-09-02 — MINDOO becomes its own SYSTEM: its own address, its own brand, and a wall that runs both ways

- Phase: post-V2 founder work (ADR-074).
- Done:
  - **Mindoo left the merged shell and became an application.** ADR-073 had it
    as a third segment of the company switch — `?company=mindoo` on B-Systems'
    own addresses, under B-Systems' chrome. The founder asked for the opposite:
    "remove the switcher from bsystems system seperate them entirly nothing
    inside bsystems goes to mindoo and vice versa." So there is now a `(mindoo)`
    route group at **/mindoo** with nine pages, its own `<html
    data-brand="mindoo">`, its own nav, its own bell, and no switch on it.
  - **`admin@mindoo.com` / `password123` is the way in**, exactly as he wrote
    it. Seeded before the demo-data gate, because it is a door and not a
    fixture. The sign-in page is untouched and never says the word Mindoo — one
    consolidated door (ADR-028); which app you land in is `landingFor`'s answer
    on the other side of it.
  - **The screens are still ONE implementation each.** "Separate them entirely"
    is about addresses, brands, sessions and data, not about source code:
    duplicating the Leads table, the board, the lead detail, the call sheet and
    Won Leads would have made every future fix land twice. The five B-Systems
    bodies moved to `src/components/bsystems/pages/`, the calendar body to
    `src/components/shared/CalendarPageBody.tsx`, and each renders at two
    addresses under a `CrmSurface` (`lib/crm/surface.ts`).
  - **`CrmCompany` decoupled from `Brand`.** They had been pinned identical
    since ADR-067; the shell's two companies and the engine's three brands are
    now a SUBSET relationship. The payoff is mechanical: a Mindoo branch inside
    the merged shell's own functions no longer typechecks, so `crmNavFor`,
    `crmRolesFor`, `crmEngineRole` and `companiesFor` lost their Mindoo cases to
    the compiler rather than to a review.
  - **THE BUG ADR-073 SHIPPED, found and fixed.** Every write on the shared
    screens posted to a hardcoded `/api/b-systems` — the drop, "Mark ready to
    close", the didn't-answer counter, add/edit/delete lead, the milestone
    checkbox, the won-deal upload. Under `?company=mindoo` the board rendered
    perfectly and every action on it was refused by the brand wall on arrival:
    **Mindoo was read-only in practice**. Invisible because the failure is on
    the far side of a fetch, and because the ADR-073 e2e proved the SHAPE of the
    board without ever pressing anything. `apiBase` is now a required prop on
    eight components, and the new e2e asserts the request URL and its status.
  - **Accounting and the Data Vault opened to Mindoo, scoped to Mindoo alone.**
    `lib/module-companies.ts` answers "which companies may this account see in a
    module"; `lib/accounting/tenancy.ts` and `lib/services/vault/tenancy.ts`
    enforce it on every company that arrives from the wire, on every list, and —
    in the vault — on every record fetched by id. A B-Systems admin's tabs,
    books and vault rows are byte-for-byte what they were.
  - **`branding/mindoo/tokens.css`** — the fourth scope, 96 semantic tokens,
    none missing and none extra (ADR-019's contract, enforced by
    `brand-tokens.test.ts`). Palette verbatim from the guideline's page 15;
    Montserrat self-hosted, Monotalic named first in `--font-display` and
    falling through until the files arrive.
  - **Three walls that were sound and quietly stopped being sufficient**:
    `addWonDocument` looked a deal up by id alone; every `/api/vault/<kind>/[id]`
    route acted on a record found by id alone; and "Export ALL companies" meant
    the platform's companies rather than the caller's. All three were correct
    with one tenant and proof of nothing with three.
  - **Two API routes Mindoo never had**: `/api/mindoo/leads/[id]/ready` and
    `/api/mindoo/won-leads/[id]/documents`. ADR-073 gave it the screens that
    render those controls and not the endpoints behind them.
- Verified: `docs/TESTING.md` Run 089 — full `vitest` green (**54 files, 908
  tests**), `tsc --noEmit` clean, `next build` clean with all nine Mindoo routes
  registered, `e2e/mindoo.spec.ts` rewritten to **seventeen** cases covering both
  directions of the wall, the writes and both modules, and the FULL Playwright
  suite run.
- **AND THEN AN ADVERSARIAL REVIEW OF THE WHOLE DIFF, which found eighteen real
  defects the green suites had not.** Every one reproduced in the source when I
  checked it. The worst of them: Mindoo's To-Do and Calendar linked into
  /b-systems, so **clicking your own row logged you out**; the vault's Recent
  Activity feed had no company clause at all, so each tenant read the others'
  vault log; re-spelling a link category ran a cross-company `updateMany`;
  "Ready to close" on a Mindoo lead pushed that lead's NAME to every B-Systems
  admin's phone; and `/api/mindoo/leads/[id]` had no DELETE behind a Delete
  button that two Mindoo screens render. All eighteen are fixed, and nine new
  test cases pin the ones that were ABSENCES — the class a suite grown beside
  the code does not catch. The full breakdown is in TESTING Run 089.
- Also caught by the first full e2e run and fixed: I had made **Clear filters**
  carry `?company=` on an address that had never had one (2 of 168 cases).
- In progress: nothing mid-flight.
- Next steps: the three confirmations below.
- Blockers: none.
- **Needs founder confirmation (three NEW; the three from Entry 070 are now
  ANSWERED — Mindoo does get Accounting and the Vault, scoped to itself):**
  1. **The Monotalic font files.** The display stack names Monotalic first and
     falls through to Montserrat until a .woff2 lands in `branding/mindoo/`.
     Send the files and every heading changes with no code edit.
  2. **Mindoo's logo.** The guideline's mark is vector with no exportable asset
     in the PDF, so the header wears the typographic "MINDOO" fallback — the
     documented state, not a gap. A PNG or SVG drops into `BRAND_ASSETS.mindoo`
     with no code change.
  3. **Mindoo's Accounting SHOWS Media Buying.** B-Systems hides that section by
     your decision 5, because B-Systems does not buy media; nothing has been said
     about Mindoo, so it gets the module's default and the section is there. Say
     the word and `mediaHidden` gains one company.


---

## Entry 072 — 2026-09-03 — Mindoo administers its own people, and its leads become visible (labelled) on the B-Systems board

- Phase: post-V2 founder work (ADR-075).
- Done:
  - **Users are separated.** Founder: "mindoo user should appear in mindoo
    system not in bsystems systems separate their users." ADR-073 had decided
    the opposite and flagged it; this reverses it. Mindoo has its own Users page
    at /mindoo/users with its own API namespace, and B-Systems' list no longer
    contains a single Mindoo account.
  - **Four walls, all in the service** (`user-tenancy.ts`), so the API, the form
    and any future caller inherit them: the LIST is scoped; a role neither
    administrator may grant is refused; edit/deactivate/delete 404 on somebody
    else's account; and so does IMPERSONATION — the sharpest of the four, since
    it hands the caller a session as the target and an unscoped mint would let a
    B-Systems admin walk into Mindoo wearing its staff's face.
  - **The rule is one line**: an account holding `mindoo_staff` is Mindoo's,
    every other account is B-Systems'. Not "only Mindoo roles" — that would give
    a dual-role account two owners, either of whom could deactivate the other's
    staff.
  - **Mindoo's leads now show on the B-Systems board**, labelled "Mindoo", the
    whole card in Mindoo's purple, clickable to a READ-ONLY view. Founder's own
    instruction, and confirmed in the same round: admin only, board only,
    read-only. A foreign card has no grip and none of the inline actions — not
    disabled, absent — because every one of them posts to /api/b-systems where a
    Mindoo lead is refused, and a button that always fails is the exact bug
    ADR-073 shipped.
  - **THE CRASH THE FOUNDER FOUND.** He reported "I can't add any users in
    bsystems right now" and I reasoned it away: the role and its label went in
    together, so how could they disagree? They did — the label landed in
    `regRoleBadges` instead of `assignableRoleLabels`, a few lines above the
    object it needed. `tFor` has no fallback, so `t(undefined)` is a TypeError
    that takes the whole Users page down. He was right; my reasoning was the
    wrong kind of confident.
  - **And the class is closed**: `admin-labels.test.ts` walks both
    administrators' grantable roles and every value of `ROLES` against all three
    label maps, failing with the role and the map named. These maps are
    `Record<string, Msg>` keyed by a string the compiler cannot check, so
    nothing else was ever going to catch it.
- Verified: `docs/TESTING.md` Run 090 — 56 vitest files / **957 tests**, `tsc`
  clean, `next build` clean with the new routes registered, and
  `e2e/mindoo.spec.ts` at **21 cases**, four of them new: Mindoo administers its
  own people, B-Systems' list holds none of them, the foreign card is labelled
  and inert and opens read-only, and a non-admin sees no foreign card at all.
- In progress: nothing mid-flight.
- Next steps: the two confirmations below.
- Blockers: none.
- **Needs founder confirmation (two NEW):**
  1. **Mindoo's Users page has no impersonation.** B-Systems has it because it
     has agents and partners whose accounts an admin may need to stand in;
     Mindoo has one staff role and therefore nobody to impersonate. Say the word
     if that changes.
  2. **The window is one-way.** Mindoo does not see B-Systems' leads on its own
     board — you asked for the B-Systems direction only, and the reverse would
     put your B-Systems clients in front of Mindoo's staff.

---

## Entry 073 — 2026-09-03 — Mindoo's modules trimmed to his list; the purple cards move to ByteForce

- Phase: post-V2 founder work (ADR-076).
- Done:
  - **Mindoo's Accounting is his seven sections** — Dashboard, Income, Expenses,
    Clients, Loans, Treasury, Import/Export. Payroll Roster, Media Buying,
    Monthly P&L, Departments and Targets are gone from the nav AND refused on a
    typed URL, because hiding a tab that still answers is a menu change rather
    than a decision about what the company has.
  - **Mindoo's Vault is Links, Sheets and Documents** — Forms, Tasks and
    Employees gone the same way. Archive is KEPT and flagged: nothing in the
    vault is hard-deleted, so without that tab "remove" becomes permanent for
    Mindoo, which is a destructive change to the three sections he did ask for.
  - **The purple cards moved from the B-Systems board to ByteForce's**, and the
    old place is empty — with its own e2e case, because a move is only finished
    when the thing is gone from where it was.
  - **The stage problem, asked rather than guessed.** Mindoo's pipeline has a
    Negotiation stage the ByteForce board has no column for. Not rendering those
    cards would hide the deals furthest along; he chose Sending Proposals, so
    they sit there and carry their REAL stage on the card — a column that
    silently relabels a deal is worse than one that admits it.
  - `src/lib/module-sections.ts` names Mindoo and falls through to "everything"
    for everyone else, so the table can only ever subtract and B-Systems and
    ByteForce come out unchanged — which is its own e2e case too.
- Verified: `docs/TESTING.md` Run 091 — 56 vitest files / 957 tests, `tsc`
  clean, `next build` clean, `e2e/mindoo.spec.ts` **26 passed** (21 → 26).
- Blockers: none.
- **Needs founder confirmation (two NEW):**
  1. **The vault keeps its Archive tab** — without it, removing a link is
     permanent for Mindoo. One line to drop if you want the strict three.
  2. **Only you see the purple cards on the ByteForce board.** ByteForce has one
     staff role, so "appears in byteforce crm" could have meant every ByteForce
     teammate; I kept the admin-only narrowing you chose when this lived on the
     B-Systems board.


---

## Entry 074 — 2026-09-06 — Mindoo quotes in riyals; the admin can attach ByteForce's half of a Mindoo deal

- Phase: post-V2 founder work (ADR-077).
- Done:
  - **Mindoo's money is SAR everywhere** — its CRM, its Won Leads, its Home, its
    accounting. B-Systems and ByteForce stay EGP. A **deviation from SPEC §2**,
    recorded as ADR-077, and a deviation in the LABEL only: amounts are integer
    minor units and the riyal is hundredths like the pound, so **no migration
    and no stored figure moves**.
  - **No conversion rate exists anywhere, deliberately.** The two books are
    never summed — every accounting figure is already scoped to one company — so
    a rate would be a decision left lying around rather than one taken.
  - **`formatEGP` was scoped, not deleted.** It is still correct for statements,
    payments, commissions and the partner subsystem. The danger is that it is
    right NEXT DOOR: a shared body still calling it prints "EGP 40,000" on a
    Mindoo proposal — correct number, wrong currency, and nothing about it looks
    broken. `money-currency.test.ts` sweeps every file a Mindoo account can
    reach and fails if one calls it. That sweep is the real deliverable.
  - **The ByteForce sub-service**: two nullable columns on `Proposal` (he chose
    "exactly one"), carrying **two currencies on one row** — Mindoo's riyal
    quote and ByteForce's pound share, never converted, never summed.
  - Three walls: Mindoo proposals only (404 otherwise), `bsystems_admin` only,
    and the pound column named for its currency because this is the one field
    where typing into the wrong one is a plausible human mistake.
  - **The exception to "nothing writes" is kept an exception** — it edits
    nothing of Mindoo's, posts to one endpoint that admits one role, and renders
    only where the reader is already known to be the admin.
  - **Where the money counts follows who can see it.** His ByteForce pipeline
    figure includes what Mindoo owes ByteForce; ByteForce's staff keep the
    dashboard they had. A number he cannot trace is worse than one that is not
    there.
- Verified: `docs/TESTING.md` Run 092 — 58 vitest files / **975 tests**, `tsc`
  clean, `next build` clean, `e2e/mindoo.spec.ts` **29 passed** (26 → 29).
- Blockers: none.
- **Needs founder confirmation (one NEW):** the accounting import/export file
  carries no currency — it is the original SPA's JSON. Importing an old EGP
  export into Mindoo's books would relabel those numbers as riyals without
  converting them. Nothing is at risk today (Mindoo's books are empty), but if
  figures are ever to move between companies the importer needs a currency check.


---

## Entry 075 — 2026-09-06 — Proposals are editable in place; the sub-price is settable from Mindoo too

- Phase: post-V2 founder work (ADR-078).
- Done:
  - **An Edit button on the proposal inside the lead**, admin only. A proposal
    was write-once, so correcting a mistyped figure meant adding a SECOND
    proposal — a re-quote rather than a correction, moving the lead's latest
    value and everything derived from it to fix a typo.
  - Admin-only because this number drives the pipeline figure, the Won gate's
    prefill and, through the Won deal, **an agent's commission**. `isAdmin` is
    the company's own administrator: B-Systems' admin, Mindoo's staff, and
    nobody on ByteForce — flagged.
  - Service and amount only. `sent`/`sentAt` record something that HAPPENED and
    the board's action sets them; editing a fact about the past is a different
    feature.
  - **The sub-price is now settable from Mindoo's own lead detail too.** He
    reported he could not find it: ADR-077 put it only on the ByteForce card,
    reading "the proposal that is appearing in the ByteForce CRM" as the place —
    but his sentence opened "when we are sending proposals through the Mindoo
    platform", which is where he looked. Asked, he chose both.
  - The edit control reaches `GroupHistory` as a **render prop**, not a boolean:
    that panel draws on five screens and two of them must never grow an editor —
    the partner prospect history and the read-only foreign lead page. A boolean
    could be passed `true`; a missing prop cannot.
- Verified: `docs/TESTING.md` Run 093 — 58 vitest files / 975 tests, `tsc`
  clean, `next build` clean with all five new routes, `e2e/mindoo.spec.ts`
  **32 passed** (29 → 32).
- Blockers: none.
- **Needs founder confirmation (two NEW):**
  1. **ByteForce proposals cannot be edited** — ByteForce has no admin role, so
     `isAdmin` is false for its staff by construction. One line to open it.
  2. **On the Mindoo side, every Mindoo teammate can see and set the ByteForce
     line** — Mindoo has one role and no admin/non-admin split. Today that is
     only your own account; adding a Mindoo teammate would expose it, which cuts
     against "everyone else will just get the number and the service of Mindoo".

## Entry 076 — 2026-09-26 — An Add lead button on the ByteForce board; MINDOO REMOVED, code and data

- Done: two founder requests, three commits.

  **1. "there is no add leads button"** (said on `/b-systems/crm?company=byteforce`).
  He was right and it was never there: `CrmBoardBody` rendered a `page-head` with
  no `page-actions` at all, while `BsCrmBoardBody` has carried `BsAddLeadForm` in
  that exact slot since V2. The only ByteForce door was inside a rep's page.
  - It is in the same slot now, with the same idiom — **plus an "Assign to rep
    (optional)" picker**, which the B-Systems form does not have. Three things
    were verified before choosing that: the ByteForce create-lead API genuinely
    accepts a lead with no rep (`createLeadSchema.salesRepId` is `.optional()`,
    A-6); the board's own query never filters on a rep, so such a lead appears
    immediately in New with the card's own "Unassigned" subtitle; and the Leads
    page has an Unassigned bucket (`countUnassigned`). So the minimum change would
    have worked. The picker is there because **ByteForce files its leads BY REP and
    nothing in the product reassigns one afterwards** — creation is the only moment
    offered — and because that bucket is labelled "Unassigned (Partner leads)",
    which is a false heading for a lead he typed himself. The field is not a new
    idiom: `PartnerAddLead` has had it, with the same English, since §7.4.
  - ADR-079.

  **2. "remove mindoo completely / … I will do a separate system completly for it"**
  — and, when the destructive half was put to him explicitly (that it erases real
  client names and real riyal deals, irreversibly, the moment it deploys): **"no
  also delete all mindoo data don't mind the screenshot."**
  - **The code** (commit 2 of 3, 151 files): the `/mindoo` route group and
    `/api/mindoo/**`, `mindoo` out of `BRANDS` and `mindoo_staff` out of `ROLES`,
    `branding/mindoo/**` + Montserrat + the `[data-brand="mindoo"]` scope, the
    proxy clause and matcher entry, `MINDOO_NAV`, `MINDOO_SURFACE`,
    `MINDOO_ROLES`, `mindooCrmConfig`, the Mindoo dictionary, the seed accounts
    and demo data, and `admin@mindoo.com` from the bootstrap table.
  - **THE PURPLE CARDS** — the thing he was looking at: `showMindoo`, the
    foreign-lead query, the read-only `/b-systems/crm/company-lead/[leadId]`
    route, `foreignCompany` on both board card types, and
    `--color-company-mindoo*` from all three token scopes.
  - **The money layer is one currency again.** `CURRENCY_FOR` and
    `formatMoney(amount, brand)` are gone; 114 call sites moved to `formatEGP`.
    SPEC §2 holds with no deviation, and ADR-077's deviation record is withdrawn.
    The ByteForce sub-price went with it, including its two `Proposal` columns.
  - **The data** (commit 3 of 3): one applied Prisma migration,
    `20260926140000_purge_mindoo`, running at deploy boot. FK-safe order over 33
    tables, with the id sets snapshotted into temp tables FIRST because
    `ActivityLog` and `UndoEntry` are polymorphic and carry no brand — their rows
    become unattributable the instant the leads are gone.
- Verified: `docs/TESTING.md` Runs 094 and 095. `tsc --noEmit` clean at every
  commit; **54 vitest files / 857 tests** (58/975 before — four test files went
  with their features); **Playwright FULL suite green**; `next build` clean with
  no `/mindoo` route in the manifest. The purge proved on a **throwaway** embedded
  Postgres (never `.pgdata/dev`) seeded with BOTH companies' real demo data plus a
  hand-built Mindoo dataset: **90 Mindoo rows across 41 identifiers all reaching
  zero, every by-company table's loss exactly its own Mindoo count and not one row
  more, the untagged vault rows and a B-Systems follow-up a Mindoo account had
  ticked surviving, eleven orphan probes flat, and the whole migration re-run
  changing nothing.**
- Blockers: none.
- **Needs founder attention (three):**
  1. **THE MINDOO DATA IS UNRECOVERABLE FROM PRODUCTION.** The two files in
     `backups/` predate Mindoo (2026-08-17, 2026-08-09), so unless he took a
     full "Export data" backup between 2026-09-01 and this deploy, these records
     are gone. The recovery manifest, for any backup file that does contain them,
     is IMPLEMENTATION §12.
  2. **A gap this work uncovered and did not close:**
     `GET /api/b-systems/backup` is an UNSCOPED `findMany()` over 45 models
     behind `requireBsAdmin()` alone. It included every Mindoo row, its uploaded
     files base64-embedded, and `mindoo_staff` password hashes — ADR-074 walled
     the accounting and vault exports and never mentioned this one. Moot for
     Mindoo now; still true for the next tenant. Not in scope for this change.
  3. **Historical Mindoo references remain in code COMMENTS** where they explain
     why a required prop or a lookup table exists (ADR-073's "a table, not a
     ternary", ADR-074's "required, not defaulted"). Comments that asserted a
     now-false present-tense fact were rewritten; the history was left, because it
     is the reason those safety properties must not be simplified away. Say the
     word and they go too.

## Entry 077 — 2026-09-26 — THE DAILY REPORT: one person's own three days, projected and never stored
- Done: the founder's daily report, in three commits (ADR-081).

  **1. "how many leads did he take action on… and which leads had these changes"**
  — `src/lib/services/daily-report.ts`, a PURE PROJECTION over `ActivityLog`. No
  table, no snapshot, no generate-and-save: he said "I don't need this report to be
  kept", so it is ADR-041's philosophy extended from *today* to *today and the two
  days before it*, and "generate" means pull it up and look at it.
  - **THE COUNT IS DISTINCT LEADS.** He asked for the number twice, so `leadCount`
    counts LEADS and `interactionCount` counts actions, kept separate. A lead
    touched five times is one lead, one row, five lines — asserted per day against
    the database rows (`leadCount === new Set(entityId).size`), not against the
    projection's own output.
  - **IT IS HIS OWN REPORT** — `actorId = session.user.id`, with no parameter
    anywhere that could widen it. An admin reads HIS day. "Not the admin, not
    anyone." The page says so in words; the e2e asserts it in both directions.
  - **THREE CAIRO DAYS**, built from date STRINGS via new shared helpers
    `cairoDatesBack` / `cairoDayWindowFor` in `lib/datetime.ts`. The To-Do's
    `cairoDayWindow` now calls the shared one, so there is ONE midnight-DST clamp
    in the product. Egypt's 23-hour day (2026-04-24) and 25-hour day (2026-10-29)
    are both pinned, at the helper level and through the projection.
  - **A LEAD HE CAN NO LONGER OPEN IS REDACTED, NOT DROPPED** — built with
    `name: null, href: null` (ADR-071's pattern) and still COUNTED, because
    dropping it would silently shrink the number. One id-only probe tells a
    deleted lead apart from one that left his scope. Archived leads stay full,
    linked rows with a chip: a to-do is about what is next, a report about what
    happened.
  - **THE INDEX SHIPPED WITH IT**, not after: `@@index([actorId, createdAt])`,
    migration `20260926170000_activity_log_actor_index`.

  **2. the screen, the tab and the words** — `DailyReportBody`, the page under the
  merged shell's guard, the nav entry for ByteForce and the four B-Systems pipeline
  roles (not data entry), and `dict/daily-report.ts`. The number is the biggest
  type on the page, three times over; every lead is a `leadHref` link; every row
  wears its company. Verbs are DERIVED from strings the product already says (each
  citing its source key) with real Arabic, and a move is phrased from its STAGE
  rather than its row id, so a new §10 row reads correctly the day it lands. Zero
  new CSS, zero new tokens.

  **3. the docs** — ADR-081 (9 numbered decisions + the smaller ones),
  IMPLEMENTATION §ADR-081 (seven traps plus the small things), CHANGELOG in his voice, TESTING Run 096.

  **One shipped defect found on the way — BUG-020:** `SHARED_PATHS` lived inside a
  client component, so nothing in the suite could import it — and ADR-071's
  Calendar had never been added to it, so switching company from
  `/b-systems/calendar` silently dropped the reader on the dashboard, for a month,
  with no failure anywhere. Moved to `lib/crm/switch-target.ts` with a test that
  asserts the PROPERTY rather than the list: any href in BOTH companies' navs must
  be in it.
- In progress: nothing mid-flight; working tree clean at close. **The three commits
  are PUSHED to `origin/main` and LIVE** (`dc6ed05..fa946b7`), on his explicit
  instruction to "finish everything up... and then push for production" — the
  review fixes were folded into the commits they belong to rather than piled on
  top, so the history still reads as three steps. The deploy is verified rather
  than assumed: TESTING Run 097's "The deploy, verified" section.
- **SPEC.md was not amended**, following the precedent of every founder feature
  since ADR-068 (the calendar, Postpone, the company work, the proposal edit and
  the Mindoo removal are all recorded as ADRs with no SPEC edit). ADR-081 is the
  normative record for this screen. Worth a decision at some point about whether
  SPEC should absorb the last dozen ADRs; it is not one to take mid-feature.
- Verified: `docs/TESTING.md` Run 096 (the feature) and **Run 097 (the review and
  the whole-system gate before the push)**. `npx tsc --noEmit` clean at every
  commit; **57 vitest files / 956 tests** (54/857 before — +33 service integration,
  +48 phrase completeness, +5 switch-target, +11 datetime helpers, +2 from the
  ADR-067 directory sweep picking up the new page; the Run 096 log's per-file rows
  were recounted from vitest's own reporter in Run 097 and two of them were off by
  one); **Playwright FULL suite green, 173 passed / 0 failed / 2 skipped** (175 cases),
  `test-results/.last-run.json` `"status": "passed"`; `next build` clean, with the
  manifest cross-checked against the source tree rather than glanced at — **156
  source routes, all 156 present**, `/b-systems/daily-report` among them. The index proved on a **throwaway** embedded Postgres (never
  `.pgdata/dev`) seeded with both companies' demo data and loaded to 200k rows:
  `migrate deploy` twice, the migration statement itself run twice, the index
  present exactly once, the `ActivityLog` columns byte-identical, and BOTH query
  plans captured.
  - **`/brand-audit`: PASS**, twice — once over the feature and again in Run 097 over
    the review change set. No hex colour or `font-family` in any new file, no emoji
    (swept by code point), no physical left/right property, **no new design token**,
    and not one existing English string edited. Two CSS rules WERE added in the
    review (`.tl-list--head` / `.tl-list--tail`); they spend only `--color-border`,
    which the rules above them already spend in all three scopes, and the ADR's
    "zero new CSS" bullet was corrected rather than left standing.
    `brand-tokens.test.ts` 14/14.
  - **THE REVIEW ROUND (Run 097).** Sixteen findings, each checked against the code
    before being accepted or refused. Five were real defects in shipped code, all in
    this feature and none of them ever deployed: an attended meeting outcome read
    "Moved **automatically** to Sending Proposals" although he chose the destination
    himself (`auto: true` means "no next-action click", not "the engine decided"); the
    impersonation marker was claimed product-wide and exists only in the lead chat,
    and the way the screen detected it would have printed a person's OWN old name on
    every row after a rename; one long unbroken lead name pushed the page 110px
    sideways at 390px; the `<details>` fold broke the timeline rail and painted a
    second "newest" dot; and the "+N more" control was 34.75px against the house 44px
    rule, with its disclosure triangle still drawn because the WebKit-only selector is
    a no-op in Chromium and Firefox. Three more were true of the RECORD rather than
    the code and were fixed there: ADR-081's inventory called itself complete while
    two lead-scoped writes (the To-Do tick, a meeting's attendee set) keep no log row
    — both now named as deliberate exclusions with their reasons and raised as founder
    item 5; the autumn-fold integration case never actually crossed the fold; and Run
    096's per-file counts had two wrong rows and one missing. One was REFUSED: the
    claim that the round's 94-new / 951-total figures were each one high — the finding
    counted the phrase inventory with a grep that also matched the array's own type
    annotation, and 94 / 951 were exactly right.
  - **TWO defects this round caught, both only visible in the FULL suite, and
    neither reachable by the new spec alone:**
    (a) a test defect — the new e2e's `toHaveText("2")` was an assertion about test
    ORDER, since ten specs sign in as the founder before it and also act on leads.
    It now reads the headline first and asserts the DELTA (+2 for six actions on
    two new leads) plus `leadCount === the rows beneath it`. Caught only by reading
    `test-results/.last-run.json` after a tailed run printed a green-looking tail.
    (b) **a real behaviour defect in this feature's own code** (caught before it
    ever deployed) — a REDACTED row has no company, and the sort compared brands
    directly, so an unknown company ranked LAST and every deleted or reassigned
    lead sank to the bottom of its day however recently it was worked. Now ranked
    as if it were the company being looked at, with a new integration case pinning
    it under both labels. Worth noting HOW it was caught: by an e2e that asserted a
    position ("the thing you just did is the first row"), which is a property no
    unit test in the suite was looking at.
- Blockers: none.
- **Needs founder attention (six new, from ADR-081):**
  1. **Should data entry see its own daily report?** It does act on leads (it
     creates and corrects them), so it has a report to show. Excluded for now on
     ADR-051 / ADR-071 grounds — one destination, and no capability through the
     side door of a new page. One nav line and one role list either way.
  2. **Does the post-win money admin count as "touching a lead"?** Milestone ticks,
     statements marked paid, payment proofs and client edits log against
     `won_deal` / `statement` / `client`, so an admin who spent the afternoon on
     milestones reads as a quiet day. The win itself is NOT lost. The join path per
     family is written down in ADR-081 §4.
  3. **A dual-company account's report is UNIFIED** — it reads identically under
     either company label, because it is a report about his day rather than about
     one board (ADR-071's precedent). Every row wears its company, the switch
     reorders the day, and the page says so. The narrow alternative is one company
     per page plus a "+N in the other company" line.
  4. **No team view was built** — by his explicit instruction ("not the admin, not
     anyone"). "What did the team do today" is a different screen with a different
     permission question.
  5. **Does ticking a To-Do task Done count as touching the lead?** It is the one
     everyday action that leaves NO trace in this report: `setTodoDone` writes a
     `TodoDone` row and no `ActivityLog` row, so a rep who ticks his due follow-ups
     and records nothing else reads "Leads touched: 0". Excluded deliberately (the
     mark is keyed to the record, it is what the To-Do's own Done section already
     shows, and unchecking DELETES it, so it is not history) — but it is his call,
     and counting it means writing a real log row. Same question for a meeting's
     "also blocks" attendee set. Both are now named in ADR-081 §4.
  6. **Should work done while IMPERSONATING be marked everywhere, or only in the
     lead chat?** Only the chat records the admin who was driving ("Omar Agent (via
     Elmur)"); a stage move or a didn't-answer made while acting as Omar is stored
     under Omar's own name. Marking the rest is one shared `actorFor(user)` at every
     lead write — a change to stored history product-wide, so it was not taken here.
- **Carried forward, still open:** ADR-080's three (the Mindoo data is
  unrecoverable from production; `GET /api/b-systems/backup` is an unscoped
  `findMany()` over 45 models behind `requireBsAdmin()` alone; historical Mindoo
  references remain in code COMMENTS where they explain a safety property).
  ADR-071's four, of which **item 1 is now answered for this screen only**: a
  report about a person's day spans both companies. Calendar AVAILABILITY across
  the switch is still not crossed.

## Entry 078 — 2026-10-05 — THE FOLLOW-UP FLOW, FIVE WAYS: the chase logs itself, Fallen behind splits out of Following Up, "about" replaces "with", the Owner picker goes, and Postpone stops asking why

- Done: five founder changes in five commits (ADR-082). Four came in one message
  about the follow-up flow; the fifth arrived as a bug report with his own fix
  attached. Full vitest and full Playwright green, `npm run build` clean,
  brand-audit clean.

  **1. "Didn't answer" books tomorrow's follow-up by itself** (SPEC §10.1 T-12)
  — "whenever I log didn't answer for someone who's in the following up column in
  the day of the follow up it automatically logs another follow up until he
  answers." `setNoAnswer` writes a second FollowUp when THREE conditions hold: the
  lead is in its own pipeline's follow-up stage, its LIVE follow-up is due on
  TODAY'S CAIRO DAY, and the press is a counting press. He answered the two open
  questions himself: the new row is dated **TOMORROW**, and a lead that has
  already fallen behind is **not** re-chased ("no keep it fallen behind in a
  separate column I will pick it up and make another follow up date").
  - **THE GATE IS AN EQUALITY**, not a `<=`. One expression rejects both the
    future (he has not chased it yet; moving the date would rewrite his own
    commitment) and the past (his explicit instruction, and auto-relogging would
    quietly empty the column he asked for in the same message).
  - **IT INHERITS THE CHASE'S OWN DETAILS** — method, the "following up about"
    text, the owner columns and the context — because it is the same conversation
    one day later; a stripped row reads as a new unrelated task, and an
    after-proposal chase keeps its "Following up after proposal" title. The one
    thing NOT inherited is the TIME: `dueTimeSet = false`, 09:00 Cairo default,
    because the system picked the day and nobody picked a clock.
  - **TOMORROW IS A CALENDAR DAY** (`utcToCairo` then `nextCairoDate`), never
    `now + 86_400_000`. Proved on all four 2026 Egypt DST transition days and on a
    23:30-Cairo press, which is already the next UTC day.
  - **IT CANNOT PILE UP, AND THAT IS ALSO THE CONCURRENCY ANSWER.** The second
    press of the day finds the live follow-up dated tomorrow, so the gate closes.
    The order of writes is load bearing: the tally `update` takes the lead's row
    lock BEFORE the live follow-up is read, so a racing press blocks, resumes,
    re-reads the committed row and declines to add a second — asserted with five
    genuinely overlapping transactions against a real Postgres.
  - **UNDO WAS THE TRAP.** The payload now carries the created row's id and
    `performUndo` runs the same `deleteCreated` the stage-event inverse uses. An
    undo that left the row behind would put the lead back on TOMORROW's To-Do and
    leave tomorrow's date on its card, with nothing on screen to explain either —
    an undo that looks like it worked while the lead quietly re-enters the chase.
    The field is optional and defaults to `[]`, so an entry pending from before
    the deploy still undoes (pinned by rewriting a live entry into the old shape).
    The fingerprint is untouched, because creating a child row does not touch the
    lead row — also pinned.
  - **Downstream is honest**: one `group_added` / `FU-AUTO` log row beside the
    `no_answer` row, with its own history pill and its own daily-report phrase, so
    the system's work is never read as something he typed. ADR-081 counts DISTINCT
    LEADS, so one press is ONE lead and two lines. On the To-Do today's row moves
    to Done/superseded and tomorrow's appears tomorrow.

  **2. The "Fallen behind" column** — "the follow up column should just contain
  current or future dates any fallen behind dates should be in a separate column
  called fallen behind." A **DERIVED SPLIT** of `following_up`
  (`src/lib/crm/fallen-behind.ts`): the stage never changes, the boards draw two
  columns and decide by the live follow-up's due date.
  - **The reason that settles it**: a derived column maintains itself as days
    pass. A real stage would need somebody to drag every card across the board the
    morning it aged, which is the work the column exists to remove — plus a
    migration, §10 rows and drag rules of its own.
  - **The boundary is the CAIRO DAY and today is not behind.** A `dueAt < now`
    split calls this morning's 09:00 follow-up late at 09:01 and moves the card
    out from under him mid-call.
  - **Nothing can be dropped IN** — it is a date condition, not a destination. The
    column id is not a stage and is in no config's `stages`; both boards refuse
    the drop before the stage comparison (which could never catch it) and say so
    the way the Won column already does: a permanent locked note, the blocked
    drag-over tint, and a toast naming the way out. **A card drags OUT to anywhere
    `following_up` already allows**, with no second code path — the drop modal's
    eyebrow still reads "Following Up → …", which is the proof.
  - **The way out is his own**: a new follow-up date, and the card moves itself.
  - **THE TODAY CHIP STAYS ON FOLLOWING UP.** Its meaning narrows rather than
    changing — the column is already today-or-later, so the chip separates TODAY
    from LATER, which is still "just see today's follow ups" (ADR-061). It is NOT
    put on Fallen behind, where it could only ever count 0 and empty the column:
    a control that can only lie. No change to `TodayChip` / `useTodayFilter`.
  - **A `following_up` lead with NO follow-up stays in FOLLOWING UP** — it is
    owing a date, not overdue, and its card already says "No follow-up set", which
    is work for today. Pinned as a unit test, not an e2e, because **no product
    path can create the state** (every move into the stage requires the follow-up
    group), so it only arrives via a restored backup or seed data.
  - `data-column` on every column, `data-stage` only on real stages: `.board
    [data-stage]` still counts 8 and 7, `[data-column]` one more of each. A new
    `--color-stage-fallen-behind` family in **all three scopes** on the functional
    red both brands share, its own `stageKey` case (that function's `default` is
    `"lost"`), and `.col-locked-note` now rides the column's own `--stage-chip-ink`
    instead of Won's. The partner/agent board gets nothing — no follow-up stage
    since ADR-059, and `boardColumns(stages, null)` returns the stages untouched.

  **3. "Following up about"** — the label in all four dicts, and the **Arabic
  moved with the meaning** (المتابعة مع → المتابعة بخصوص): leaving it saying "with"
  is the drift the byte-identical rule exists to stop, in the direction that rule
  cannot see. **The FOURTH sanctioned exception to ADR-037**, after ADR-051,
  ADR-059 §8 and ADR-068 — and since no spec read the old wording, a new one PINS
  the new wording in both languages on every form, so the rule survives by being
  asserted rather than relaxed. The semantic shift is followed through: "with"
  takes a person, "about" takes a topic, so the "Contact person" placeholder
  became examples ("The proposal, the price, a question…") under new keys, and the
  history line became **"About:"** — its own key, because `withColon` still serves
  the MEETING's attendee line, where the people really are people. **The database
  column keeps its name**; renaming a column for a caption is churn.

  **4. The Owner select is gone** from the three forms that had it (the portal
  never had one — it stamps the owner server-side, ADR-026). **Only the input
  goes**: the columns stay in the schema and Zod still accepts them, so an API
  caller or a stale tab is not 400ed and its value is still stored (pinned both
  ways). **Exactly one surface reads them** — `GroupHistory`'s `Owner:` line,
  which already gated itself on a truthy owner, so an owner-less follow-up simply
  has no Owner line; it feeds the lead detail, the prospect detail and the call
  sheet by the same component. The now-dead `reps` plumbing came out of the
  prospect panel and the partners board, including two `listBsOwnerReps()` reads
  nothing consumed.

  **5. POSTPONE ASKS FOR NOTHING, and ADR-072's always-asks-why rule is
  SUPERSEDED.** His bug report: dragging a lead to Postpone opened the confirm box
  and rendered nothing, so the move could not be completed at all. His fix: "don't
  ask for anything just drop it there." `requiredGroupForTarget` no longer answers
  for the postpone stage — one line — and **SPEC §10.1 gains T-11** stating it
  normatively (ADR-072 never wrote a §10 row at all). The fields are deleted; both
  lead panels show a one-line note instead of an empty form with a lone button.
  - **THE ROOT CAUSE WAS NOT THE POPUP.** `InternalBoard.tsx` kept its OWN
    hand-written list of which destinations open a form (`to === "new"` was the
    single formless target it knew), and ADR-072 added one it had never heard of.
    The lead page resolves the same question through the engine, which is why this
    survived a month. **Both boards now ask the engine**, so intake, Postpone and
    every formless destination anybody adds next are right by construction — and a
    new engine test walks every destination of every non-terminal stage on both
    internal pipelines and fails if its group is one no board form renders. The
    bug class, as a test. **Audited: no other target on either board is a dead end.**
  - **`PostponeInfo` and its rows STAY** — real history of why leads were shelved.
    The table stops growing (no required group ⇒ `persistGroup` writes nothing);
    the schema, the union member and the five orphaned strings are kept and
    annotated so an old client is accepted-and-ignored rather than refused; an OLD
    lead still renders its reason and a NEW one renders nothing, both tested. Undo
    still works and is asserted explicitly, because the inverse of a formless park
    is the stage alone.

- **The brand audit caught two, both fixed in a sixth commit.** (1) The
  "you cannot drop here" note had its BOX wired to `--color-accent`, which was
  unremarkable while Won was its only consumer — Won's own accent IS the accent
  in both brands — and painted a SIGNAL PINK box under functional-red text on the
  new column, i.e. pink as a surface outside the Won cue. Both the box and the ink
  now ride the column's own stage vars, and the Won note is byte-identical, which
  is the check that the diagnosis was right rather than merely different. (2)
  `stageTint()` / `stageAccent()` had not learned the new column that `stageKey()`
  had: nothing wrong on screen (both are handed real stage sets) but a latent
  paint bug for the next caller. All three know it now.
- **ELEVEN e2e specs went red, and not one of them was shipped behaviour** — a
  seventh commit. FOUR were the drag, and they are the genuine consequence of
  inserting a column: the board moved, so helpers that aimed a card at a column by
  eye landed on its new neighbour, which refuses drops — so the symptom was "no
  modal and a toast", i.e. the feature looking broken. They aim by the CARD now
  (dnd-kit scores the collision on the dragged card's rect), the two whole-board
  cases get a viewport that holds nine columns, and the TOUCH helper holds at the
  screen edge in a loop until the target has auto-scrolled in. THREE asked to see
  the postpone REASON, which is exactly what no longer exists. TWO were the daily
  report, and they are the most useful pair: lead A's line count went 5 → 6 while
  the HEADLINE (distinct leads) did not move — the property this ADR claims, so
  the assertion was RAISED with the new line named rather than relaxed. TWO were
  my own slips. The Today-chip spec was rewritten rather than trimmed, because its
  cases proved the filter with a card that is not in that column any more.
- **TWO ADVERSARIAL REVIEWS, TEN FINDINGS, ALL TEN ADJUDICATED AGAINST THE CODE
  — six more commits, the ninth to the fourteenth.** Nine findings were real
  and are fixed; the tenth was right to be raised and right to be left alone,
  so it is recorded instead. Every fix carries
  a regression test and every test was MUTATION-CHECKED (the fix broken, the test
  watched go red, the fix restored) — ADR-082 §8 has the finding-by-finding
  account. The five that mattered:
  1. **The auto-log gate read a STALE lead.** It gated on the pre-transaction
     `getLead` snapshot while `fresh` — the locked row the tally update returns —
     sat unused two lines above, so a press racing a move to Meeting Setting
     booked tomorrow's chase for a lead that had already left the column his
     sentence named. The lock claim in that function's header was only ever true
     of the follow-up READ; it is true of the whole gate now. Pinned with two
     real overlapping Postgres transactions, so the ordering is named rather than
     hoped for.
  2. **The press could book tomorrow TWICE** — a lead can carry a row dated
     tomorrow that is not the LIVE one (book tomorrow by hand, log a chase for
     today, press), and the gate never asked. Tomorrow's To-Do then showed that
     lead as live work AND as already-done, because Done is derived per DAY. It
     now asks, and when the day is taken the press still FLAGS and still COUNTS
     and writes nothing — the attempt happened, only the duplicate was wrong.
  3. **The Fallen-behind split never RE-SAMPLED the Cairo day.** Once per MOUNT,
     and `router.refresh()` does not remount — so a tab left open overnight kept
     yesterday's division while the server had moved on, "Didn't answer" on the
     overdue card booked nothing, and the Today chip beside it counted a
     different day. Both boards carried a comment claiming the opposite, which in
     this repo is itself a defect, and both were corrected with the fix. One hook
     now (`useCairoToday`): samples after mount, re-arms at the next CAIRO
     midnight (never a fixed 24 hours — Egypt has a 23- and a 25-hour day) and
     re-samples when the tab comes back, because a sleeping machine fires no
     timers at all.
  4. **The split used the LATEST follow-up, not the LIVE one** — while the
     To-Do's identical concept has required the newest record across follow-ups,
     meetings, proposals and negotiation notes since it was written. Live path: a
     light-role "Sent" on a proposal returns the lead to Following Up with NO new
     date, so the pre-proposal row filed the card under **Fallen behind** — a red
     column that refuses drops and tells him to re-date something he never dated.
     The rule now lives in one module and four readers share it; it was three
     copies in two files and no copy at all in the two that had just started
     needing it.
  5. **A backdated drop landed in Fallen behind in SILENCE.** The placement is
     right (the date really has passed); the silence was the defect, and it is
     the same failure the `landedHere` machinery exists to prevent. There is a
     toast now naming the lead, where it went, why and the way back out, and the
     chip is released on the column the card ACTUALLY went to. No `min` was added
     to the date input: refusing a backdated entry is a product decision nobody
     has asked for.
- **The five lows:** `PartnersBoard` now emits `data-column` too, so "every
  selector that wants the column uses `data-column`" is true of three boards out
  of three; the first paint no longer prints "Nothing has fallen behind" over a 0
  count while overdue cards render next door (a blank is honest, that sentence
  was not — and the test holds the beat open with a JAVASCRIPT-DISABLED context
  rather than racing it); two comments claiming "no product path can create a
  `following_up` lead with no follow-up" were FALSE and are corrected in both
  places (the B-6 light-role return does exactly that, and the behaviour itself
  is sound); and two coverage holes are closed — the fallen-behind column had no
  390px case because its describe pins 2300px for the drags, and postpone's e2e
  had never touched ByteForce's SECOND lead panel, which is precisely the panel
  whose stale `fieldsForTarget` caused the bug this ADR fixes.
- **The one finding left ALONE, deliberately:** the `FU-AUTO` activity row
  survives an undo that deleted its follow-up. `performUndo` deletes no
  `ActivityLog` row for ANY kind — it restores state and then writes an `undo`
  row of its own, and a `lead_event` undo leaves its `group_added` line behind in
  exactly the same way. The log is an account of what happened; the press and the
  auto-log did happen, and the undo is the next thing that did.
- **One process note, logged against the project and not the code:** a
  `git stash push` of files that had no local changes is a no-op that still exits
  0, and the `git stash pop` that followed it popped ANOTHER workstream's
  pre-existing "calendar WIP" entry into this tree. The pop CONFLICTED and git
  therefore kept the entry, so nothing of theirs was lost; the five injected files
  were restored to HEAD and verified byte-identical to it, and `git stash list`
  still shows their entry. The baseline test counts that stash was meant to
  measure were taken with `git show <baseline>:<path>` into a scratch directory
  instead. **Never run `git stash pop` in this repo** — it is shared, and the
  stash is not ours.
- Tests, FINAL (after the review; Run 099 has the full table): **vitest
  1022/1022 in 59 files**, **Playwright 199 passed / 0 failed / 2 skipped in
  18.3m** with the verdict read from `test-results/.last-run.json`
  (`"status": "passed"`), **`npm run build` clean** (170 routes, 48/48 static
  pages, no route added or removed), **`npx tsc --noEmit` clean**, and
  **`/brand-audit` PASS** — zero rule breaches in any changed file, with two
  LOW findings of its own fixed in the batch (a token comment that stated a
  false property, and a three-scope guard that was pinning three of four
  values). Nine of the review's fixes carry a regression test and **every one
  of those tests was mutation-checked** — 6 e2e and 3 unit, all red on the
  broken fix, all restored.
- Tests, as the five changes were written: **vitest 1006/1006 in 59 files** (94 new across four files: the new
  `auto-follow-up` and `fallen-behind` suites, the rewritten postpone suite, and
  additions to the follow-up-time, brand-token, engine and phrase suites).
  **Playwright: full suite green, verdict read from `test-results/.last-run.json`,
  not from a tailed tail.** Two new specs (`fallen-behind`, `follow-up-about`),
  one rewritten (`postpone`), one updated to the new truth (`follow-up-today` —
  the chip's job changed, so its cases now prove the filter with a LATER card,
  which is the card it really hides, and the overdue card keeps an assertion of
  its own in the column it now belongs to). Five more specs had hardcoded
  follow-up dates made relative: a fixed date was already rotting into the past,
  and a past date now re-files the card, which would have failed those specs for
  a reason that has nothing to do with their subject.
- Blockers: none.
- **Needs founder attention (four new, from ADR-082):**
  1. **Should the auto-logged follow-up also fire from NEGOTIATION?** A negotiation
     response date is a follow-up row due today on a lead that is not in Following
     Up. His sentence named the column, so negotiation is excluded — a one-line
     change if he wants it.
  2. **Should a FUTURE follow-up's date be pulled forward by a "Didn't answer"
     press?** Today it is untouched: the attempt is counted, the date is left as he
     set it. Chasing a lead early is a real thing people do.
  3. **Is "Fallen behind" / "متأخرة" the wording he wants on the column head?** His
     phrase was "fallen behind"; the Arabic is a translation, not a dictation.
  4. **Should "Following up about" be REQUIRED now that it asks for a topic rather
     than a person's name?** It stays optional, exactly as it always was.
- **Needs founder attention (TWO NEW, from the review — and they are data
  questions, not code ones):**
  5. **THE PRE-RENAME FOLLOW-UPS STILL HOLD PEOPLE'S NAMES, and the auto-log
     copies them forward every day.** "Following up with" became "about" as a
     LABEL ONLY — no migration, deliberately, because a migration for a caption
     is churn. The consequence is that every follow-up recorded before this batch
     holds a PERSON'S NAME in a field now rendered "About:", and the auto-logged
     chase inherits that text onto a new row once a day for as long as the lead
     is chased. **Nothing has been backfilled and nothing has silently stopped
     inheriting**, because the choice is his: (a) leave it — the old rows read
     oddly and age out by themselves; (b) clear the old values — one `UPDATE` over
     rows written before this deploy, which throws away something somebody typed;
     (c) stop inheriting for pre-rename rows only — which needs a cutoff date in
     the code, a thing to maintain for ever, which is why it is not the default.
  6. **The inherited OWNER COLUMNS on follow-ups, now that no form sets them.**
     The auto-log copies `ownerSalesRepId` / `ownerPortalRepId` from the chase it
     continues, and this batch removed the only input that ever set either. So
     they are inherited forward on leads that acquired one before the batch and
     `null` for everything recorded since: two populations in one column, with no
     screen that reads it. Kept inheriting for now, because dropping a field
     while copying a row forward is a quiet loss of information — but it is his
     call whether the column should simply go uniformly null as the old chases
     end.
- **Carried forward, still open:** ADR-081's six. ADR-080's three (the Mindoo data
  is unrecoverable from production; `GET /api/b-systems/backup` is an unscoped
  `findMany()` over 45 models behind `requireBsAdmin()` alone; historical Mindoo
  references remain in code COMMENTS where they explain a safety property).
  ADR-071's four, less item 1 for the daily report only. ADR-063's one accepted
  false negative (a deliberate pre-ADR-061 09:00 reads as date-only).

## Entry 079 — 2026-10-06 — THE LEADS EXPORT: two buttons on the Leads page, a real .xlsx whose leading zeros survive, and the wall copied off the page

- Done: one founder request in five commits (ADR-083). *"add a button to export
  all leads in an excel sheet / a button for bsystems and a button for
  byteforce"*, with his two answers: **on the Leads page**, and **every lead,
  ever — live pipeline, won, lost AND archived — with a column saying which**.
  Full vitest and full Playwright green, `npm run build` clean, `/brand-audit`
  **PASS** with its two findings folded in before the gate.

  **1. A REAL `.xlsx`, and that is correctness rather than taste.** A CSV would
  have been one line. Every number in this database starts with a `0` and Excel
  strips a leading zero from a CSV the instant it opens it — silently corrupting
  **the one field the sheet exists for**, the number he calls the lead on — and
  Arabic names mis-decode without a BOM. So the phone is written as a **TEXT
  cell** (it lands in `sharedStrings`, `t="s"` on the cell, zero intact) and
  every other column carries its real type: dates are date cells with a display
  format, money and the didn't-answer tally are numbers. A sheet whose columns
  are all text cannot be sorted by date or summed, which is the whole point of
  asking for Excel. **Proved by reading the generated file back** with a
  different library, plus raw `unzipSync` reads of `sheet1.xml`,
  `sharedStrings.xml` and `styles.xml` for the two claims a semantic reader
  cannot make.

  **2. THE DEPENDENCY: `write-excel-file`** (MIT, one dependency, published June
  2026) with `read-excel-file` (August 2026) as a **dev** dependency so the test
  reads the file back with a reader that is not the writer. **Not `xlsx`
  (SheetJS)**, which is frozen at 0.18.5 on npm with advisories that cannot be
  fixed there because the project left the registry — the library most people
  reach for, and the wrong one. **Not `exceljs`**, whose last release was
  December 2024; the closest call. It is imported by one module, which is
  imported by one module, which is imported by the two `route.ts` files, and the
  buttons are a **server component** rendering plain `<a download>` anchors — so
  there is no path by which it can reach a client bundle, and no client chunk in
  the build contains it.

  **3. THE WALL IS THE LEADS PAGE'S OWN, not one role looser.** ByteForce needs
  `byteforce_staff`; B-Systems needs `bsystems_admin`. The trap avoided: every
  brand-partitioned route in this API reaches for `staffRolesForBrand(brand)`,
  which for B-Systems is `["bsystems_admin", "bsystems_sales"]` — and internal
  sales **cannot open the B-Systems Leads page**. Using the house idiom would
  have handed a salesperson the admin's entire customer list behind a guard that
  looks exactly like the forty next to it. `bsystems_sales`,
  `bsystems_agent`, `bsystems_partner` and `bsystems_data_entry` are all
  refused; an agent sees only his own leads everywhere else in this product and
  one file would undo that in a single click. Enforced in the route, from the
  session, against roles re-read from the database on every request (ADR-017),
  with no `searchParams`, no `new URL(...)` and no body read on the path.

  **4. THE COMPANY IS THE ROUTE.** Two addresses behind one shared handler that
  takes the company as a function argument the two `route.ts` files hardcode —
  ADR-067's rule that a `?company=` on an API route is the single way to widen
  access across companies, so there isn't one. A test proves
  `?company=byteforce` on the B-Systems endpoint changes nothing at all.

  **5. THE EQUIVALENCE IS THE TEST.** A test comparing the role table to a
  hand-written expectation passes the day somebody widens both. So the sweep
  builds `pageReaches()` out of the functions the real page calls —
  `resolveCompany`, `crmRolesFor`, `crmEngineRole` — in the real order, and
  checks **all 64 role subsets × both companies** for the equivalence "can
  export ⇔ can open that company's Leads page". Mutation-checked: adding
  `bsystems_sales` to the table reddened four cases, the sweep naming the role.
  The buttons render from the **same predicate**, so the screen can never offer
  a file the server withholds — the case that forced it being
  `bsystems_sales + byteforce_staff`, which holds **both** companies and may
  open only ByteForce's Leads page, and therefore sees exactly **one** button.

  **6. TWENTY-ONE COLUMNS, derived from the model**, and five fields
  deliberately left out (the paragraph fields, "added by", the cuid, `source`,
  `readyToClose`) — each with a reason in the ADR. **No filters**: his sentence
  was "every lead, ever", so the query takes nothing but the brand, which also
  means there is no client-controlled input on this path at all. The Status
  column's overlap is decided: **archived beats won/lost**, because it answers
  "where did this lead go", and nothing is lost because the Stage column beside
  it still reads Won.

  **7. TWO DATE TRAPS, both of which would have been wrong by a day or an hour
  on screen.** An Excel date cell is a serial number with **no time zone**, and
  the library derives it from `getTime()` — so Prisma's UTC `Date` handed
  straight to a cell prints a lead created at 01:30 Cairo on the 6th as **the
  5th**. Every date cell carries the **Cairo wall clock pinned to UTC**, built
  from the same `utcToCairo` the screens format through, and is pinned by a test
  at 23:30 UTC in October (Egypt on DST, so anybody who "simplifies" the shift
  to `+2` goes red). Second: ADR-063 exists to stop printing clocks nobody
  chose, so the follow-up cell is **per-cell** — a chosen time keeps its clock,
  an unset one is the Cairo **day at midnight** with no time in its format.
  Midnight is not cosmetic: Excel's own "equals 10/11/2026" filter does not
  match a serial carrying a fraction.

  **8. BILINGUAL, and the sheet flips.** Headers follow the viewer's language;
  an Arabic export sets `rightToLeft="1"` so the columns run from the right.
  Twelve of the twenty-one headers **reference existing Msg keys** so a column
  header cannot drift from the field it names, Won/Lost reference `stageMsgs`,
  and fourteen keys are new with real Arabic. The filename carries the company
  and the **Cairo** day (`b-systems-leads-2026-10-06.xlsx`), so the two
  downloads cannot collide in one Downloads folder. **Every download is logged**
  — a new `lead_export` entity type with the company as its id — because this is
  the one request in the product that hands over every customer a company has.

  **9. SCALE, measured rather than estimated.** Both halves **buffer**; the route
  does not stream. 10,000 leads → **0.85 MB, 2.8 s, 75 MB heap, 227 MB RSS**;
  50,000 → 4.2 MB, 13 s, 251 MB, 558 MB; 100,000 → 8.4 MB, 28 s, 462 MB,
  983 MB. **Ten thousand is fine.** Where it breaks is a **timeout, not a
  crash**: around 50,000 the wall clock brushes a 30 s request limit and at
  100,000 the resident set is within a hair of a 1 GB container. That is the
  point to stream (`toStream`) and cursor-page the read — not built today,
  because streaming costs the row count in the response and the real database
  holds a few hundred leads.

- **The brand audit's two findings, both mine, both in the new Arabic** (fixed in
  commit 4, recorded in IMPLEMENTATION as the seventh trap): `hWhatsapp` was a
  new literal whose English was byte-identical to `callSheet.whatsappSentJustNow`
  with *different* Arabic, and it transliterated the wordmark against the rule
  `call.ts` states in as many words; and `button.ar` read "تصدير العملاء" —
  *export the customers* — while the hint below it and the sheet tab inside the
  downloaded file both said العملاء المحتملين. Three Arabic words for one English
  noun on one screen. Both are references now. Neither was a brand-rule breach,
  which is exactly why they are worth recording: the convention twelve of these
  headers follow was written to prevent this, and I broke it twice in the same
  object while writing the comment that explains it.
- Nothing structural: **no migration, no schema change, no new column, no new
  table, no permission change, no stage change, and not one line of new CSS** —
  the buttons are the house `btn-ghost` and `u-muted`, which is why the audit had
  nothing to find in the UI. One `LOG_ENTITY_TYPES` value added; no route removed
  (the build's route list was diffed against the previous commit's tree — nothing
  lost, exactly the two new endpoints added).
- The other workstream's `git stash` entry ("calendar WIP") was **not touched**:
  no `stash pop`, no `stash apply`. Per-commit isolation was verified by
  reverting the later commits' files out of the tree and running
  `npx tsc --noEmit` against each commit's own content, then restoring from
  copies in the scratchpad. Port 3100 was free but a **copy of
  `playwright.config.ts` on 3147** was used anyway, so a parallel workstream's
  server could not be disturbed, and the copy was deleted after the run.
- **One existing spec was edited, for a flake this batch exposed rather than
  caused.** The first full Playwright run on the final tree came back 207/1, and
  the red was `whatsapp-sent.spec.ts` asserting `rgb(230, 244, 236)` against
  `rgba(230, 244, 236, 1)` — **the same colour, spelled two ways**. The chip
  repaints through the house's shared 150 ms `background-color` transition, and
  Chromium serialises an interpolated colour with its alpha, so a single
  `getComputedStyle` sample fails on a loaded machine. It passed on the SAME tree
  forty minutes earlier; the batch touches no CSS, no theme, no token, no chip and
  no board, and the failing case is on a screen where this feature renders
  nothing. The read now waits for the paint to settle and ignores a fully opaque
  alpha — lossless, and mutation-checked by moving the green one unit off, which
  is still red. All five single-sample paint reads in that file were converted,
  not just the one that went red.
- Tests: **vitest 1081/1081 in 62 files** (+59 in three new files: 14 pure wall
  cases, 27 on the generated file, 18 on the route), **Playwright
  208 passed / 0 failed / 2 skipped** with the verdict read from
  `test-results/.last-run.json` (`"status": "passed"`), **`npm run build`
  clean** (165 route entries, 50/50 static pages, the only two additions being
  the export endpoints, nothing removed), **`npx tsc --noEmit` clean**, and
  **`/brand-audit` PASS**. Five claims were mutation-checked — the phone as a
  number, the Cairo shift removed, right-to-left forced off, the route guard
  deleted, and the chip's green moved one unit — 16 cases red in total, all
  restored.
- Blockers: none.
- **Needs founder attention (three new, from ADR-083):**
  1. **Should an ARCHIVED WON lead read "Archived" or "Won" in the Status
     column?** Archived wins today, because it answers "where did this lead go";
     the Stage column beside it still says Won, so no count is lost either way.
     A wording choice and a one-line change.
  2. **Should the file respect the Leads page's filters when they are set?** It
     ignores them on purpose — "every lead, ever". A second "export what I am
     looking at" button is small if he wants both.
  3. **Should the export appear anywhere else** — the CRM board, Won Leads, a
     rep's own page? He named the Leads page, and that is where it is.
- **Carried forward, still open:** ADR-082's six. ADR-081's six. ADR-080's three
  (the Mindoo data is unrecoverable from production; `GET /api/b-systems/backup`
  is an unscoped `findMany()` over 45 models behind `requireBsAdmin()` alone;
  historical Mindoo references remain in code COMMENTS where they explain a
  safety property). ADR-071's four, less item 1 for the daily report only.
  ADR-063's one accepted false negative. The standing hosting issue on
  `/api/health`'s `uploads` section (`persistentDirConfigured: false`, 9
  referenced attachments missing) — untouched by this batch and unrelated to it.

## 2026-10-08 — ADR-084: the exact log for each single lead, inside the backup — and the two tables the backup had stopped carrying

**Founder, verbatim:** *"when I export the data as json I want the exact log for
each single lead to be extracted."* Asked which export and how deep: **the full
system backup**, and **"activities entries comments dates hours meetings each
single action and when it happend"**.

### Done

- **A new `leadLogs` section in the backup file.** One entry per lead — every
  lead, including archived ones — carrying its complete story oldest-first:
  every stage move and automatic transfer, every didn't-answer press, comments
  with their text, follow-ups (due instant, method, what it is about, whether a
  time was chosen), meetings (slot, mode, and the ADR-071 accounts whose
  calendars they block), proposals, lost and postpone reasons, negotiation
  notes, the won figures, the deal and its milestone plan, statements with the
  day the money arrived, ticked To-Do tasks with who ticked them, and the
  contract and payment proofs. Resolved through the chain where the schema has
  no direct link: `won_deal` / `client` / `statement` history reaches the lead
  via WonDeal.leadId, Client.leadId and Statement → Milestone → WonDeal.
- **Every entry answers *when* twice** — the stored UTC instant, and the same
  instant on the Cairo wall clock in the product's 12-hour convention (ADR-068,
  through the shared formatter). A follow-up nobody timed still reads date-only
  (ADR-063): the file never invents a clock.
- **Every entry answers *who*, or says it does not know.** The field groups
  carry no author column in this schema; the log leaves `by` null rather than
  borrowing the admin who ran the export.
- **The phrases are ADR-081's**, imported rather than rewritten, so the daily
  report, the History panel and this file cannot drift into three descriptions
  of one event.
- **The restore is untouched.** `tables` is byte-for-byte the shape it was; the
  log is a derived top-level section the restore path never reads. Asserted both
  ways: a new export restores, an old export with the keys deleted restores, and
  a file whose log has been replaced with nonsense restores correctly anyway.
- **`BACKUP_VERSION` stays at 1** — deliberately. It gates whether a file can be
  restored, and this change cannot stop one being restored; bumping it would
  have refused a file that works. Pinned by a test.
- **`?log=0`** omits the section (keys absent, never an empty array). The log is
  55% of the file's bytes, and the file that rebuilds the company must stay
  producible however large its history grows.
- **BUG FOUND AND FIXED: ADR-071's calendar was never in the backup.**
  `meetingAttendee` and `calendarEvent` were in `src/tests/db-reset.ts` and
  absent from `MODELS`. The export omitted them, and a restore DELETED them by
  cascading off `user` and `meeting` — so every restore performed before today
  silently destroyed the calendar entries and meeting rosters that existed at
  that moment. Both are now exported and restored, ADR-071's default-private
  `shared` intact.
- **And the mechanism, not just the fix:** `backup-models.test.ts` reads
  `prisma/schema.prisma` and the `MODELS` list and fails on any difference, with
  a duplicate check, a both-ways diff against the reset list, and a test proving
  the guard can actually fail. A table has now fallen out of that list twice
  (`undoEntry` was the first, found by hand). It cannot happen quietly again.

### Verified

`npx tsc --noEmit` clean · `npx vitest run` **64 files / 1099 tests passed**,
exit 0 (+22 from this work) · `npm run build` clean, route list unchanged ·
Playwright recorded in Run 101 · both new suites **mutation-checked** against
deliberately broken code, including re-injecting the exact `calendarEvent` bug,
which the guard reports by name.

**Measured cost** (2,000 leads / 20,000 history rows / 24,000 entries): whole
file 15.74 MB, log section 8.68 MB (55.1%), full export 898 ms, log build alone
517 ms, ~379 bytes per entry. No extra database queries — built from the tables
already in memory, bucketed by lead id in one pass.

### Needs founder confirmation

1. **The same per-lead log for PROSPECT cards (partner/agent)?** His word was
   "lead", so prospects are out today. Contained change if he wants them.
2. **`GET /api/b-systems/backup` is still unscoped** — now 44 tables *plus*
   every lead's comment text and complete history, behind `requireBsAdmin()`
   alone. Already contained password hashes; ADR-080 raised it and it is still
   open. The log makes the prize bigger, which argues for answering it.
3. **The calendar data already lost to a pre-today restore is unrecoverable.**
   Nothing can bring it back. Flagged so he knows rather than discovers it.

### Carried forward, still open

ADR-083's three. ADR-082's six. ADR-081's six. ADR-080's three (the Mindoo data
is unrecoverable from production; the unscoped backup endpoint — now also item 2
above; historical Mindoo references remain in code COMMENTS where they explain a
safety property). ADR-071's four, less item 1 for the daily report only.
ADR-063's one accepted false negative. The standing hosting issue on
`/api/health`'s `uploads` section (`persistentDirConfigured: false`, 9
referenced attachments missing) — untouched by this work and unrelated to it.

### In flight

The founder asked mid-session for **search to span both companies**: *"I want the
search to be valid across both crm so if I searched for something and it's not in
bsystesm's crm but it's in byteforce's it will automatically switch to byteforce
crm and it will show me the lead."* Not started at the time of this entry;
reconnaissance done (`leadSearchWhere` is already brand-agnostic and has three
consumers; `companiesFor` / `withCompany` give the permission-safe hop).

## 2026-10-08 — ADR-085: one search box, both companies

**Founder, verbatim:** *"I want the search to be valid across both crm so if I
searched for something and it's not in bsystesm's crm but it's in byteforce's it
will automatically switch to byteforce crm and it will show me the lead."*

### Done

- **The CRM board's search now spans both companies.** Search as usual; if this
  company has nothing and the other one has it, the page redirects to the other
  company's board with `q` (and `type`) intact and the lead on screen. The
  company switch in the chrome follows the URL, so the screen never disagrees
  with itself.
- **It cannot widen access by one row** — the design decision that shaped
  everything else. The probe runs **the target board's own predicate**, imported
  rather than restated: `bsLeadsWhere` / `ownLeadsWhere` (extracted verbatim out
  of `listBsLeads` / `listOwnLeads`) and `byteforceBoardWhere`, with the role
  resolved by the same `crmEngineRole` the page guard uses. An agent is moved
  only for his own card, a `bsystems_sales` only for the internal bucket, and
  `bsystems_data_entry` or an account with no role for that company counts zero
  — fail closed. The lazy version (a brand-only `count`) would have told a rep
  that somebody else's lead matched his search.
- **It only fires on an empty result** — a search that worked is never
  interrupted.
- **It hops at most once.** Two companies that both find nothing would redirect
  to each other for ever. `switched` on the URL is the loop guard, and it does
  double duty as the notice's source so the two can never disagree: pointed at
  the OTHER company it means "a hop happened, say so"; pointed at the CURRENT
  one it means "he pressed Back" — guard still held, nothing announced. Junk on
  the wire reads as absent, exactly as `?company=` junk does (BUG-019).
- **The screen says it moved**, naming both companies and the search, with a
  one-click **Back** that keeps his search. A silent switch was the one way this
  feature could go wrong in a way that matters.
- **An ordinary board load costs nothing.** The three free checks run before any
  query, so no search, or a locked account, means zero extra queries. Only a
  search by a two-company account reaches the counts — two `count`s on the
  predicate the board was about to run anyway.
- **`q` and `type` cross; `owner`, `stage` and `sort` do not** — ADR-067's
  CompanySwitch rule, inherited rather than reinvented.

### Verified

`npx tsc --noEmit` clean · `npm run build` clean (compiled in 2.9 min, route
list unchanged — the hop adds no route) · 23 new unit + integration tests, all
green · 4 new Playwright tests green alongside `company-switch.spec.ts` and
`leads-filters.spec.ts` (14 passed) · full suites recorded in Run 102.

**Mutation-checked.** Removing the loop guard fails 2 tests; removing the
empty-result gate fails 1 with `expected { to: 'byteforce' } to be null`. Both
are the bugs that would matter, and both are caught.

### Needs founder confirmation

1. **Should the hop also work from the LEADS page?** It does not today, because
   ByteForce's Leads page is a directory of sales-rep cards with no search box —
   there is no equivalent screen to switch to. Making it work there means giving
   ByteForce a searchable leads table first, which is a bigger change than this
   one.
2. **Should it hop for a DIRECT lookup too** — a phone number pasted into a
   lead's address, or the call sheet? Only the board's search box hops today;
   his sentence was about searching.

### Carried forward, still open

ADR-084's three (prospect logs; the unscoped backup endpoint, now also carrying
every lead's comment text and history; the calendar data already lost to a
pre-today restore, which is unrecoverable). ADR-083's three. ADR-082's six.
ADR-081's six. ADR-080's three. ADR-071's four, less item 1 for the daily report
only. ADR-063's one accepted false negative. The standing hosting issue on
`/api/health`'s `uploads` section (`persistentDirConfigured: false`, 9 referenced
attachments missing) — untouched by this work and unrelated to it.

## 2026-10-08 (later) — the deploy landed, and one crash found on the way

### Deployed and verified

ADR-084 (the per-lead log in the backup) and ADR-085 (the cross-company search
hop) went out together. The proof is in Run 102: the deployed stylesheet is
`2o0ynp067ofgr.css`, **the same content hash the local build produces**, and it
carries the new `.alert-switched` rule — so production is serving the bytes this
tree compiles to. `/api/health`: `ok: true`, `schemaCurrent: true`,
`pendingMigrations: []`. Smoke clean, and the two URLs this batch earns both
refuse an anonymous caller: the board with `?q=` on it redirects to `/login`
before any query runs, and `/api/b-systems/backup?log=0` answers 401 exactly as
the bare endpoint does — the new parameter opened no door.

**A method note worth keeping:** the first deploy poll watched the
alphabetically first eight JS chunk names and said "unchanged" for 28 polls. It
was right — chunk names here barely move — and the conclusion drawn from it
would have been wrong. Asserting that a KNOWN NEW STRING is present in the
deployed asset is the check that cannot give that false negative. Recorded in
Run 102 so the next deploy uses it.

### BUG-022 — a repeated `?q=` 500'd the CRM board

Found while adding ADR-085's third reader of that parameter, not by any symptom.
Next hands a server page `string[]` for a repeated query parameter, both board
bodies did `(params.q ?? "").trim()`, and an array is not nullish — so
`?q=a&q=b` reached `.trim()` on an array and took the board down with a 500. The
filter form cannot produce the shape (one field, `method="get"`), which is why
it had lived.

Fixed with `oneValue()` in `src/lib/crm/company.ts` — the general case of the
array rule `parseCompany` already applies to `?company=`. A repetition reads as
ABSENT rather than as `"a,b"`: guessing which of two values somebody meant is
worse than ignoring both, and it is the answer every other reader of a query
parameter in this app already gives. Both board bodies, the hop and the arrival
notice read through it, and the two `params` interfaces now declare
`string | string[]` so the compiler stops agreeing with the lie.

Five regression cases, including one that asserts the UNGUARDED expression
really does throw `TypeError` — a test that only proved the fixed version works
would not have shown there was a bug.

### Needs founder confirmation — unchanged from the two entries above

ADR-085's two (the hop from the Leads page; a direct phone-number lookup) and
ADR-084's three (prospect logs; the unscoped backup endpoint, now also carrying
every lead's comment text and history; the calendar data already lost to a
pre-today restore, which is unrecoverable).

## 2026-10-16 — ADR-086: undo and redo for the books

**Founder, verbatim:** *"add an undo and redo button for the accounting system"*,
and *"keep the landing pages local just push the undo and redo buttons"*.

Asked two questions that materially changed the build, he chose **one step, then
Redo** (not a full stack) and **only your own actions** — which are exactly
ADR-045's two semantics, so this extends the existing undo rather than inventing
a second one.

### Done

- **Undo and Redo in the head of every accounting page**, covering all 24
  mutating accounting functions: create/edit/delete for income, expenses, roster
  members, loans, treasury movements and targets; the collected/paid/active
  toggles; payroll approval; ad money received and sent; loan repayments; and the
  opening balance. Every one of the 24 **retires the user's outstanding entries
  and then records exactly one inverse** — ADR-045's honesty rule — so the button
  can never offer something older than the last thing that happened.
- **No schema change and no migration.** It reuses `UndoEntry` with `acct_`-prefixed
  kinds, carrying the company and the redo flag in the existing `payload` Json
  column. Forced by a working-tree constraint (see below) and right on the merits:
  ADR-045 already owns the fingerprint discipline, the claim-first race guard, the
  consumed-never-deleted rule and the retire-the-rest rule.
- **The two stacks are isolated.** `pendingUndoFor` and `performUndo` took the
  user's newest entry regardless of kind and then retired *all* of them — so
  without a change the CRM's lead/vault button would have offered an accounting
  entry it cannot apply, and each stack would have silently retired the other.
  `acct_` kinds are now excluded from the CRM's queries and its sweep. Lead and
  vault undo are byte-identical to before, and four mutation checks prove the
  exclusions are load-bearing.
- **The inverse is a list of whole rows**, named by the key that makes each
  unique, with the state it must return to (`null` = must not exist) — so
  applying it is provably a restore, not a replay. Prisma 7 honours an explicit
  `id`, `createdAt` and `updatedAt`, so restores are byte-exact including
  timestamps, which matters because `loadBooks` orders by `createdAt`.
- **The fingerprint is a SHA-256 state hash**, because **six** accounting tables
  have no `updatedAt` (`AcctTarget`, `AcctPayrollPayment`, `AcctSettings`,
  `AcctRosterSegment`, `AcctLoanPayment`, and `AcctMediaEntry` which has only
  `createdAt`). Stronger than ADR-045's check where `updatedAt` exists, honest
  where it does not. Its one blind spot — a net-zero A→B→A edit — is on record.
- **Four holes the hash cannot see are closed explicitly**: naturally-keyed refs
  (the payroll mark is `(member, month)`, not an id), a cascade check that refuses
  to delete a child the entry never recorded, database-level collisions
  (P2002/P2003/P2025 → 409), and ADR-058's single-owner payroll invariant.
- **Refusals carry a machine-readable reason code** (9, closed, defined once and
  imported by both halves), replacing a first version that chose its explanation
  by pattern-matching the server's English message — where a bare `/already/i`
  test also matched the double-payroll guard and would have told a bookkeeper
  "already applied" when nothing had applied at all.
- **The buttons name the action** rather than showing a bare arrow, render
  nothing when neither side has an offer, and keep both halves in place when one
  is live so the Undo→Redo flip happens in the same spot. The quiet half carries
  `aria-disabled` and **stays focusable**, because the real `disabled` attribute
  would drop it from the tab order and hide its explanation from the people who
  need it.
- **One sentence that would have become a lie**: every accounting delete
  confirmation said *"Money records cannot be undone."* It now promises the undo.
  Nothing asserted the old literal — verified three ways before editing.

### Found and fixed on the way: BUG-023

The browser spec written before the push caught a real defect on its first run.
After a keyboard press, focus landed on the half the press had just silenced
while the Redo it had lit up in the same place sat one Tab away — the focus
effect fires twice and the first version disarmed on the first pass, a round trip
before `router.refresh()` delivers the new offers, making its own promised
partner branch unreachable. Fixed by holding the press until the offer actually
changes. This is the entire argument for writing that spec before shipping rather
than after.

### Verified

`npx tsc --noEmit` clean · `npx vitest run` **82 files / 1755 tests passed** ·
`npm run build` exit 0 with both routes in the table · `npx playwright test` on
both accounting specs **20 passed**, `.last-run.json` `{"status":"passed"}` ·
brand tokens 15 passed with zero hardcoded values and all four tokens confirmed
inside all three `[data-brand]` scopes. Ten mutation checks, one of which
(**M10**) found a race guard that could not fail and led to a stronger test.
Full detail in Run 103.

### The push was path-scoped, deliberately

The working tree carries an unrelated unpushed feature (the ByteForce landing
pages, staying local at the founder's instruction) whose changes include **four
tracked shared files**. Git commits whole files, so those four were excluded and
the commit was assembled by explicit path. Each exclusion was verified rather
than assumed:

| Excluded file | What committing it would have done |
|---|---|
| `next.config.ts` | **Broken the production build outright** — it imports `./src/content/landing/offers`, and `src/content/` has zero tracked files |
| `prisma/schema.prisma` | Landing models with no migrations → schema drift → `/api/health` goes `ok: false` |
| `src/lib/services/backup.ts` | References `db.landingLead`, absent from the generated client → runtime crash on export |
| `src/tests/db-reset.ts` | Same missing delegate → breaks the suite |

Because a local build proves nothing about what production receives in that
situation, the commit was additionally checked out into an isolated worktree —
which contains only tracked files, exactly what production gets — and built
there.

### Needs founder confirmation (three)

1. **A write in one company's books quiets the other company's buttons.** One
   pair, one chronological history: after a B-Systems write the last thing he did
   *is* a B-Systems thing, and offering the older ByteForce inverse would offer
   something older than his last action, which ADR-045 forbids. The company
   filter remains the safety wall — an inverse can never be *applied* from the
   wrong company's view.
2. **A non-undoable CRM action also quiets the accounting buttons.**
   `invalidateUndo` was left unscoped on purpose, because its other caller
   replaces a whole company's books and a surviving inverse could restore an old
   row into new books with a fingerprint that still matched. Over-retiring makes
   a button go quiet; under-retiring would be a money bug.
3. **The 10-minute window is inherited from ADR-045.** Money arguably deserves a
   shorter one, not a longer one.

### Carried forward, still open

The landing pages remain LOCAL and uncommitted, with their own open items (the
`font-display: optional` trade, the price-approval gate default, two Arabic
price-clause edits, and the licensing decision on the Lama Sans binaries).
ADR-085's two. ADR-084's three. ADR-083's three. ADR-082's six. ADR-081's six.
ADR-080's three. ADR-071's four. ADR-063's one accepted false negative. The
standing hosting issue on `/api/health`'s `uploads` section
(`persistentDirConfigured: false`, 9 referenced attachments missing) — untouched
by this work and unrelated to it.

**One bookkeeping note:** the landing work's local `next.config.ts` comment cites
ADR-086, which this feature now owns. That file is not committed, so no
contradiction has entered the repo — but it needs renumbering whenever the
landing work is documented.

## 2026-10-25 — ADR-087/088/089: dark mode, import leads, and the Home's numbers

**Founder, verbatim.** On dark mode: *"create an entire dark mode for the entire
system / also research a way to make the system more animated and more modern
looking and have a better UI and UX in general / don't push anything until I
approve here locally first"*. Approving the push, with the import added: *"add
import lead button when I click on it it gives me the option to download the
import template or import the leads actually / after you finish it test it and
them push it along with the dark version"*. Asked how the import should behave,
he answered that imports land **Unassigned** and that a duplicate phone number
is **skipped and reported**: *"Skip it and tell me"*.

On the dashboard: *"we need to upgrade the dashboord and make sure that it
works"*. Asked *"The four dashboard number bugs — ship the fixes with dark mode
and import?"*, he chose *"Yes, ship them in this push"*. **The new dashboard
design is not in this push.** It stays local for his approval.

### Done

- **Dark mode for the whole system (ADR-087).** A System / Light / Dark toggle
  in each app header and on login. `<html data-theme>` is stamped server-side by
  every route-group root layout from an httpOnly `theme` cookie with the locale
  cookie's shape (one year, `SameSite=Lax`, no `Secure` because of plain-http
  LAN access). "system" is resolved purely in CSS, so it cannot flash. One
  writer (`setTheme`), tolerant parsing (`parseTheme`), and nothing in the
  database.
  - Dark token blocks in all three scopes, plus five new semantic tokens in each.
  - **Print is always light**: everything dark sits inside `@media screen`, and
    `PrintLight.tsx` covers the print path.
  - The phone's browser bar goes dark only in dark: light emits no
    `theme-color`, exactly as before.
  - **Brand rules held.** Ink, not white, on ByteForce orange (3.34:1 fails,
    4.89:1 passes). The ByteForce logo sits on a light plate and is never
    recoloured. B-Systems dark is Indigo Deep, and Signal Pink is never a
    surface or body text.
  - **The light theme is unchanged: 0 differences in 2,456,892 compared
    values.**
- **Import leads from Excel (ADR-088).** An "Import leads" menu on each
  company's Leads page with Download template / Import leads.
  - A company-named template with every typing cell formatted as Text, a Type
    dropdown, a skipped example row, and English and Arabic instructions.
  - Phone repairs only where the missing character is certain, each one listed
    by row.
  - Duplicates matched by the WhatsApp rule against all of the company's leads
    (archived, won and lost included), skipped and named. Existing leads are
    never touched, and duplicates are per company.
  - An optional Created date that backdates `createdAt` to the start of that
    Cairo day, while History keeps the real import time.
  - Every lead Unassigned. The whole file runs in one transaction under a
    per-company lock, so "nothing was imported" is a real promise.
  - Every row goes through the existing `createLead`.
  - Who may import: ByteForce `byteforce_staff`; B-Systems `bsystems_admin`
    only.
- **ADR-083 corrected, not rewritten.** Its line that `read-excel-file` is
  "a DEV dependency only … It never ships" **no longer holds**. The package moved
  to `dependencies` because the server now reads uploaded files with it. The
  lockfile changed only flags, with no version and no integrity change. Recorded
  in ADR-088 §10.
- **The Home's numbers (ADR-089): four fixes, filed as three bugs.**
  - **BUG-024:** B-Systems Won value and To be collected read `WonInfo` /
    `Client`, which B-Systems has not written since V2, so every win since
    counted as EGP 0. They now read `WonDeal` and its open milestones, with
    legacy rows kept, and the hint says "Open milestones on won deals".
  - **BUG-025:** Leads per stage omitted Negotiation and Postpone. The cells
    now follow the pipeline config (B-Systems 8, ByteForce 7) and sum to Total
    leads.
  - **BUG-026:** every figure flashed to 0 on load. It now animates only on
    change.
- **IMPLEMENTATION.md:** a note appended that supersedes the 2026-08-10 entry
  "AnimatedValue count-up vs E2E numeric reads" (numbers no longer count up on
  load). The old entry is untouched.

### Verified

Full detail in Run 104. Dark-mode build: vitest **1852 passed**, Playwright
**236 passed**, light-theme audit **0 / 2,456,892**, 188 dark screenshots
reviewed. Import, final code: `tsc` exit 0, vitest **91 files / 1995 tests
passed**, `npm run build` exit 0 with the four import routes (built in a copy,
because his preview serves `D:/CRM/.next`), e2e leads-import **7 passed
(1.8m)**, and four mutation checks that each went red. Home numbers: `tsc` exit
0, metrics.integration **9 passed**, related suites **70 passed**, and the
mutation turned 6 of 9 red. Vitest figures were read from the printed summary,
because this repo's vitest exits 0 on failure.

**The clean-checkout gate is pending; the coordinator fills it in Run 104.**
These are working-tree figures from three points in the build. Recorded gaps:
BUG-026 has no automated test, and there is no browser run of the Home fixes.

### In progress

- **The dashboard redesign**, local only and awaiting his approval. It is the
  answer to the "more animated and more modern looking" half of his dark-mode
  message. **Not in this push.** He has already made three choices for it.
  They are **decided for the next step, not shipped**:
  1. KPI cards compare **"This month vs last"**;
  2. dashboard cards are rounded **20px**;
  3. lead sources are **ranked bars instead of a donut**.
  It also carries the entrance motion for bars and cards that replaces the
  count-up the Home no longer plays on load.
- **The push itself** (dark mode + import + the four number fixes together)
  waits on Run 104's clean-checkout gate.

### Next steps

1. Coordinator: fill in Run 104's clean-checkout gate, then push.
2. After the push, verify the deploy the way Run 103 did, by new routes rather
   than chunk hashes: the four import routes should answer rather than 404.
   `/api/health` should show no pending migrations, since none were added.
3. Founder: review the dashboard redesign locally.
4. Follow-ups recorded and not done:
   - an automated test for `AnimatedValue` (BUG-026);
   - dashboard-audit items A5, A6 and A8 (ADR-089 §5; **not** SPEC §11's A-#s);
   - the demo seed's `WonInfo` on a B-Systems lead;
   - hand-typed `"won"` / `"lost"` / `"new"` in `metrics.ts` and both Homes;
   - the count-up regex ignoring a minus sign;
   - SPEC §6.5 and DESIGN-BRIEF §4.1 still listing six stage cells.
5. When the landing work is documented, renumber its `next.config.ts` comment
   (below).

### Blockers

None. The push waits on the clean-checkout gate, which is a matter of order,
not a blocker.

### Needs founder confirmation

**New this session: thirteen.**

ADR-087 (two):
1. The default theme is **"system"** (follows the phone or computer) rather than
   light, so a dark-set device will show the app dark the first time after this
   push without anyone choosing it.
2. The toggle lives in **each app header and on login**.

ADR-088 (seven):
1. The ByteForce card still reads **"Unassigned (Partner leads)"**, though
   imported leads land there.
2. Imports send **no per-lead "needs an owner" notification**, because a big
   file would spam.
3. Imported numbers are **stored normalised and need 7–15 digits**, while the
   Add-lead form stores any 1–50 characters as typed.
4. A Created date **backdates `Lead.createdAt`**, which SPEC §9/§7.4 never
   anticipated and §11 does not cover. Backdated leads sort into their real
   dates and show **12:00 AM** in the export's Created column.
5. Imported B-Systems leads land **Unassigned (`ownerType: internal`, no
   owner), overriding V2 §2.2**, which puts an admin-added lead in the `admin`
   bucket.
6. **Data entry (ADR-051) can add B-Systems leads by hand but cannot import**,
   because it has no Leads page.
7. The ByteForce template accepts **Company, Position, Industry and
   Requirements** (ADR-083's shared set), which ByteForce's lead detail and
   Add-lead form do not show. Keep or trim.

ADR-089 (four):
1. B-Systems **"To be collected" = open milestone value** plus any pre-V2 Client
   balance, which the hint does not mention. The alternatives: remove the tile
   under B-Systems, keep legacy rows only, or Won value − completed milestone
   value (differs when milestones do not sum to the estimate, which A-11
   allows, or a deal has none yet).
2. **Legacy B-Systems `WonInfo` wins still count** in Won value.
3. **Archived won deals still drop out of Won value** (ADR-043 kept). The
   redesign's D7 recommends counting their money; not changed here.
4. **The count-up no longer plays on page load.** The new design adds entrance
   motion to bars and cards instead.

### Carried forward, still open

ADR-086's three: one company's write quiets the other company's accounting
buttons; a non-undoable CRM action quiets them too (now also true of an import,
ADR-088 §9); the 10-minute window inherited from ADR-045. ADR-085's two.
ADR-084's three. ADR-083's three. ADR-082's six. ADR-081's six. ADR-080's
three. ADR-071's four. ADR-063's one accepted false negative. The standing
hosting issue on `/api/health`'s `uploads` section
(`persistentDirConfigured: false`, 9 referenced attachments missing), untouched
by this work and unrelated to it. The landing pages' own open items (the
`font-display: optional` trade, the price-approval gate default, two Arabic
price-clause edits, and the licensing decision on the Lama Sans binaries).

### Left in the working tree, and the landing bookkeeping

- **The landing pages remain LOCAL and uncommitted**, at the founder's
  instruction, exactly as in ADR-086's push. Among them: `src/app/(landing)/`,
  `src/components/landing/`, `src/app/api/landing/`, the two `landing_*`
  migrations, `LANDING_BRIEF.md` and `e2e/landing.spec.ts`, plus the landing
  edits to shared tracked files. ADR-087's landing sweep tests are conditional on
  the landing folder existing, so their absence from the commit is safe.
- **The renumbering note, now one step further out.** The landing work's local
  `next.config.ts` comment cites **ADR-086** for a font cache header. ADR-086 is
  the books' undo/redo, and **ADR-087, 088 and 089 are now taken too**. When the
  landing work is documented it will need ADR-090 or later, and that comment
  must be renumbered then. The comment is local and uncommitted, so no
  contradiction has entered the repo.
- **The app launcher is also LOCAL, awaiting the founder's approval.** He asked
  for an Odoo-style grid of app icons as the Home after sign-in ("with little
  icons opening each section"). Its 13 new files — `src/app/(home)/apps/`,
  `src/components/launcher/`, `src/lib/launcher/`, `src/lib/i18n/dict/launcher.ts`,
  `src/themes/launcher.css` — are deliberately outside this push, and the
  sign-in redirect and header home icon that would make it the Home are not
  wired yet. It gets its own ADR when he approves it.
- **Landing assets.** `public/favicon.ico` and `public/brand/byteforce/fonts/`
  belong to the landing work and stay local with it.

## 2026-10-25 (later) — ADR-090/091/092: the app launcher, the new Home, the glass sign-in, the import button on the board, and BUG-027

**Founder, verbatim, authorising this push:** *"finish everything and push / also
push the import leads button I don't see it"*.

Earlier, for the three features:

- **Launcher:** *"add import lead button … also I need to change the interface
  alittle bit / it should be something like this [an Odoo-style app grid] / with
  little icons opening each section / accounting / Each CRM byteforce and
  bsystems / vault / to-do / reports +dashboards / Partners and agents group them
  in a icon also"*. Asked where it lives, he chose **"Home after sign-in"**, with
  a home icon in the header to return.
- **Dashboard:** *"we need to upgrade the dashboord and make sure that it works /
  you can use some of these refrences / but we need to make the system more
  modern and more animated and professional looking"*. He chose KPI cards
  **"This month vs last"**, **"Rounded, like the references"** (20px), and
  **"Ranked bars"** for lead sources.
- **Login:** *"upgrade the log in page to something like this / add crazy high
  quailty animations and designs and the glassy effect also I like it / don't add
  sign in with other methods like google or facebook thata's just in the
  reference / after you finish everything do a copmlete round of testing to make
  sure everything works perfectly for a phone interface and a tablet interface
  also"*.

**The landing pages STILL stay local.** He said he would tell us how to
integrate them.

### Done

- **The app launcher is the Home after sign-in (ADR-090).**
  - Sign-in, starting impersonation and ending it all land on `/apps`, a grid of
    at most seven tiles: ByteForce CRM, B-Systems CRM, Accounting, Data Vault,
    To-Do, Reports & Dashboards, Partners & Agents.
  - Each tile is gated by its destination page's own check, imported rather
    than restated, and the integration test renders every tile's destination
    through the real guards for 9 personas and fails on any redirect.
  - Founder 7 tiles; admin blocked from Accounting 5; B-Systems sales, agent or
    partner 3; ByteForce-only 3; data entry 1.
  - `/apps` is outside the proxy, so its page guard is the wall.
  - An "All apps" grid icon is now the first item in the CRM, Accounting and
    Vault headers.
  - The e2e suite's post-sign-in waits now go through the strict `afterSignIn`
    helper. The builder reported 79 waits in 53 spec files; a grep at writing
    time counts 83 call sites in 54 (Run 105 explains the gap).
    `e2e/i18n.spec.ts`'s Arabic sign-in was converted by hand, because the
    script only matched the English click.
- **The new Home (ADR-091).** One dashboard body for the B-Systems admin and
  ByteForce staff, replacing both old Homes.
  - Four period KPIs: the Won hero, New leads, Win rate, Pipeline value (now).
  - Leads per stage carries every remaining SPEC §6.5 figure, plus the agent and
    partner section.
  - A cohort funnel, ranked lead sources, today's tasks with the To-Do's own
    checkbox, Needs you, recent wins, the 6-month win-rate line, the team table
    and an activity feed.
  - Every lead query goes through the To-Do's `leadScopeWhere`.
  - Charts are hand-rolled server SVG/HTML, each with "View as table": **a SPEC
    §2 deviation**, since §2 names "Recharts or simple stat cards". It is
    justified in ADR-091 §7 by bundle size (Recharts 149.9 KB gz against ours at
    ≈1–2 KB client JS) and by rendering without JS.
  - Numbers count only on change (`LiveNumber`, where BUG-026's fix now lives).
  - `--radius-panel` (20px in B-Systems) and `--color-chart-1..3` in all three
    scopes × light/dark/system.
  - `StatCard.tsx` and `AnimatedValue.tsx` deleted.
- **The glass sign-in (ADR-092).** It supersedes DESIGN-APPLICATION-SPEC §2.14.
  - Phones float on the background; from 600px, one frosted card; from 900px,
    the toggles move to the top corners.
  - Both real logos sit unaltered on flat plates in their own brand's
    background colour.
  - No colour literal in the components or `login.css`.
  - Motion is entirely off under reduced motion.
  - A keyboard-reachable password eye named "Show".
  - Same action, same fields, same four errors, same heading, and no other
    sign-in method.
- **The import button is on the CRM board (ADR-088 addendum, in DECISIONS.md
  after ADR-092).** It had shipped in `efb6a24` only on each Leads page; he works
  from the board.
  - `crm/page.tsx` computes `importCompany` with `canImportLeads`, the
    predicate the import route enforces, and both board bodies render
    `LeadsImportMenu` beside Add lead.
  - A sales rep on the B-Systems board gets no button.
  - New e2e case in `e2e/leads-import.spec.ts`.
- **BUG-027 found and fixed: a background prefetch could undo a sign-out or a
  "Back to admin".**
  - The proxy's NextAuth wrapper re-issued the sliding session cookie on every
    request, prefetches included. About 20 prefetches started under the
    impersonated agent landed after "Back to admin" and put the agent's session
    back. A late prefetch could undo a sign-out the same way.
  - Pre-existing; exposed because ADR-090 made the impersonation spec navigate
    after snapping back.
  - `src/proxy.ts` now strips `authjs.session-token` `Set-Cookie` headers from
    background GET fetches (`Sec-Fetch-Dest: empty`: prefetches, RSC client
    navigations, refreshes); page loads and server actions keep the slide.
  - **Needs founder confirmation:** fixed over HTTPS (production) and
    localhost, still open over plain-http LAN, where browsers send no
    `Sec-Fetch-*` — does anyone use the app that way?
  - Regression `e2e/session-prefetch.spec.ts`.
- **The phone and tablet round** the founder asked for is written as
  `e2e/device-sweep.spec.ts`:
  - 4 real device profiles × (light+EN, dark+AR);
  - `/login` and 13 founder screens;
  - no sideways scroll, no console or page error, the h1 on screen, no header
    target under 32px;
  - a screenshot per stop.
  
  It runs in the gate.
- **Follow-ups from the previous entry, now closed:**
  - BUG-026's missing automated test: `e2e/motion.spec.ts`'s first-load test.
  - The count-up ignoring a minus sign: `AnimatedValue` is deleted, and
    `LiveNumber` animates a number, not parsed text.
  - Dashboard-audit A8, Agents counting pending and deactivated accounts: D8,
    now active and approved plus "+N pending".
  - Hand-typed `"won"`/`"lost"`/`"new"` in the two Homes: both pages are
    replaced. A grep of `metrics.ts` finds them only in a type comment.

### Verified

Full detail in Run 105.

- Working tree, before the login patch: vitest **96 files / 2118 tests
  passed**; `tsc` exit 0 after the login patch.
- Dashboard builder's copy: vitest **96 / 2118**, full Playwright **254 passed
  (22.2m), 2 skipped**, Home specs **28 passed (2.8m)**, 48 screenshots with 0
  overflow, 42 first-load frames all showing the server values, brand audit
  PASS.
- Login: vitest **10 files / 246 passed**, `login-glass.spec.ts` **51 passed
  (1.6m), 7 skipped**, existing sign-in specs **20 passed**, layout shift
  0.0000, brand audit PASS on re-audit.
- Launcher: unit **18**, integration **27** (counted in the files).

**The clean-checkout gate is pending; the coordinator fills it in Run 105**:
`tsc`, vitest, build, the FULL Playwright suite on a clean worktree, and the
phone/tablet round. No full run over the final tree exists yet. Vitest figures
are printed summaries, because this repo's vitest exits 0 on failure.

### In progress

- **The push itself**: the launcher, the new Home, the glass sign-in, the board
  import button and BUG-027's fix together. It waits on Run 105's clean-checkout
  gate.
- **Open investigation**: setting `reducedMotion: "reduce"` suite-wide made
  `e2e/zoom.spec.ts`'s case "A5" fail with a 15px shift at 50% zoom, which could
  not be reproduced by hand. Reduced motion is set per spec for now. ("A5" is
  that spec's own label, not SPEC §11 A-5.)

### Next steps

1. **Coordinator:** fill Run 105's clean-checkout gate, then push. Assemble the
   commit by explicit path, as in ADR-086's and ADR-087–089's pushes, because
   the landing work's edits to shared tracked files must stay out (below).
2. **After the push, verify by addresses that did not exist before**, not by
   chunk hashes:
   - anonymous `GET /apps` should go from `404` to a redirect to `/login`;
   - `/login`'s HTML should carry the glass shell;
   - `/api/health` should show no pending migrations, since none were added.
   
   BUG-027's fix cannot be seen anonymously: it needs a session and a
   background (`Sec-Fetch-Dest: empty`) request.
3. **Founder:** confirm the items below.
4. **Recorded and not done:**
   - the `ActivityLog` `[entityType, createdAt]` index (blocked on
     `prisma/schema.prisma` carrying the landing work);
   - Phase B Homes for sales, agents and partners (D9);
   - the seed's B-Systems `WonInfo` demo win;
   - custom range, pipeline snapshots and the 7-day task look-ahead;
   - removing the now-unused `home` (`dict/crm.ts`) and `dash`
     (`dict/internal.ts`) entries;
   - stage-bar tooltips opening at the chart's top corner;
   - B-Systems chart slot 2 (`#D8468B`) being pink-ish;
   - the funnel's undo overcount;
   - the team table possibly listing one sales person twice (ADR-038's deferred
     foreign key);
   - dashboard-audit A5 and A6 (ADR-089 §5) and A15/A16 (accounting, D16);
   - SPEC §6.5 and DESIGN-BRIEF §4.1 still listing six stage cells;
   - the dead login CSS in `neutral.css` and the unused `dict/auth.ts` billboard
     strings (ADR-092 §10);
   - the ByteForce `logoMark`, still pending from the founder (A-13);
   - the launcher's Arabic Reports descriptions saying «ما زال قيد التحصيل»
     beside D17's المطلوب تحصيله;
   - BUG-027's known limit: a JWT issued before a sign-out stays valid until
     its expiry;
   - the zoom "A5" investigation above.
5. **Two stale code comments** — both since corrected by the coordinator in
   the same push (recorded as they were found):
   - `src/components/launcher/LauncherHomeLink.tsx` still says "BUILT, NOT YET
     WIRED", but it is mounted in all three headers;
   - `src/components/login/LoginGlass.tsx`'s header says each account "lands
     where its roles point", but it now lands on `/apps`. The login page's own
     comment is already correct.
6. **When the landing work is documented, renumber its `next.config.ts`
   comment.** It cites ADR-086 for a font cache header, and **ADR-086 through
   ADR-092 are now all taken**, so it needs **ADR-093 or later**.

### Blockers

None. The push waits on the clean-checkout gate, which is a matter of order,
not a blocker.

### Needs founder confirmation

**New this session: twenty-two.**

ADR-090, the launcher (five):
1. **The tile order** puts the two CRMs first (ByteForce, B-Systems, Accounting,
   Vault, To-Do, Reports, Partners & Agents). His message named Accounting
   first.
2. **Data entry gets a one-tile grid** rather than going straight to its entry
   page.
3. **"One report means straight to it":** a sales rep's Reports tile opens his
   daily report directly.
4. **Starting and ending impersonation land on the grid** too.
5. **A grid icon, not a house**, for "All apps", because the CRM menu already
   has a "Home".

ADR-091, the new Home (fourteen; every D-item applied from a recommendation
rather than chosen by him):
1. **D2:** KPI numerals in Inter 700, tabular.
2. **D3:** the hero card on Systems Indigo.
3. **D6:** B-Systems shows **"Milestones outstanding"**, which still includes
   legacy Client balances. This continues ADR-089 item 1.
4. **D8:** Agents counts active and approved accounts, with "+N pending".
5. **D10:** no cash collected on the CRM Home; it says "Booked value · not cash
   collected".
6. **D11:** This month is the default, and the company switch keeps the range.
7. **D11b:** time axes run left to right in Arabic.
8. **D12:** draw once, count on change, refresh on return. This continues
   ADR-089 item 4.
9. **D13:** the funnel is a cohort, "got at least this far", with archived
   leads excluded.
10. **D14:** Postpone stays inside Pipeline value, shown as a parked share.
11. **D15:** B-Systems wins are dated by `WonDeal.createdAt`, not the contract
    date.
12. **D17:** one Arabic wording per metric: قيمة الصفقات الجارية for Pipeline
    value, المطلوب تحصيله for To be collected.
13. **D18:** tiles stop lifting on hover app-wide (the Vault, the daily report,
    the import result, the accounting sub-pages).
14. **D19:** the ByteForce Home wears the B-Systems skin.

Untouched and still his: D7 (archived won deals' money; ADR-089 item 3), D7b
(ByteForce money from `Client`), D9 (Homes for sales, agents and partners), D16
(the accounting dashboard and its A15/A16).

ADR-092, the sign-in (three):
1. **"Remember me" is left out.** Building it means a flag through the
   credentials provider, a per-session expiry, a session-only versus long-lived
   cookie, and two lengths to choose.
2. **"Forgot password?" is left out.** Building it means a delivery channel
   (email, or SMS/WhatsApp for phone-only accounts), a reset-token table and
   migration, a `/reset` page, rate limiting, and hashed, expiring tokens. The
   no-build alternative is the line "Forgot your password? Ask your admin."
3. **Keep "One door, every account."** rather than the reference's "Welcome
   back".

### Carried forward, still open

- **ADR-089's four:**
  1. B-Systems To be collected = open milestones plus legacy Client balance,
     now labelled "Milestones outstanding" (D6 above).
  2. Legacy B-Systems `WonInfo` wins still count, now also in the period
     figures and Recent wins (ADR-091 §3).
  3. Archived won deals still drop out of Won value (D7).
  4. The count-up no longer plays on load (now D12 above).
- **ADR-088's seven**, unchanged by the board button: the "Unassigned (Partner
  leads)" card name; no per-lead owner notification; normalised 7–15-digit
  numbers; the backdated `createdAt`, which also places an imported lead in its
  backdated period on the Home's New leads (ADR-091 §3); imported B-Systems
  leads Unassigned, overriding V2 §2.2; data entry cannot import; the ByteForce
  template's four extra columns.
- **ADR-087's two:** "system" as the default theme; where the toggle lives. On
  the sign-in page it is now an icon-only toggle in the top corner from 900px.
- **ADR-086's three.** ADR-085's two. ADR-084's three. ADR-083's three.
  ADR-082's six. ADR-081's six. ADR-080's three. ADR-071's four. ADR-063's one
  accepted false negative.
- **The standing hosting issue** on `/api/health`'s `uploads` section
  (`persistentDirConfigured: false`, 9 referenced attachments missing),
  untouched by this work and unrelated to it.
- **The landing pages' own open items:** the `font-display: optional` trade, the
  price-approval gate default, two Arabic price-clause edits, and the licensing
  decision on the Lama Sans binaries.

### Left in the working tree, and the landing bookkeeping

- **The landing pages remain LOCAL and uncommitted**, at the founder's
  instruction, repeated for this push: they stay local until he says how to
  integrate them. Among them:
  - `src/app/(landing)/`, `src/components/landing/`, `src/app/api/landing/`;
  - the two `landing_*` migrations, `LANDING_BRIEF.md`, `e2e/landing.spec.ts`;
  - `public/favicon.ico` and `public/brand/byteforce/fonts/`;
  - the landing edits to shared tracked files. As recorded on 2026-10-16 those
    are `next.config.ts`, `prisma/schema.prisma`, `src/lib/services/backup.ts`
    and `src/tests/db-reset.ts`.
  
  `prisma/schema.prisma` carrying the landing work is also why ADR-091's
  `ActivityLog` index was deferred.
- **The renumbering note moves again:** the landing work's local `next.config.ts`
  comment cites ADR-086, and with ADR-090, 091 and 092 now taken it **needs
  ADR-093 or later**. It is local and uncommitted, so no contradiction has
  entered the repo.
- **The app launcher is no longer local.** The previous entry recorded it as
  awaiting approval; it ships in this push as ADR-090.

## 2026-10-26 — ADR-093/094/095: the glass frame, light and dark only, and one way to each page (local, awaiting the founder's preview)

**Founder, verbatim:**

- *"the log in page is very nicely animated and designed the rest of the system
  is still not"*. Asked how far the glass should go, he chose **"Glass frame,
  solid data"**. Asked push or preview, he chose **"Preview locally first"**.
- *"remove the system theme option"*.
- *"there is multiple ways to get to each page there should be one way each for
  each page to get to"*. His four answers: **"Two CRM icons, no switch"**;
  dashboards **"Only in Reports & Dashboards"**; accounting reports **"Inside
  Accounting only"**; shortcut links **"Remove them"** (links to a specific
  record stay).

**Everything in this entry is LOCAL and NOT PUSHED.** It is uncommitted in the
D:/CRM working tree, and the founder previews it before any push.

### Done

- **The glass frame and motion (ADR-093).**
  - **Tokens:** ten new colour tokens (light + dark) and nine invariant ones in
    all three scope files, mapped for Tailwind in `globals.css`.
  - **Two new sheets,** `src/themes/glass.css` and `src/themes/motion.css`,
    imported after `design-system.css` in all four app root layouts. The
    frame's motion moved out of `design-system.css` and runs only without
    reduced motion.
  - **New components:** `AppGround`, `SwitchIndicator`, `usePresence`, and
    `RoutePending` + `RouteSkeleton` + `LoadingLabel`.
  - **What gets glass:**
    - sticky glass headers, with B-Systems' kept Indigo at 88% and the first
      248px under the logos solid;
    - the phone menu, the bell and the import menu on glass;
    - dialogs with a frosted backdrop and a 6px glass frame around the solid
      form (no dialog component changed);
    - frosted toasts and the undo pill; a glass filter panel.
  - **Buttons** get gloss, glow and press, except ByteForce, which gets no
    gloss and Ink on orange. B-Systems pink buttons carry Indigo Deep text in
    light.
  - **Also new:** the sign-in's focus glow on inputs, a page-head entrance, and
    the ambient glow behind every screen. The launcher, Reports, `/no-access`
    and `/portal` are brought to sign-in level.
  - **`loading.tsx` rejected and recorded as a decision** (ADR-093 §5). It
    broke the JavaScript-off paint and two other specs. `RoutePending` shows the
    skeleton after 120 ms on a click instead, and a vitest guard fails if a
    `loading.tsx` appears.
- **Light and dark only (ADR-094, amends ADR-087).**
  - `Theme` is `"light" | "dark"`, default light. A stored `system` cookie reads
    as light, and the browser bar has no system case.
  - The toggle shows Light · Dark. `shell.themeSystem` is kept, unused.
  - Every `data-theme="system"` block is gone from the token files,
    `design-system.css`, `login.css` and `glass.css`. No landing file was
    touched.
  - Six vitest suites and the e2e now fail if System returns.
  - Leftover on purpose: the standalone "file missing" page in
    `src/app/api/files/[id]` still follows the OS for anyone not on Dark.
- **One way to each page (ADR-095).**
  - The launcher is the only way between apps, and each app's menu the only way
    to its pages. The menus are trimmed per role (table in ADR-095 §1).
  - The header names the app in words. The To-Do has ByteForce · B-Systems
    tabs.
  - **Deleted:** `EntitySwitch` (all three copies), `CompanySwitch` and
    `switch-target.ts` (+ test).
  - **Removed:** the logo links; the menu items that duplicated a launcher app;
    the three accounting entries on Reports; every dashboard shortcut; the back
    links.
  - "View in Partners directory" stays, because it links to a record.
  - `crmHomeFor` and `landingFor` now land on the board.
  - Permissions are unchanged, confirmed by spec-guardian.
  - New guard: `src/lib/launcher/one-way.test.ts`.
  - The coordinator added **"Amended by ADR-095"** notes to SPEC.md §5.8, §6 and
    §7.1 (lines 194, 204, 318, verified).
- **Docs written in this entry's round:**
  - ADR-093, ADR-094 and ADR-095 in `DECISIONS.md`;
  - Run 106 in `TESTING.md`;
  - the 26 October entry in `CHANGELOG.md`, marked not live.

### Verified

Full detail in Run 106. Every figure is from an agent's own final run:

- **Foundation (ADR-093/094):** `tsc` 0; vitest **98 files / 2263 passed, 1
  skipped**; full Playwright **334 passed (34.9m), 9 skipped**, after its first
  full run's 12 failures were fixed.
- **Navigation (ADR-095):** `tsc` 0; vitest **98 files / 2321 passed, 1
  skipped**; full Playwright **339 passed (34.5m), 9 skipped**. A CSS ordering
  bug (a 5–26px sideways scroll at 320/601px) was found and fixed.
- **Brand audits:** both failed first and were fixed.

**No run over the final tree and no clean-checkout gate**, because the body
polish is still changing the tree and nothing is being pushed. Vitest figures
are printed summaries (this repo's vitest exits 0 on failure).

### In progress

- **The CRM and Accounting/Vault body polish (two agents running); then a local
  preview with demo data.**

### Next steps

1. Finish the two body-polish passes, then run tsc, the full vitest and the
   full Playwright over the combined tree, and record them as a new Run.
2. **Local preview with demo data** for the founder: glass and motion, Light ·
   Dark, and the new menus, on a phone and a computer.
3. **Push only on his approval**, assembled by explicit path as in Run 105,
   because the landing work's edits to shared tracked files must stay out. Then
   run a clean-checkout gate, and after the push verify by an address or
   behaviour that did not exist before.
4. **The `byteforce-brand` skill** (`.claude/skills/byteforce-brand/SKILL.md`
   line 33) still says "orange on white text". The skill owner should update it
   once the founder confirms Ink on orange (ADR-093 item 1). The docs-keeper
   does not edit skills.
5. **Written to IMPLEMENTATION.md** as "Three gotchas from the glass and motion
   pass (2026-10-26, ADR-093)":
   - a `loading.tsx` streams every page load, so use `RoutePending`;
   - a scaling pop-up measures under its real size mid-entrance, so pop-ups
     never scale;
   - a `backdrop-filter` on the header makes it the containing block of the
     fixed phone menu, so the frost lives on a `::before`.

   **The `loading.tsx` guard was widened the same day.** It first checked only
   eight hand-picked directories; it now walks every folder under `src/app`
   (the landing excepted), proven by planting a `loading.tsx` in
   `(vault)/vault/tasks` — a folder the old list missed — which failed it.
6. **The previous entry's "Recorded and not done" list stands.** The zoom "A5"
   reduced-motion investigation was not revisited.
7. **When the landing work is documented, renumber its `next.config.ts`
   comment.** It cites ADR-086 for a font cache header, and **ADR-086 through
   ADR-095 are now all taken**, so it needs **ADR-096 or later**.

### Blockers

None. The push waits on the founder's preview by his choice; that is not a
blocker.

### Needs founder confirmation

**New this session: twelve.**

ADR-093, the glass frame (five):
1. ByteForce frame controls carry **Ink on orange with no gloss**. Page bodies
   still use the white-text token.
2. B-Systems pink buttons carry **Indigo Deep text in light** (white on pink is
   3.12:1).
3. The **light-mode glow is very faint**, so muted text stays readable.
4. **The header is now sticky.** The call sheet's sticky block sits below it.
5. Dialogs, menus and toasts **animate in**; **only the phone menu and the bell
   animate out**.

ADR-094, light and dark only (one):
1. The standalone **"file missing" page** still follows the device for anyone
   not on Dark. Should it be pinned light?

ADR-095, one way to each page (six):
1. **Statement To-Do rows open the statement document**, which costs the admin
   a click to mark payments on the list.
2. **"ByteForce CRM" beside the B-Systems mark** (ADR-067's skin;
   brand-auditor advisory).
3. **To-Do tab order ByteForce · B-Systems**, while the tile opens B-Systems
   first.
4. **Some landings still point at a dashboard:** wrong-company bounces land on
   that company's dashboard, and push notifications without a lead open
   `/b-systems`.
5. **Page titles:** "To-Do"; the dashboard and the daily report end with "—
   Reports & Dashboards".
6. **The header logos are no longer links.** This reverses the founder's own
   fix in Entry 019 (*"when I click on the logo it takes me to home"*). The "All
   apps" icon is the one way back.

Also open, for the founder or the skill owner: the `byteforce-brand` skill's
"orange on white text" (Next steps 4).

**Resolved this session:** ADR-087 item 1, "system" as the default theme. The
founder removed the option and the default is light (ADR-094).

### Carried forward, still open

- **ADR-090's five.** Item 5, the grid icon rather than a house, stays open. But
  the reason ADR-090 §3 gave for it ("the CRM menu already has a 'Home'") no
  longer holds: Home left the CRM menus (ADR-095 §8).
- **ADR-091's fourteen.** D11's second half, "the company switch keeps the
  range", has no switch left to act on, because `switch-target.ts` is deleted.
  Its first half, This month by default, stands. D19, the ByteForce Home in the
  B-Systems skin, is unchanged. Untouched and still his: D7, D7b, D9, D16.
- **ADR-092's three:** Remember me; Forgot password; the heading.
- **BUG-027's question:** the fix holds over HTTPS and localhost but not over
  plain-http LAN. Does anyone use the app that way?
- **ADR-089's four.** ADR-088's seven.
- **ADR-087's one remaining:** where the toggle lives. It now offers Light ·
  Dark only.
- **ADR-086's three.** ADR-085's two. ADR-084's three. ADR-083's three.
  ADR-082's six. ADR-081's six. ADR-080's three. ADR-071's four. ADR-063's one
  accepted false negative.
- **ADR-081 §7's "the switch reorders the day" has no switch any more**
  (ADR-095 §8). This is a note, not a new question.
- **The standing hosting issue** on `/api/health`'s `uploads` section
  (`persistentDirConfigured: false`, 9 referenced attachments missing). It is
  untouched by this work.
- **The landing pages' own open items:** the `font-display: optional` trade,
  the price-approval gate default, two Arabic price-clause edits, and the
  licensing decision on the Lama Sans binaries.

### Left in the working tree, and the landing bookkeeping

- **ADR-093/094/095 are uncommitted in the working tree**, awaiting the
  founder's preview. They include:
  - the token files, `globals.css`, the four root layouts, the three shell
    layouts, `glass.css`, `motion.css` and the new shared components;
  - `src/lib/crm/nav.ts`, `src/lib/launcher/` (with `menus.ts` and
    `one-way.test.ts`);
  - the deletions (`EntitySwitch`, `CompanySwitch`, `switch-target.ts` and its
    test);
  - the e2e changes listed in Run 106.

  The two body-polish agents are still adding to it.
- **The landing pages remain LOCAL and uncommitted**, as before. They include
  `src/app/(landing)/`, `src/components/landing/`, `src/app/api/landing/`, the
  two `landing_*` migrations, `LANDING_BRIEF.md`, `e2e/landing.spec.ts`,
  `public/favicon.ico`, `public/brand/byteforce/fonts/`, and the landing edits
  to the shared tracked files `next.config.ts`, `prisma/schema.prisma`,
  `src/lib/services/backup.ts` and `src/tests/db-reset.ts`. **No landing file
  was touched by ADR-094's theme sweep.**
- **The renumbering note moves again:** the landing work's local
  `next.config.ts` comment cites ADR-086, and with ADR-093, 094 and 095 now
  taken it **needs ADR-096 or later**. It is local and uncommitted, so no
  contradiction has entered the repo.

## 2026-10-26 (later) — ADR-096/097: the meeting form asks for the meeting; every screen moves like the sign-in — shipping with ADR-093–095

**Founder, verbatim (as relayed by the coordinator):**

- **On the push:** *"after you finish push everything"*, and *"after you
  fnisih everything push everything but the landing pages as I said"*.
- **On the meeting form**, with a screenshot of the board's drop window
  (*"NEW→MEETING SETTING … Complete this stage's details to confirm the move —
  cancel reverts it. ☐ Arranged?"*):
  - *"شيل الخطوة دي ملهاش اي معنى خش في المعاد علطول"*: remove this step, it
    means nothing, go straight to the appointment.
  - *"و شيل برضو ال technical support"*: and also remove the technical
    support.

**What changed since the previous entry.** That entry (2026-10-26) says the
glass and one-way work is LOCAL, awaiting a preview. That is no longer the
plan. **ADR-093, 094, 095, 096 and 097 now ship together in one push**, and
**the landing pages stay local.** The previous entry, ADR-093–095's "LOCAL, not
pushed" status lines, Run 106's "LOCAL" verdict and the CHANGELOG's "not live
yet" heading are not rewritten. This entry overtakes them.

### Done

- **The meeting form asks for the meeting (ADR-096).**
  - **ByteForce:** `MeetingFields()` takes no props. Date, time and mode are
    always shown and required, and With is always shown. The Technical support
    input and its rep datalist are gone. `meetingFromForm` always sends
    `arranged: true` and no `technicalSupport`. Both callers are updated: the
    lead page, whose reschedule no longer toggles arranged, and the board's
    drop window.
  - **B-Systems internal roles (admin, sales):** no "Arranged?" checkbox;
    `meetingPayload` sends `arranged: light ? agreed : true`. Technical support
    is gone for everyone.
  - **Agents and partners:** their own flow is kept, with V2 §3's *"Did you
    agree with the client on a time?"* (where "no" is a proposed slot) and
    *"Do you need a technical colleague with you?"*.
  - **The dead `groupForms.tsx` form** lost its Technical support input.
  - **Unchanged:** the server, the schema and the stored data.
    `meetingSchema` still accepts `arranged: false` and `technicalSupport`;
    `Meeting.technicalSupport` stays; GroupHistory still shows a value stored
    on older meetings. The Partners & Agents pipeline already sent
    `arranged: true`.
  - **SPEC.md:** the coordinator added an "Amended by ADR-096" note after the
    Meeting setting table (line 245) and corrected the Today-chip sentence
    (line 280). Both were verified at writing time.
- **Every screen moves like the sign-in (ADR-097).**
  - **The CRM:** new `src/themes/crm.css`, `BoardMotion` and `Meter`.
    - The boards' columns rise in, and wells light in their stage colour. A
      held card springs, tilts with the reading direction and settles. Counts
      pop only on change.
    - **The keyboard drag now works:** Space lifts, the arrow keys move column
      to column, Space drops into the same stage form, and Escape cancels.
    - Rows and lead details are edged in their stage colour.
    - **The To-Do ticks at once** (it reverts on failure). It has an x/y
      progress bar and a 44px checkbox on touch.
    - The Calendar, the daily report, the won deal's milestone bar, the empty
      states and the chat all move.
  - **Accounting and the Vault:** new `src/themes/modules.css`, `module-ui.tsx`
    and `module-art.tsx`.
    - Sections and cards are dealt in, and charts draw once. Numbers count only
      on change (`LiveNumber`).
    - Rows glow when added, flash when edited, slide out when deleted, and stay
      put when a write fails.
    - Groups fold, and the imports have a three-step rail.
    - **The Vault's filters update without a reload** (`next/form`) and still
      work without JavaScript.
    - No figure, formula or EGP formatting changed.
  - **Brand audit:** the ByteForce accounting hero now runs violet→orange in
    English, so its white words sit on violet (reversing ADR-054's SPA look).
    Under ByteForce, the Edit button, the resting ✓ and ⇄ are link violet.
    There is no sheen on ByteForce.
  - **Five shipped defects fixed on the way**, logged as **BUG-028 to
    BUG-032**:
    - done tasks were never struck through;
    - the Calendar sat 26px further in;
    - the won deal scrolled sideways by 32px at 390px;
    - the Ready-to-close contrast;
    - the chat tail and the milestone arrow did not mirror in Arabic.
- **Docs written in this entry's round:**
  - ADR-096 and ADR-097 in `DECISIONS.md`;
  - BUG-028 to BUG-032 in `BUGS.md`;
  - Run 107 in `TESTING.md`, with the gate line left for the coordinator;
  - this entry;
  - the 26 October second update in `CHANGELOG.md`.

### Verified (by the agents; the gate is the authority)

Full detail in Run 107. Vitest figures are printed summaries, because this
repo's vitest exits 0 on failure.

- **ADR-096, targeted:** vitest **28 files / 759 passed**; `tsc` 0.
- **CRM bodies:** `tsc` 0.
  - Vitest, final run: **2361 passed, 1 failed (2362) in 101 files**. The one
    failure was the Accounting agent's `modules-css` test, still in progress.
    The earlier run: **2356 / 2356 in 100 files**.
  - Full Playwright: run 1 **339 passed (35.9m), 9 skipped**. Run 2 had **2
    failed**:
    - `accounting.spec.ts:114`, a colour 230 vs 231 under the parallel edits;
      it passes in run 1 and on repeat;
    - `qa-sweep.spec.ts:185`, a phone-menu segment at 43.99998px mid-slide; the
      spec now waits for the menu to open, 5/5.
- **Accounting/Vault bodies:** `tsc` 0; vitest **2364 passed, 1 skipped (2365)
  in 102 files**; full Playwright **339 passed (35.4m), 9 skipped**, device
  sweep included.
  - 192 screenshots with 0 overflow and no console errors.
  - At 320px, over 22 module URLs in both languages: 0 overflow and no target
    under 44px.
- **Not yet run:** the coordinator's clean-checkout gate (Run 107's last line).

### In progress

- **The coordinator's clean-checkout gate and the push** of ADR-093–097,
  without the landing work.

### Next steps

1. **Run the clean-checkout gate and fill in Run 107's placeholder line.**
   - Assemble the push by explicit path, as in Run 105.
   - The landing work must stay out, including its edits to the shared tracked
     files `next.config.ts`, `prisma/schema.prisma`,
     `src/lib/services/backup.ts` and `src/tests/db-reset.ts`. ADR-093–097 have
     no schema change.
2. **After the push, verify by something that did not exist before.** This
   push adds no new route, so a 404→401 probe is not available. A suggestion,
   not yet done: anonymous `/login` HTML should offer a two-segment theme
   toggle (Light · Dark) instead of three, and the served CSS should contain
   the new sheets' class names.
3. **The `byteforce-brand` skill** (line 33) still says "orange on white text".
   The skill owner should update it once the founder confirms ADR-093 item 1.
   The docs-keeper does not edit skills.
4. **Tidy-ups recorded, none blocking:**
   - the unused `reps` props on `LeadEventPanel`, `InternalBoard` and
     `MeetingFieldsV2`;
   - the dead meeting form in `groupForms.tsx`, which still carries
     "Arranged?";
   - the boards' drop window is not `role="dialog"`;
   - a computed-style regression for BUG-028, and tests for BUG-029–032;
   - Vault Archive rows leave without the slide-out.
5. **The landing work's `next.config.ts` comment** cites ADR-086 for a font
   cache header. With ADR-096 and 097 now taken, it **needs ADR-098 or later**
   when the landing work is documented.
6. **The "Recorded and not done" list** in the 2026-10-25 (later) entry stands.
   The zoom "A5" reduced-motion investigation was not revisited.

### Blockers

None.

### Needs founder confirmation

**New this session: eleven.**

ADR-096, the meeting form (one):
1. **The agents' and partners' own questions**, *"Did you agree with the
   client on a time?"* and *"Do you need a technical colleague with you?"*:
   should they go too? They are kept because they are a different flow.

ADR-097, the bodies (ten):
1. **The ByteForce accounting hero runs violet→orange in English**, so its
   white words sit on violet. This reverses the SPA look ADR-054 kept. The
   target meter still runs orange→violet.
2. **The B-Systems hero's words in Arabic** sit near the pink exit at about
   3.4–4.3:1. This was already the case. The 135° is kept per SPEC §4.3;
   mirroring is a one-line change, and the two portal heroes would need the
   same decision.
3. **Under ByteForce, the Edit button, the resting ✓ and ⇄ are link violet**,
   not orange text (orange was 3.3:1).
4. **No sheen on ByteForce.**
5. **The keyboard drag** on the boards (new behaviour).
6. **The To-Do's optimistic tick.**
7. **Done tasks struck through** (BUG-028).
8. **The Calendar re-aligned** (BUG-029).
9. **"Mark ready to close" restyled** (BUG-031).
10. **The Vault's filters without a reload.**

**Carried from the previous entry, unresolved: twelve.**

ADR-093, the glass frame (five):
1. ByteForce frame controls carry **Ink on orange, with no gloss**.
2. B-Systems pink buttons carry **Indigo Deep text in light**.
3. The **light-mode glow is very faint**.
4. **The header is sticky.**
5. **Only the phone menu and the bell animate out.**

ADR-094 (one):
1. The standalone **"file missing" page** still follows the device. Should it
   be pinned light?

ADR-095 (six):
1. Statement To-Do rows open the statement document.
2. "ByteForce CRM" beside the B-Systems mark.
3. The To-Do tab order.
4. Some landings still point at a dashboard.
5. Page titles.
6. **The header logos are no longer links.** This conflicts with the founder's
   own fix in **PROGRESS Entry 019** (*"when I click on the logo it takes me
   to home"*), and the conflict **stays open**.

Also open, for the founder or the skill owner: the `byteforce-brand` skill's
"orange on white text" (Next steps 3).

**Resolved this session:** none of the open questions. The push instruction
settles *when* ADR-093–095 ship; it answers none of their questions.

### Carried forward, still open

Unchanged from the previous entry:

- **ADR-090's five.** Item 5's stated reason is gone (ADR-095 §8).
- **ADR-091's fourteen.** D11's second half has no switch left to act on.
- **ADR-092's three.**
- **BUG-027's plain-http LAN question.**
- **ADR-089's four. ADR-088's seven.**
- **ADR-087's one remaining:** where the toggle lives.
- **ADR-086's three. ADR-085's two. ADR-084's three. ADR-083's three.
  ADR-082's six. ADR-081's six. ADR-080's three. ADR-071's four.** ADR-063's
  one accepted false negative.
- **The standing hosting issue** on `/api/health`'s `uploads` section.
- **The landing pages' own open items:** the `font-display: optional` trade,
  the price-approval gate default, two Arabic price-clause edits, and the Lama
  Sans licensing decision.

### Left in the working tree, and the landing bookkeeping

- **ADR-093–097 are uncommitted in the working tree and ship in this push.**
  Beyond the paths listed in the previous entry, this includes:
  - `src/themes/crm.css`, `src/themes/crm.test.ts`, `src/themes/modules.css`;
  - `src/components/shared/BoardMotion.tsx` and its test,
    `src/components/shared/Meter.tsx`;
  - `src/components/accounting/module-ui.tsx`, `module-art.tsx` and
    `modules-css.test.ts`;
  - `src/components/internal/meeting-form.test.ts`;
  - the edits across the CRM, Accounting and Vault components and pages;
  - the e2e edits listed in Run 106 and Run 107.
- **The landing pages remain LOCAL and uncommitted**, at the founder's
  instruction (*"push everything but the landing pages as I said"*). They
  include:
  - `src/app/(landing)/`, `src/components/landing/` and `src/app/api/landing/`;
  - the two `landing_*` migrations, `LANDING_BRIEF.md` and
    `e2e/landing.spec.ts`;
  - `public/favicon.ico` and `public/brand/byteforce/fonts/`;
  - the landing edits to the shared tracked files `next.config.ts`,
    `prisma/schema.prisma`, `src/lib/services/backup.ts` and
    `src/tests/db-reset.ts`.
- **The renumbering note moves again:** the landing work's local
  `next.config.ts` comment cites ADR-086. With ADR-096 and 097 now taken, it
  **needs ADR-098 or later**. It is local and uncommitted, so no contradiction
  has entered the repo.

## 2026-11-08 — ADR-098–102: assigned leads only, ByteForce leads owned by accounts, the follow-up hand-over, the ownership backfill, and the Users app

**Founder, verbatim:** *"Currently, all the unassigned leads are seen by
everyone. I want them just to be seen by the admin. And whenever I assign a lead
for a new user, a new sales especially the internal sales, they can see the lead
then. They don't see the entire leads which is unassigned or whatever, just
assigning for them. And also when I log a follow-up, I should be able to assign
it to somebody so the have that follow-up in their follow-up column. Even if
they are not assigned the lead from the first or from the beginning, I can like
redirect the lead for them for follow-up. Through the system. Also the apps
whenever I open the home page should use or have individual users tab not put
the users inside B-System CRM, just separate it entirely into like an app or an
icon in the home page."*

His three answers:
1. On follow-up assignment: **"The lead moves to them"**.
2. On ByteForce: **"Both companies now"**.
3. On the leads nobody owns today: **"Give them to whoever added them"**.

**Built and tested, not yet pushed.** The work is uncommitted in the D:/CRM
working tree. It ships in the next push, after the clean-worktree gate.

### Done

- **Assigned leads only (ADR-098).**
  - **The rule:** the company admin sees every lead, unassigned included, and
    everyone else who works leads sees only the leads he owns. It holds in both
    companies and on every surface, enforced on the server.
  - **ByteForce's admin** is an account holding `byteforce_staff` and
    `bsystems_admin`. Today that is the founder.
  - **One predicate family**, in the new `src/lib/auth/lead-scope.ts`:
    `COMPANY_ADMIN_ROLES`, `isCompanyAdmin`, `companyAdminUserWhere`,
    `leadScopeFor`, `scopeOwnerWhere` and `scopeReaches`.
  - **The guards:** `requireLeadAccess`, plus the new `requireCompanyAdmin` and
    `requireBrandLeadAccess` (staff → brand 404 → scope).
  - **Sales' internal-bucket scope collapsed into "own".**
  - **Company admin only:** the ByteForce dashboard, and exports and imports in
    both companies. ByteForce Clients are scoped to the viewer's own leads.
  - **Creation:** sales and ByteForce teammates own what they add. The ByteForce
    admin gets an Owner picker. Data entry and imports still land unassigned.
- **ByteForce leads are owned by staff accounts (ADR-099).**
  - **A new route, `POST /api/byteforce/leads/[id]/assign`**, for the ByteForce
    admin only.
  - **One assignment path for both companies:** `resolveAssignee`,
    `writeOwnerChange` and `assignLeadOwner(…, brand)`.
  - **The Leads page:** owner cards plus Unassigned for the admin, "My leads"
    for a teammate. The owner pages keep `/b-systems/leads/rep/[repId]`.
  - **"Add rep" is gone**, and both `/reps` endpoints are admin-only.
  - **The lead detail shows the Owner**, with Assign. To-Do rows get Assign and
    Take it.
  - **Rep cards and `salesRepId` are history.** The export keeps "Sales rep"
    beside Owner.
  - **ByteForce proposal edit stays refused** for everyone (ADR-078).
- **"Hand this follow-up to" (ADR-100).**
  - **The company admin only**, on every move that records a follow-up. Anyone
    else gets a 403.
  - **The follow-up and the new owner are written in one transaction**, with
    the assignee re-checked inside it, an `assigned` history row and a
    notification.
  - **Undo gives the lead back.** No schema change.
- **The ownership backfill (ADR-101).**
  - `prisma/migrations/20261108120000_assigned_leads_only/migration.sql`, SQL
    only. It touches only leads with no owner, and it is idempotent.
  - **Each changed lead gets one `backfill_owner` history row**, with a derived
    id. `updatedAt` is not bumped.
  - **Tested by executing the file's own SQL.**
- **The Users app (ADR-102).**
  - **A launcher tile after Partners & Agents**, for the B-Systems admin only.
  - It opens `/b-systems/users` with its own "Users" header and no menu.
  - **Users is removed from the B-Systems CRM menu.**
- **The seed:**
  - Sara owns Cairo Fresh Foods, Textiles, Logistics and Medical Group
    (ByteForce), and Omar owns the Delta equivalents (B-Systems);
  - Grand Hotels and Motors stay unassigned in both companies;
  - Sara now lands on her board. Journey 1 runs as the founder, and journey 2
    uses the founder plus Sara.
- **Files** (the implementing agent's list):
  - **New:**
    - `src/lib/auth/lead-scope.ts` and its test;
    - `src/lib/services/assignees.ts`;
    - `src/components/shared/AssignToField.tsx`;
    - `src/lib/i18n/dict/owners.ts`;
    - `src/app/api/byteforce/leads/[id]/assign/route.ts`;
    - the migration folder above;
    - `src/lib/services/assigned-only.integration.test.ts` and
      `assigned-leads-backfill.integration.test.ts`;
    - `e2e/follow-up-handover.spec.ts`.
  - **Modified, services and API:**
    - `src/lib/auth/guards.ts`;
    - in `src/lib/services/`: `leads.ts`, `undo.ts`, `todo.ts`, `calendar.ts`,
      `comments.ts`, `won-leads.ts`, `clients.ts`, `sales-reps.ts`,
      `bsystems-admin.ts`, `users.ts` and `proposals.ts`;
    - in `src/lib/crm/`: `search-hop.ts`, `leads-export.ts`, `leads-import.ts`
      and `nav.ts`;
    - in `src/lib/api/`: `internal-crm.ts`, `bsystems.ts`,
      `leads-export-route.ts` and `leads-import-route.ts`;
    - `src/lib/launcher/apps.ts` and `menus.ts`;
      `src/lib/i18n/dict/launcher.ts` and `admin.ts`;
    - the B-Systems lead-create, event and partner-leads routes;
    - the ByteForce archive, no-answer, WhatsApp and proposal routes.
  - **Modified, pages, components and CSS:**
    - the B-Systems `(app)` pages: Home, To-Do, Calendar, Daily report, Leads,
      the owner page, Clients and CRM, plus the layout;
    - in `src/components/internal/`: `pages.tsx`, `forms.tsx`,
      `InternalBoard.tsx`, `LeadEventPanel.tsx` and `historyPhrases.ts`;
    - in `src/components/bsystems/`: `BsBoard.tsx`, `BsEventPanel.tsx`,
      `TodoRowActions.tsx`, `leadActions.tsx`, and three page bodies;
    - `src/components/partners/PartnerAddLead.tsx` and `pages.tsx`;
    - `src/components/launcher/AppIcon.tsx` and `LauncherGrid.tsx`;
    - `src/components/shared/CrmShellNav.tsx`;
    - `src/themes/crm.css` and `launcher.css`.
  - **Seed and tests:** `prisma/seed.ts`; 17 vitest files; about 27 e2e specs
    and `e2e/helpers/after-sign-in.ts`.
  - **`prisma/schema.prisma` is unchanged by this work.**
- **SPEC.md notes added** (the original text is kept):
  - "Amended by ADR-098 (assigned leads only)" at §3;
  - "Amended by ADR-098/ADR-099" at the §6 intro and under §7.4 (A-6);
  - "Amended by ADR-098" and "Amended by ADR-102 (the Users app)" after §7.1's
    ADR-095 note.
- **Docs written in this entry's round:**
  - ADR-098 to ADR-102 in `DECISIONS.md`;
  - Run 108 in `TESTING.md`, with its "Clean-gate (pushed set)" section left
    PENDING;
  - an entry in `IMPLEMENTATION.md`;
  - a new top entry in `CHANGELOG.md`;
  - this entry.
  - **No `BUGS.md` entry:** no defect was found in shipped behaviour.

### Verified (by the implementing agent; the gate is the authority)

Full detail is in Run 108. The vitest figures are printed summaries, because
this repo's vitest exits 0 on failure.

- **`tsc`:** 0.
- **vitest:** **105 files / 2387 passed**.
- **Full Playwright:** **345 passed (39.0m), 9 skipped, 0 failed**, after two
  earlier runs:
  - the first had 3 failures: the hand-over label leaking into
    `getByLabel("Owner")` (fixed in `AssignToField`), a stale rep-card
    expectation, and a new test's locator;
  - the second had 1: that new test again, fixed.
- **spec-guardian found no server-side hole.** These were fixed on its
  findings:
  - the ByteForce-admin rule restated inside the mentions code;
  - the ByteForce proposal edit the new admin flag would have allowed, now
    explicitly refused;
  - the partner add-lead "Assign to rep" select, removed;
  - the assignee re-check inside the transaction, and a service-level admin
    check;
  - the `/reps` endpoints, made admin-only;
  - an `assigned` row and a notification when the admin creates a lead into
    someone's list;
  - stale comments.
- **brand-auditor passed.** These were fixed:
  - the Arabic "U" monogram;
  - the "My leads" subtitle class;
  - the Arabic hint wording;
  - the Users tab title and eyebrow;
  - the ByteForce word for "Unassigned";
  - the faint background figures in the Users icon;
  - scoped 44px touch targets for the new selects;
  - the hint's accessibility (`aria-describedby`, and the label via `htmlFor`).
- **64 screenshots:** light/dark × EN/AR × 390/1440.
- **Not yet run:** the clean-worktree gate (Run 108's "Clean-gate (pushed set)"
  section).

### In progress

- **The coordinator's clean-worktree gate**, then the push.

### Next steps

1. **Clean-worktree gate → push → verify the deploy.**
   - Assemble the push by explicit path, as in Runs 105 and 107, and fill in
     Run 108's "Clean-gate (pushed set)".
   - **This push carries a migration.** After the deploy, `/api/health` should
     show `"schemaCurrent":true` and no pending migrations.
   - **A probe for something that did not exist before:**
     `POST /api/byteforce/leads/[id]/assign` should answer 404 before the push
     and 401 to an anonymous caller after it, as the import routes did in Run
     104.
   - **The founder sees the rest on his next sign-in**, including the History
     pill "Owner set when leads became assigned-only" on the leads that were
     handed out.
2. **Once the out-of-bounds files may be touched:**
   - an `importBackup` twin of ADR-101's rule;
   - whether a `bsystems_admin` who is not ByteForce's admin should get
     ByteForce leads in a backup;
   - a company on notifications.
3. **Tidy-ups recorded, none blocking:**
   - the API schemas still accept `salesRepId`;
   - `listBsOwnerReps()` still mints B-Systems SalesRep rows for forms that no
     longer read them (ADR-099 §4);
   - the now-unused `unassignedPartnerLeads` keys (×2) are kept, under the
     house rule.

### Blockers

None.

### Needs founder confirmation

**New this session: thirteen** (eleven from ADR-098–101, two from the leak review).

ADR-098, assigned leads only (four):
1. **ByteForce's admin is any account holding `byteforce_staff` and
   `bsystems_admin`**, not only the founder.
2. **When the ByteForce admin adds a lead straight into a teammate's list, the
   teammate is notified.**
3. **The ByteForce dashboard is admin-only.**
4. **B-Systems' Unassigned filter covers every bucket.**

ADR-099, ByteForce leads owned by accounts (four):
1. **ByteForce proposal edit stays refused for everyone**, the admin included.
2. **The export keeps "Sales rep" as history** beside Owner.
3. **No screen writes rep cards any more, and partner-sourced leads have no
   "Assign to rep".** This amends SPEC A-6.
4. **The ByteForce Unassigned card reads "Unassigned"**, overtaking ADR-088's
   item 1. This is the docs-keeper's finding from the code.

ADR-100, the hand-over (two):
1. **Undoing the follow-up also gives the lead back.** The notification stays.
2. **It is offered on every follow-up-recording move, and the server accepts
   any active B-Systems admin as the target.**

ADR-101, the backfill (one):
1. **The B-Systems card match does not exclude sales accounts that are also
   admins.** It is harmless.

ADR-102: none.

The pre-push leak review (two). An independent read-only sweep of every lead
read and write found no leak in ADR-098's code. It fixed BUG-033: the Agents
page listed an agent's ByteForce leads. It also found two existing admin powers
that reach around the new rule:
1. **Any `bsystems_admin` can impersonate any account**, the founder's
   included, and so see every ByteForce lead through it. Should impersonation
   refuse an account holding roles the impersonator lacks?
2. **Any `bsystems_admin` can grant himself `byteforce_staff`** from the Users
   app, and with it become ByteForce's admin (ADR-098's rule). Should granting
   ByteForce roles be the platform admin's alone?

Both matter only if some account holds `bsystems_admin` without
`byteforce_staff`. While every B-Systems admin is the founder, neither can
happen.

**Carried from the previous entry, unresolved: twenty-three.**

- **ADR-096 (one):** the agents' and partners' own two meeting questions.
- **ADR-097 (ten):**
  1. the ByteForce accounting hero runs violet→orange;
  2. the B-Systems hero's Arabic contrast;
  3. link violet under ByteForce;
  4. no sheen on ByteForce;
  5. the keyboard drag;
  6. the optimistic To-Do tick;
  7. done tasks struck through;
  8. the Calendar re-aligned;
  9. "Mark ready to close" restyled;
  10. the Vault filters without a reload.
- **ADR-093 (five):**
  1. Ink on orange, with no gloss;
  2. Indigo Deep on pink;
  3. the faint light-mode glow;
  4. the sticky header;
  5. only the phone menu and the bell animate out.
- **ADR-094 (one):** the "file missing" page.
- **ADR-095 (six):**
  1. statement To-Do rows;
  2. "ByteForce CRM" beside the B-Systems mark;
  3. the To-Do tab order;
  4. landings that still point at a dashboard;
  5. page titles;
  6. the header logos are no longer links, against Entry 019. The conflict
     **stays open**.

Also open: the `byteforce-brand` skill's "orange on white text" (the previous
entry's Next steps 3).

**Resolved or overtaken this session:**
- **ADR-055's flag** (no assign controls on the ByteForce To-Do) is answered by
  **"Both companies now"** (ADR-099 §6).
- **ADR-088's item 1** (the card's name) is overtaken, and asked again as
  ADR-099 item 4.
- **ADR-078's item 1** (ByteForce proposal edit) is **not** resolved. It is
  restated as ADR-099 item 1.

### Carried forward, still open

Every item in the previous entry's "Carried forward, still open" list stands
unchanged:

- ADR-090's five, ADR-091's fourteen and ADR-092's three;
- BUG-027's plain-http LAN question;
- ADR-089's four, and ADR-088's seven (item 1 overtaken, as above);
- ADR-087's one;
- ADR-086's three, ADR-085's two, ADR-084's three and ADR-083's three;
- ADR-082's six, ADR-081's six, ADR-080's three and ADR-071's four;
- ADR-063's one accepted false negative;
- the hosting issue on `/api/health`'s `uploads` section;
- and the rest of that list.

### Left in the working tree

- **ADR-098–102 are uncommitted in the working tree, and ship in the next
  push**, assembled by explicit path from the files above. They account for
  the many modified `e2e/`, `src/` and `prisma/seed.ts` paths in `git status`,
  plus the new files.
- **`prisma/schema.prisma` shows as modified, but not by this work**; the
  implementing agent reports it unchanged. It stays out of this push, along
  with the other local work recorded in the 2026-10-26 entries.

## 2026-11-14 — ADR-103/104: the Users app for every account (My account), Assign on every row, and a deploy that has not happened since 2026-11-08

**Founder, verbatim:** *"the sales rep in byteforce or bsystems just sees the
assigned leads for him Their unassigned leads just as seen by the admin and the
admin has a click or option for each lead to assign it or to change the assignee
of that lead … every sales Rep just sees the assigned lead for him if he adds any
leads it will be automatically assigned by him … But if it's unassigned he cannot
see it … then if the admin want to show them one of these assigned leads just
assign it to them. Also make sure that in the main page the welcome page there is
a dedicated icon for the users. The users currently for the entire systems are
sitting inside the bsystems CRM. Separate it, just put the users, every single
type of users, put it in a different app, or let's say an icon in the desktop
page, and then for the admin he of course can change all the users and all of
that. If it's for a normal user, he can click on it to change his information
too, so he can change his name, he can change his password and all of that."*

### Why he asked again: production never took 5440df3

- **`crm.byteforceinc.com` still serves the build from before 2026-11-08.** On
  2026-11-14 at 10:42Z the Run 108 probe still answered the old way:
  `POST /api/byteforce/leads/probe/assign` → **404** (the new build answers
  401), and `/b-systems/users` → 307 to sign-in. `/api/health` reads `ok: true`
  and `schemaCurrent: true` against the OLD build's own migrations, with
  `build.commit: null`.
- **So the founder is looking at the old code**: unassigned leads in front of
  everyone, Users inside the B-Systems CRM. The visibility half of today's
  message is ADR-098, unchanged since its push on 2026-11-08.
- **Checked from here, and unlikely:**
  - a failed backfill: the SQL was re-read against the live columns, it has no
    data-dependent failure, and `start.mjs` boots anyway;
  - a Node-version API in 5440df3: none;
  - an import-case mismatch: none (Run 108).
- **Not visible from here:** whether the host built, failed or was never
  triggered. It reports nothing to GitHub, and its response headers name no
  host (Cloudflare in front, a container with `/app/uploads` behind it).
- **Founder action needed:** open the hosting panel's deployments for the
  2026-11-08 push. If it failed or never started, redeploy `main`. This
  session's push is a fresh trigger, and it carries 5440df3 with it.

### Done

- **ADR-103 — the Users app, for every account.**
  - Its own page at `/users`, in the `(home)` group beside the launcher, with
    the launcher's bar, ground and "All apps" link, in the neutral scope.
  - The tile goes to every account that holds a role.
  - **The B-Systems admin** sees **All users** (every account of every type,
    both companies) and **My account** (`?tab=me`).
  - **Everybody else** sees **My account** only, whatever the address asks for.
  - **My account** (`services/my-account.ts`, behind `PATCH /api/me`,
    `POST /api/me/password` and `POST /api/me/cv`) covers:
    - name (an agent's is first + last; a partner account's is its company's
      and stays locked);
    - email and phone (at least one stays; an agent who has a phone keeps it);
    - the password, with the current one;
    - an agent's address, speciality and CV.
  - Roles, module flags and status are never sent or changed. The pinned
    admin's email and password are refused.
  - **Profile left the agent and partner menus.** `/b-systems/users` and
    `/b-systems/profile` redirect at the edge (`movedOutOfShellPath`). The two
    shell pages, the `/api/b-systems/profile/**` routes and `profileForms.tsx`
    are deleted. The Users components moved to `src/components/users/`.
  - **Resolves A-10's phone question.**
- **ADR-104 — Assign owner on every row** of the admin's B-Systems Leads table
  and of each ByteForce owner list, Unassigned included. It uses one roster,
  `services/assign-roster.ts`, which the two lead pages and the To-Do now use
  too.
- **The pre-push reviews**, both FAIL and both fixed before the gate's final
  run (ADR-103 §6):
  - **spec-guardian:**
    - a latent escalation through the healer's legacy address, now refused on
      My account, Add user and the editor, with the pinned email locked in the
      editor;
    - notes added to SPEC §8.1 and A-10;
    - "agent" now means the role AND the profile;
    - impersonated edits are labelled "(via …)";
    - a roster test added.
  - **brand-auditor:**
    - the footnote moved into its card;
    - the selected tab is the solid house pill;
    - an Arabic reset for table heads, labels, badges and modal eyebrows;
    - **BUG-034** (the light neutral focus ring, older than this change)
      logged, open.
- **Docs:**
  - ADR-103 and ADR-104;
  - SPEC notes at §4.4, the §6 intro, §7.1 (×2), §8.1, §8.4 and §11 A-10;
  - IMPLEMENTATION (the Users app's six gotchas);
  - ARCHITECTURE §7 (the identifier rule as enforced);
  - BUGS (BUG-034), CHANGELOG, TESTING Run 109, and this entry.

### Verified (TESTING Run 109 — the clean-worktree gate on the pushed set)

- **`tsc`:** exit 0.
- **vitest:** `Test Files  93 passed (93)` / `Tests  1953 passed | 3 skipped
  (1956)`. These are the same 3 skips as Run 108. This repo's vitest exits 0
  even when tests fail, so these are the printed summaries.
- **Full Playwright:** `337 passed (36.8m)`, `9 skipped`, `1 failed`.
  - The failure was a new test's locator, `users-app.spec.ts:45`:
    `getByRole('alert')` also matched Next's route announcer.
  - The spec was fixed and re-gated: `users-app`, `launcher` and
    `security-rbac` gave `21 passed (3.0m)`, `EXIT 0`.
- **72 screenshots:** light/dark × EN/AR × 390/1440. There is no horizontal
  scroll on any page (`8 passed (3.2m)`).

### Next steps

1. **The founder checks the host** (above). Then verify the deploy from outside:
   - `POST /api/byteforce/leads/probe/assign`: 404 → 401;
   - an anonymous `GET /users`: 404 on the old build → 307 to `/login`;
   - `/b-systems/users`: 307 to `/users`;
   - `/api/health`: `schemaCurrent: true` with `pendingMigrations: []`, since
     5440df3's backfill migration runs at that boot.
2. **BUG-034** (the light neutral focus ring), in its own small round with
   screenshots.

### Blockers

- **The deploy.** It is outside the repo; only the founder's hosting panel can
  say what happened.

### Needs founder confirmation

**New this session: five.**

ADR-103 (four):
1. The tile is labelled "Users" for everyone, and a non-admin's page says "My
   account".
2. A person can change his own sign-in email with no confirmation email.
3. A partner account's name stays its company's.
4. The current-password field shows what is typed (kept from Profile).

ADR-104 (one):
1. Assign on the board cards too?

**Carried from 2026-11-08, unresolved: thirteen.**
- ADR-098 (four), ADR-099 (four), ADR-100 (two) and ADR-101 (one).
- The leak review's two admin powers:
  - any `bsystems_admin` can impersonate any account;
  - any `bsystems_admin` can grant himself `byteforce_staff`.

They are unchanged; see that entry.

**Carried from before that: twenty-three.** ADR-096 (one), ADR-097 (ten),
ADR-093 (five), ADR-094 (one) and ADR-095 (six), as listed in the 2026-11-08
entry. Its "Carried forward, still open" list also stands unchanged.

**Resolved this session:** A-10's "phone change = ADR" (ADR-103).

### Left in the working tree

- The landing work and the four never-committed files (`next.config.ts`,
  `prisma/schema.prisma`, `backup.ts`, `db-reset.ts`), as before.
- **The landing work needs its own ADR number.** Its `next.config.ts` comment
  cites "ADR-086", but the committed ADR-086 is the books' undo and redo. The
  landing font decision needs **ADR-105 or later** when it ships.

## 2026-11-15 — ADR-105–108: mass assign from Users, Back to the CRM board, "Mark ready to close" and the meeting outcome removed

**Founder, verbatim (four messages, one session):**
1. *"add a way to mass assign leads to someone I can choose them in the users section and select mass assign and select from the crms both crms or if you find any other better way do it"*
2. *"in the lead I don't see back to the crm button"*
3. *"remove the whole mark rerady to close thing"*
4. *"and remove the meeting outcome thing it will be written just fine in the comments"*

### Production

- **Still the build from before 2026-11-08** at 22:21Z on 2026-11-14. Three pushes (5440df3, 40e6ed7, 59bef4f) did not deploy.
- **Ruled out from the repo** (TESTING Run 109, "the deploy, NOT live yet"):
  - build inputs;
  - Linux letter case;
  - the backfill migration on real rows.
- **What is left needs the hosting panel's deployment log.** The founder was told. This push carries the 8 and 14 November work too.

### Done

- **ADR-105 — mass assign.**
  - Every live account that can own leads gets **Assign leads** on its All users row. It opens `/users?assign=<id>`, a third, admin-only view of the Users page.
  - **The list:** both CRMs' live leads the person could be given.
  - **Filters:** CRM, Owner now (default "Unassigned or yours"), Stage (from the engine, per company; default Open) and Search. It shows the newest 500.
  - **One press:** `POST /api/users/[id]/assign-leads` (`services/mass-assign.ts`) — the single hand-over's rules in one transaction:
    - only leads of companies the viewer administers are read;
    - `resolveAssignee` checks the person, per company;
    - archived leads are refused;
    - one `assigned` history row per lead;
    - **one** notification;
    - **one** undo step (`lead_assign_bulk`, all or nothing).
  - **Shared pieces:** `writeLogMany`, `assignedNotice` and `BSYSTEMS_OWNER_ROLES`.
- **ADR-106 — "Back to the CRM board"** on both lead pages. It is the one named exception to ADR-095's back-link removal (`one-way.test.ts` `BACK_TO_BOARD`), styled by a shared `.back-link`.
- **ADR-107 — "Mark ready to close" removed.** Gone:
  - the route, the service and the buttons and badges;
  - the admin notification type;
  - the dashboard's Needs-you group.

  **Kept:** the column, the legacy `lead_ready` undo and the `B-RTC` history phrase.
- **ADR-108 — the meeting outcome removed** from all three pipelines.
  - **Gone:**
    - the engine event;
    - the config slots;
    - the `meeting_reschedule` group;
    - the API schemas' outcome types;
    - the three panels' outcome card.
  - **The engine now refuses an unknown event** (`unknown_action`) instead of returning nothing.
  - **Next action from Meeting Setting** reaches every former destination, and **Reschedule meeting** covers a delay.
  - **Kept:** the columns, and the history and To-Do readers of past outcomes.
- **Reviews:**
  - **brand-auditor** passed the back link and failed the mass-assign view on touch targets, the selected row's contrast and the checkbox accent. All fixed. BUG-035 and BUG-036 were logged, and both predate this change.
  - **spec-guardian on ADR-105 failed** on:
    - stage names hand-written instead of taken from the engine;
    - a 404 versus 403 difference that told a B-Systems-only admin which ByteForce lead ids exist;
    - the one-way sweep not seeing `/users`;
    - the undo's time limit and checks;
    - docs.

    All fixed, with seven more tests.
  - **spec-guardian on ADR-107/108 passed the code** and failed the paperwork:
    - the P-3 note;
    - §5.8's in-place reschedule and ADR-062 (c);
    - the founder flags;
    - stale comments;
    - two test gaps.

    All fixed.
- **Docs:**
  - DECISIONS: ADR-105 to ADR-108;
  - SPEC notes: §3, §5.3, §5.8, §6, §6.2, §7.1 (×3), §9, §10.1, §10.2, §10.3, §11 and §13;
  - the pipeline-engine skill contract;
  - ARCHITECTURE, IMPLEMENTATION (seven gotchas), BUGS (BUG-035 and BUG-036), CHANGELOG, TESTING Run 110, and this entry.

### Verified

TESTING Run 110: the clean-worktree gate on the pushed set.

### Next steps

1. The founder checks the hosting panel. After a deploy, verify from outside:
   - `/users` → 307;
   - the assign probe → 401;
   - `POST /api/users/x/assign-leads` → 401 anonymously.
2. BUG-034, BUG-035 and BUG-036 (neutral focus ring, toast icon, undo pill touch size), in one small screenshot round.

### Blockers

- The deploy (outside the repo).

### Needs founder confirmation

**New this session: six.**
- **ADR-105 (three):**
  1. The default list is "Unassigned or yours", open stages.
  2. 500 leads per press.
  3. One summary notification per batch.
- **ADR-108 (two):**
  1. The Partners & Agents funnel lost the outcome too, and it has no comments box. Keep the removal there (with a comments box?), or restore the outcome on the funnel only?
  2. A rescheduled meeting's old task now shows in Done as "Superseded by a newer step". This supersedes ADR-062 (c).
- **ADR-106 (none). ADR-107 (none).**

**Carried, unchanged:**
- the five from 2026-11-14 (ADR-103/104);
- the thirteen from 2026-11-08;
- the twenty-three from before that.

### Left in the working tree

- The landing work and the four never-committed files, as before.
- **The landing work needs its own ADR number:** ADR-109 or later now. Its `next.config.ts` comment still cites ADR-086.

## 2026-11-17 — ADR-109: the company admin's "Showing" switch on both CRM boards

**Founder, verbatim:** *"I need to add like a button on top of the CRMs, both CRMs, called main. It's just visible for the admin because all other users just see their CRM by default. And the button I can change it either mine or either this person or this person, so I can basically filter by person the CRM, the entire CRM."*

### Production

- 224dfd0 (ADR-105–108) was verified live at 09:19Z on 2026-11-16 (TESTING "Runs 108–110"). The founder was told.

### Done

- **ADR-109 — "Showing", at the top of both boards, for the company admin only.**
  - **Options:** Everyone (default), Mine, Unassigned, then under Team:
    - every person who can be handed that company's leads;
    - anybody still owning a lead on that board ("removed" for a removed account).

    Each shows its lead count on the board.
  - **It narrows every column.** Search, Type and the B-Systems Owner filter still apply on top.
  - **Remembered per company** in an httpOnly cookie (`board_person_bsystems`, `board_person_byteforce`), written by one server action (`setBoardPerson`), so it survives Back to the CRM board.
  - **Pure rules:** `src/lib/crm/board-person.ts`:
    - parse / serialise;
    - `boardPersonWhere`;
    - `arrivedByHop`;
    - `resolveBoardPerson`.
  - **Server half:** `board-person-menu.ts`. `boardPersonView` asks `isCompanyAdmin` itself and returns null for anybody else, then builds the roster and the counts. `boardPersonNarrowing` and `boardPersonNoMatches` sit beside it.
  - **The switch:** `components/shared/BoardPersonSwitch.tsx`.
  - **Wired into** `BsCrmBoardBody` (new `viewerRoles` prop) and the ByteForce `CrmBoardBody`. The narrowing sits under an `AND`, and `listBsLeads` gained `narrowTo`.
  - **The hop:** a search-hop arrival shows Everyone. Picking someone on an arrival page drops `switched`; on the notice's Back page the loop guard stays.
  - **The empty search:** a search the switch emptied says so and offers "Show everyone's leads". It says nothing when nobody's leads match (`countBsLeads`).
- **Reviews:**
  - **brand-auditor: FAIL, then fixed.**
    - The reset button was under 44px.
    - The select's width and padding rule lost to `.field-input`.
  - **spec-guardian, three rounds.** No path widens anyone's view.
    - **Round 1** found:
      - (A) the switch stuck on a hop page;
      - (B) the admin check living only in the callers;
      - (C) stale comments;
      - (D) the empty-search sentence blaming the switch wrongly;
      - (E–G) the ADR, the SPEC paragraph break, and the roster comment.
    - **Round 2** found that A's fix bounced the notice's Back page to the other company.
    - **Round 3:** PASS.
- **Docs:**
  - DECISIONS ADR-109;
  - SPEC §6.3 and §7.1 notes;
  - IMPLEMENTATION (five gotchas);
  - CHANGELOG;
  - TESTING Run 111;
  - this entry.

### Verified

TESTING Run 111: the clean-worktree gate and re-gate on the pushed set.

### Next steps

1. After the deploy, check from outside that the boards still answer, then let the founder try the switch. A server action has no anonymous probe; the board is behind a session.
2. BUG-034, BUG-035 and BUG-036, in one small screenshot round (carried).

### Blockers

- None in the repo. Uploads still need the founder's persistent volume and `UPLOADS_DIR` (BUG-004).

### Needs founder confirmation

**New this session: two (ADR-109).**
1. "Called main" read as **Mine**. The control is labelled **Showing** and opens on Everyone until he picks; then it remembers. Should it open on Mine?
2. "The entire CRM" read as the whole **board**. Should the choice also filter Leads, To-Do and Calendar?

**Carried, unchanged:**
- the five from 2026-11-15 (ADR-105 ×3, ADR-108 ×2);
- the five from 2026-11-14;
- the thirteen from 2026-11-08;
- the twenty-three from before that.

### Left in the working tree

- The landing work and the four never-committed files, as before.
- **The landing work's ADR number is now ADR-110 or later.** Its `next.config.ts` comment still cites ADR-086.

## 2026-12-05 — ADR-110: the landing pages go to the company website; the CRM keeps the receiving end

**Founder, verbatim:**
- *"open the landing page here locally"* (2026-12-03).
- *"can you push just the landing pages here in a different branch https://github.com/Muhamedsafwat/byteforce-v2"* (2026-12-05).

Asked where the form should send once the pages are on the website, which has no database, he chose **"To the CRM"**.

### Production

- **aacb144 (ADR-109, the "Showing" switch) is live.** It was not live after the 8-hour watch on 2026-11-18. It was found live on 2026-12-03 by the `.person-switch` CSS probe, with health `schemaCurrent: true` (TESTING Run 112). The founder was told.

### Done

- **The local preview (2026-12-03).** The dev server served `/content`, `/agencies` and `/branding` (all 200) and opened them in his browser.
- **The website: branch `landing-pages` on `Muhamedsafwat/byteforce-v2`**, from `main` at `378f24c`.
  - **Added:** the four pages, their components, copy, styles and 10 test files (297 tests), plus `vitest`.
  - **Reorganised:** the site's own pages moved into a `(site)` route group, so each group has its own root layout. No URL changed.
  - **`next.config.mjs` became `next.config.ts`.** The site's own settings are kept, and the landing stage banner and font-cache header are added.
  - **The form posts to `https://crm.byteforceinc.com`** (`src/lib/landing/endpoints.ts`; `NEXT_PUBLIC_LANDING_API_ORIGIN` overrides it at build time).
  - **The fonts are not pushed** (licence, as in this repo). The preload switches itself on when the files are present at build time.
  - **`LANDING.md`** is the handoff for the website's developer.
- **The CRM: the receiving end only.**
  - **Added:** the five `/api/landing/*` routes, the server modules, `offers.ts` and `form.ts`, the two tables (migrations renamed to `20261205…`), and their backup and test-reset entries.
  - **`src/lib/landing/cors.ts`.** The website's two origins are built in, and `LANDING_ALLOWED_ORIGINS` adds more. A foreign page gets 403 before the body is read, and every answer is readable by the website.
  - **Not added:** the pages, `next.config.ts`'s landing part, `e2e/landing.spec.ts`, the fonts and `LANDING_BRIEF.md`. They stay local here; the brief went to the website.
- **Docs:**
  - DECISIONS ADR-110;
  - IMPLEMENTATION (five gotchas);
  - CHANGELOG;
  - TESTING Run 112;
  - this entry.

### Verified

TESTING Run 112:
- **The CRM gate:** the full vitest run has 2,247 passed, 3 skipped and 1 failed. The failure is BUG-014, the known ordering flake.
- **The website gate:** vitest, tsc and next build.
- **The two together:** the landing browser suite ran on the website, posting cross-origin to a test CRM. 11 passed; the 12th fails only on its CRM `/login` tail.
- **A geometry comparison** of the CRM's original rendering against the website's: identical on all four pages at two sizes.

### Next steps

1. **After the CRM deploy,** probe `OPTIONS /api/landing/lead` with `Origin: https://www.byteforceinc.com`: a 204 with `Access-Control-Allow-Origin` means the intake is live.
2. **When the founder answers question 1 below,** build the `crm` outbox destination (`outbox.ts`'s documented seam) and a CRM view of applications.
3. **On this machine's dev database,** the October-named landing migrations, if they were applied, need `prisma migrate resolve` for the new names (IMPLEMENTATION, gotcha 4).
4. BUG-034, BUG-035 and BUG-036 (carried).

### Blockers

- None in the repo. Uploads still need the founder's persistent volume and `UPLOADS_DIR` (BUG-004).

### Needs founder confirmation

**New this session: two (ADR-110).**
1. **Where applications appear in the CRM:**
   - which board, owner and starting stage each page's applications get;
   - whether `manual_review`, `later` and `not_fit` applications cross at all.

   Until then they are stored and backed up, and no CRM screen shows them.
2. **The Lama Sans licence:** may ByteForce serve the font files from its own website? Until then the pages use the fallback face.

**Carried, unchanged:**
- the two from 2026-11-17 (ADR-109: open on Mine? filter Leads, To-Do and Calendar too?);
- the five from 2026-11-15 (ADR-105 ×3, ADR-108 ×2);
- the older ones.

## 2026-12-11 — ADR-111–113: one dashboard, the Archive page, a lead in either company or both

**Founder, verbatim (voice dictation; "delete" is "lead"):**
- *"I need to consolidate both of the dashboard into one big dashboard. So the dashboard pop-up in the welcome menu should always open into one dashboard, carrying all the other informations in all the dashboards that we have today. And also I need to add an archive button and archive it in itself for deletes. And I also need to add a button to switch delete from bsystems to Bytforce. So maybe it came from Bytforce and then it closed the deal regarding bsystems, or the other way around, or both deals. So I need to be able to close a lead in both systems without needing to double entry the lead. So the flow should be switch from bsystems to Bytforce, switch from Bytforce to bsystems, or keep both in some shape or form."*
- Then: *"push it when the tests pass"*.

No question was asked back. Each reading is a default with an ADR and a line below.

### Production

- **ac53da7 (ADR-110, 5 December) is not live.** `OPTIONS /api/landing/lead` answers 404, while health is `ok` with `schemaCurrent: true` (TESTING Run 113). This push lands behind it; both go live with the host's next deploy.

### Done

- **ADR-111, one dashboard.**
  - **Data:** `dashboardForCompanies` runs `dashboardFor` per company and folds the results with `mergeDashboards` (new, pure).
  - **Page:** covers every company the reader administers. A filter offers All companies · B-Systems · ByteForce (`?show=`). Merged rows carry a company tag and link to their own CRM.
  - **Launcher:** the tile opens the dashboard directly. The header's Reports menu holds Dashboard · Daily report. `/apps/reports` forwards.
- **ADR-112, Archive.**
  - **The page:** `/b-systems/archive?company=X`, last in every CRM menu. The admin sees all of the company's archived leads, everyone else their own. Search, and Unarchive per row.
  - **The board:** a one-click archive icon in each card's top corner (not on Won cards).
- **ADR-113, move or also open.** The lead page shows a "Company" strip to the admin of both companies.
  - **Move to <other>:** the same row; stage kept or the nearest earlier; owner kept if allowed, else unassigned. Refused for won, archived, agent's, partner's, or twin-exists.
  - **Also open in <other>:** a linked twin from New. Done twice, it opens the twin.
  - **Both:** a confirm step, no Undo, race-safe.
  - **Schema:** new `Lead.linkGroupId` (migration `20261211120000_lead_link_group`). Six new history triggers.
- **Reviews before the push:** brand-auditor (tap targets fixed) and spec-guardian (races, Undo, Won cards fixed; the rest recorded in ADR-113).
- **Docs:**
  - DECISIONS ADR-111, ADR-112, ADR-113;
  - BUGS BUG-037;
  - IMPLEMENTATION (eleven gotchas);
  - CHANGELOG;
  - TESTING Run 113;
  - this entry.

### Verified

TESTING Run 113:
- the clean-copy vitest;
- the full Playwright run: 347 of the suite passed, 9 skipped, 0 failed, after fixing what the first run caught. That included a real bug: a tap on a card's centre archived it.

### Next steps

1. **Probe production after the host deploys.** ac53da7 first (`OPTIONS /api/landing/lead` → 204), then this push: anonymous `POST /api/b-systems/leads/x/company` answers 401 once live, 404 before.
2. **When the founder answers the questions below,** adjust: the dashboard's default view, the Leads page's Archived views, who may move leads, and twin sync.
3. BUG-037 (new: one 30s timeout in a full run, passes alone). BUG-034, BUG-035 and BUG-036 (carried).

### Blockers

- None in the repo. Uploads still need the founder's persistent volume and `UPLOADS_DIR` (BUG-004).

### Needs founder confirmation

**New this session: ten.**
1. **ADR-111:**
   - the dashboard opens on All companies, with the two still-to-collect figures side by side;
   - a lead opened in both companies counts as new in each, and a deal won in both is two wins.
2. **ADR-112:**
   - "archive it in itself for deletes" read as an Archive page of its own for leads;
   - one click on the card, no confirm, no button on Won cards;
   - keep or retire the Leads page's Archived views.
3. **ADR-113:**
   - only the admin of both companies may move or also-open;
   - won, agents' and partners' leads cannot be moved;
   - the owner rule (kept when allowed, else unassigned);
   - no contact sync between twins;
   - a copied partner referral is a direct lead in the other company.

**Carried, unchanged:**
- the two from 2026-12-05 (ADR-110: where applications appear; the Lama Sans licence);
- the two from 2026-11-17 (ADR-109);
- the five from 2026-11-15 (ADR-105 ×3, ADR-108 ×2);
- the older ones.

## 2026-12-11 — The founder confirms the ADR-111–113 decisions

**Founder, verbatim:** *"all decisions confirmed finish and push"*. This replied to the seven decisions listed at the end of the f545065 push report.

### Answered (seven)

1. **ADR-111:** the dashboard opens on All companies.
2. **ADR-111:** a lead opened in both companies counts as new in each, and a deal won in both counts as two wins.
3. **ADR-112:** the card's Archive button is one click with no confirm, and Won cards have none.
4. **ADR-112:** the Leads page keeps its Archived views beside the Archive page.
5. **ADR-113:** only the admin of both companies may move a lead or also open it.
6. **ADR-113:** won, agents' and partners' leads cannot be moved; Also open still works for them.
7. **ADR-113:** twins do not sync contact details.

**Settled with them, as shipped and described to the founder:**
- "Archive it in itself" read as an Archive page of its own (ADR-112).
- Move's owner rule: the salesperson is kept when they work in the other company, otherwise the lead arrives unassigned (ADR-113; it is in the CHANGELOG).

### Done

- **No code change.** The confirmed behaviour is what f545065 shipped.
- **Docs:** this entry and the CHANGELOG note "Your answers".

### Production

- **Probed again (2026-12-11):** both pushes still answer 404 while health is `ok`.
  - ac53da7: `OPTIONS /api/landing/lead`.
  - f545065: anonymous `POST /api/b-systems/leads/x/company`.
- The host has deployed nothing since 2026-12-05.

### Next steps

1. **Probe production after the host deploys:** ac53da7 answers 204, f545065 answers 401.
2. **Open bugs:** BUG-037, BUG-034, BUG-035, BUG-036 (carried).

### Blockers

- **Outside the repo:** the host's deploys have stalled since 2026-12-05; the founder's hosting panel shows why.
- **Uploads:** still need the persistent volume and `UPLOADS_DIR` (BUG-004).

### Needs founder confirmation

**Still open from this session: one.**
- **ADR-113, item 5: a copied partner referral** opens in the other company as a direct lead, so no partner commission is due on that company's deal.
  - The seven confirmed decisions did not spell this out, so it stays open until asked directly (CHANGELOG, "Your answers").

**Carried, unchanged:**
- the two from 2026-12-05 (ADR-110: where applications appear; the Lama Sans licence);
- the two from 2026-11-17 (ADR-109);
- the five from 2026-11-15 (ADR-105 ×3, ADR-108 ×2);
- the older ones.
