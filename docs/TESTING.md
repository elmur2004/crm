# Test log — append-only

Every test round is recorded here (format: `project-logging` skill; write via `/log-test`
or the `qa-runner` subagent). Coverage obligations: every SPEC §10 row (T-*/PP-*/P-*),
every dashboard formula, journeys 1-5 (SPEC §13).

## Run 001 — 2026-08-08 — Stack initialization smoke
- Suites/commands: `npm run build` (Next 16 production build) · `npm run typecheck`
  (tsc --noEmit) · `npx prisma generate` · `npm test` (vitest: `src/lib/brand-tokens.test.ts`)
- Cases: 4 passed / 0 failed / 0 skipped (plus build, typecheck, prisma generate all green)
- Failures: one transient — the ADR-001 guard initially flagged `#4B3B9C` inside the
  token file's own header *comment*; fixed in the same session by stripping CSS comments
  before asserting (test now checks values only). Not filed as a bug (test defect, never
  committed red).
- SPEC coverage touched: §4 token contract (palette presence, `[data-brand]` scoping,
  ADR-001 guard). No §10 rows yet — engine lands in Phase 0 proper.
- Verdict: PASS — stack boots, typechecks, generates, and the brand-token guard is green.

## Run 002 — 2026-08-08 — Post-verification fix round
- Suites/commands: `npm run build` (after root-layout restructure into route groups) ·
  `npm run typecheck` · `npm test` (vitest)
- Cases: 5 passed / 0 failed / 0 skipped — includes the new ADR-019 guard asserting
  both brand token files expose the identical semantic variable set
- Failures: none
- SPEC coverage touched: §4.1 (data-brand root-layout structure builds), §4 token
  contract. No §10 rows yet — engine lands in Phase 0 proper.
- Verdict: PASS — all 21 verification-workflow findings fixed with the suite green.

## Run 003 — 2026-08-08 — Phase 0 foundation suite + boot/auth smoke
- Suites/commands: `npm test` (vitest: engine transition suite + brand-token guard) ·
  `npm run typecheck` · `npm run build` · `npx prisma db seed` (after fixing a
  corrupted .env — see IMPLEMENTATION.md) · production-server smoke via curl.
- Cases: 32 passed / 0 failed / 0 skipped (27 engine + 5 token-guard). Smoke: all
  public routes 200; `data-brand` correct per route group; unauthenticated /byteforce
  → 307 to /byteforce/login; credentials login round-trip (CSRF → POST → session)
  renders the seeded user's name; a byteforce_staff session hitting /b-systems is
  redirected to /b-systems/login (role isolation).
- Failures: none.
- SPEC coverage touched: EVERY §10 row at engine level — T-1…T-10, PP-1…PP-4
  (+ PP-2 illegal case), P-1…P-6 (P-2 across drag/action/destination/admin_won paths);
  illegal moves (terminal stages, drag on internal per A-7, invalid destinations).
  PP-5 (attribution) and P-7/P-8 (milestones) are service-level — integration tests
  land with Phases 2 and 4 respectively. §3 role isolation smoke-verified.
- Verdict: PASS — Phase 0 foundation green.

## Run 004 — 2026-08-08 — Phase 0 gate fixes (brand audit + spec-guardian)
- Suites/commands: `npm test` · `npm run typecheck` · `npm run build` after fixing
  the brand-auditor's 5 findings (literal fallbacks out of globals.css; neutral shell
  styling moved to src/themes/neutral.css; mesh scoped off the landing tagline) and
  the spec-guardian's 4 (ADR-020 terminal-wins; ADR-021 trigger convention applied
  to partners/portal meeting outcomes; admin attended→Won now logs P-6; T-8
  cancelled→Lost and cancelled-without-destination branches added).
- Cases: 32 passed / 0 failed / 0 skipped (assertion count grew inside existing
  cases; both audit re-checks clean).
- Failures: none.
- SPEC coverage touched: T-8 full branch coverage; ADR-021 trigger ids asserted for
  partners (PP-3) and portal (P-3/P-5/P-6) outcomes.
- Verdict: PASS — both gate auditors' findings closed.

## Run 005 — 2026-08-09 — Phase 1 App A suite + E2E journeys 1–2
- Suites/commands: `npm run typecheck` · `npm run build` (all App A routes register) ·
  `npm test` (vitest: engine 27 + token guard 5 + service integration 10 = 42) ·
  `npx playwright test` (journeys 1–2 against a dedicated seeded e2e.db, serial).
- Cases: vitest 42 passed / 0 failed. Playwright 2 passed / 0 failed:
  journey 1 (add rep → add lead → T-1 follow-up → T-2 meeting → T-6 attended→proposal
  → T-5 sent→auto follow-up with "Following up after proposal" → T-9 Won with
  prefilled estimate → A-1 client card with mapped values → §6.5 dashboard numbers
  exact on fresh DB) and journey 2 (T-4 lost with required reason → dashboard deltas).
- Failures: one transient in journey 1 (an over-narrow Playwright locator on the
  clients page — fixed to page-level assertions; the product behavior was correct).
- SPEC coverage touched: §6.1–§6.5 end-to-end; §10.1 T-1…T-10 at unit + integration +
  E2E levels; §13 journeys 1 and 2 PASS.
- Verdict: PASS.

## Run 006 — 2026-08-09 — Phase 1 gate fixes (brand audit + spec-guardian)
- Suites/commands: `npm run typecheck` · `npx vitest run` · `npx playwright test`
  after fixing brand-audit findings (on-success/on-danger/on-accent added to the
  semantic contract in BOTH token files + @theme map; StageBadge/portal CTAs use
  them; font-brand-mono in HistoryPanel; RTL-safe back links and mirrored arrow) and
  spec-guardian findings (UI stage/action/destination lists now derived from
  internalCrmConfig; to-be-collected unclamped in both paths (ADR-024); in-transaction
  stage guard against racing submits; ADR-022/023 sanction the additive columns and
  the two-step Sent flow).
- Cases: vitest 42/0 · Playwright journeys 2/0.
- Failures: none.
- SPEC coverage touched: §4 contract (token set-equality test now covers the three
  new names automatically), §5.1 single-source stage sets, §6.4/A-1 formula.
- Verdict: PASS — both Phase 1 auditors' findings closed.

## Run 007 — 2026-08-09 — Phase 2 App B suite + E2E journey 3
- Suites/commands: `npm run typecheck` · `npm run build` (all /b-systems +
  /api/b-systems + /api/files routes register; middleware migrated to Next 16's
  proxy.ts convention) · `npx vitest run` (50: engine 27 + tokens 5 + leads
  integration 10 + partners integration 8) · `npx playwright test` (journeys 1–3).
- Cases: vitest 50 passed / 0 failed. Playwright 3 passed / 0 failed — journey 3
  covers: prospect with playable mp3 recording → PP-1 Didn't Answer → Number 2 saved
  → PP-2 auto-return (history [PP-2] visible) → meeting → attended→Won gate blocks
  on missing Key person role/Address → complete gate → Won + Converted badge (A-5) →
  Partner in directory with Date joined → partner lead added (PP-5) → next action →
  CRM card bears "Partner: Fawzy Logistics" → live stage in the partner's table.
- Failures: one flaky first-run timeout in journey 3 (dev-server first-compile of
  the new partners routes; passed on re-run and in the final serial suite).
- SPEC coverage touched: §7.2–§7.4 end-to-end; §10.2 PP-1…PP-5 at unit +
  integration + E2E; §15 upload rules (type/size/content-sniff, authenticated
  serving with Range support); §13 journey 3 PASS.
- Verdict: PASS.

## Run 008 — 2026-08-09 — Phase 2 gate fixes (brand audit + spec-guardian)
- Suites/commands: typecheck · `npx vitest run` · `npx playwright test` after:
  spec-guardian's fix (PP-2's normative History phrase "Returned to Lead — new
  number added" now rendered by the History panel via a trigger→phrase map; stale-
  stage 409 guard added to updateProspect) and brand-audit's fixes (NEW semantic
  tokens `--color-heading`/`--color-link` in both brand files — violet in ByteForce,
  Indigo in B-Systems — replacing the text-brand-secondary misuse that rendered
  lavender-on-Paper headings/nav/links across App B; StatCard label → meta layer,
  KPI value → body-bold per §4.3; hand-rolled caps → text-brand-meta; hover accent
  unified to primary; spec-reference leaks stripped from UI copy).
- Cases: vitest 50/0 · Playwright 3/0 (journeys 1–3).
- Failures: none.
- SPEC coverage touched: §4.3 typography/color mapping on shared components (both
  brands re-verified); §7.2 PP-2 user-visible wording; ADR-019 contract grew two
  names (set-equality test enforces both files).
- Verdict: PASS — both Phase 2 auditors' findings closed.

## Run 009 — 2026-08-09 — Phase 3 portal rep suite + E2E journey 4
- Suites/commands: `npm run build` (portal routes register) · `npx vitest run`
  (57: +7 portal integration) · `npx playwright test` (journeys 1–4, serial).
- Cases: vitest 57 passed / 0 failed. Playwright 4 passed / 0 failed — journey 4
  covers: seeded rep's fixture deal → sign up with CV (validated pdf) → phone
  login (ADR-008) → rep isolation (other rep's deal invisible) → create deal →
  P-1 drag with the stage form (confirm commits) → cancel reverts a drop → P-2
  drag-to-Won blocked with the clear message in UI → **P-2 at API level: raw POST
  of a Won drag returns 403** (§13 obligation) → deal detail shows accumulated
  groups + [P-1] history.
- Failures: one selector bug in journey 4's first run (drag grabbed the card's
  inner link → navigation; fixed with a card-container test hook).
- SPEC coverage touched: §8.1–§8.4 end-to-end; §10.3 P-1…P-6 at unit/integration
  (P-2 all three vectors 403 + nothing moves; P-4 auto-move; P-6 WonDeal
  exactly-once; milestone REDACTION asserts locked values are null in the
  serializer output — P-7 read side; won-deals rep scoping); §15 CV rules.
- Verdict: PASS.

## Run 010 — 2026-08-09 — Phase 3 gate fixes (brand audit + spec-guardian)
- Suites/commands: typecheck · `npx vitest run` (57) · `npx playwright test` (4)
  after: spec-guardian fixes — sign-up now auto-signs the rep in per §8.1
  (ADR-025; journey 4 verifies the landing AND the explicit login), implicit
  portal follow-up owner ADR'd (ADR-026), `listDeals` hardened to require a
  non-null repId (§3 isolation defense-in-depth), and the 4th P-2 vector
  (attended→won as rep) added at the service layer; brand-audit fixes — dedicated
  btnAccent (conflicting utilities removed), DealBoard modal arrow RTL-mirrored,
  landing tagline off lavender-as-text.
- Cases: vitest 57/0 · Playwright 4/0. (vitest's intermittent "no tests"
  collection flake filed as BUG-001.)
- Failures: none.
- SPEC coverage touched: §8.1 landing, §10.3 P-2 (4th vector), §3 isolation.
- Verdict: PASS — both Phase 3 auditors' findings closed (brand audit was already
  PASS-with-findings).

## Run 011 — 2026-08-09 — Phase 4 admin suite + E2E journey 5 (FULL journey suite green)
- Suites/commands: `npm run build` · `npx vitest run` (61: +4 admin integration) ·
  `npx playwright test` — ALL FIVE §13 journeys pass serially.
- Cases: vitest 61/0. Playwright 5/0 — journey 5 covers: admin email login through
  the portal identifier field (ADR-016) → dashboard baseline → rep signs up + creates
  a deal in a SECOND live browser session → combined CRM with rep-labeled cards +
  per-rep filter → admin drags the deal into Won (P-6) → Won Deals management: values
  + 3 generated milestones (P-7) → rep's open page shows Milestone 1's value only,
  2 & 3 locked with values ABSENT from the payload → admin checks Milestone 1 (P-8)
  → the rep's page unlocks Milestone 2 LIVE via the ≤5s poll without a reload (the
  Phase 4 DoD's two-session verification) → Sales Team row exact → dashboard deltas
  exact.
- Failures during development: three journey-5 iterations (suite-order data coupling
  → made self-contained; controlled-checkbox .check() → .click()+toBeChecked;
  baseline read after fixture creation → reordered). Final suite clean.
- SPEC coverage touched: §8.5.1–§8.5.4 formulas at integration + E2E; P-6/P-7/P-8
  (incl. A-11 non-blocking warning, sequential order, uncheck-as-correction logged
  per ADR-020); §13 journeys 1–5 ALL PASS.
- Verdict: PASS.

## Run 012 — 2026-08-09 — Phase 4 gate fix (spec-guardian)
- Suites/commands: typecheck · `npx vitest run` (61) · `npx playwright test` (5)
  after the one required fix: **ownerPortalRepId is now server-stamped from
  `deal.repId` in applyDealEvent** (ADR-026/§3 — it had been client-supplied,
  letting a rep post an arbitrary owner id and leaving admin-initiated follow-ups
  ownerless); the client no longer sends any owner id. Brand audit was already a
  clean PASS (one info note on table-header typography, no action).
- Cases: vitest 61/0 · Playwright 5/0.
- Failures: none.
- SPEC coverage touched: §6.2 Owner semantics under ADR-026, §3 server-side
  enforcement.
- Verdict: PASS — Phase 4 auditors closed. Carried to Phase 5: rep-session 403
  route tests for /api/portal/admin/** (§15 "reps cannot touch milestones" proven),
  seed finalization incl. a won deal with milestones.

## Run 013 — 2026-08-09 — Phase 5 hardening: FULL suite (unit + integration + 12 E2E)
- Suites/commands: `npm run typecheck` · `npm run build` · `npx vitest run` (61) ·
  `npx playwright test` — 12 tests: journeys 1–5 + security-rbac (3) + qa-sweep (4).
- Cases: vitest 61/0 · Playwright 12/0. New suites this phase:
  **security-rbac** — rep→admin-route 403s (milestone check, won-deal values,
  milestone define — the §15 "reps cannot touch milestones" clause proven at the
  raw API), rep→foreign-deal 403 (PATCH + event, deal untouched), portal↔internal
  invisibility (page redirects + API 403s), cross-brand API 403.
  **qa-sweep** — every major screen, all four §15 viewports (1440/1024/768/390):
  zero console errors, ≤1px horizontal overflow, per role.
- Failures during development, all fixed: BUG-002 (dnd-kit hydration mismatch →
  stable DndContext id), BUG-003 (header nav overflow at 390px → flex-wrap), and
  two seed-collision test repairs (journey 1 dashboard → deltas; journey 5 manager
  interactions scoped to its card via data-won-deal).
- SPEC coverage touched: §15 security + responsive + console clauses; §13 seed
  fixture list final (verified by the suite running against it).
- Verdict: PASS — full suite green against the final seed.

## Run 014 — 2026-08-09 — V2 restructure verification (V2-P5): full suite
- Suites/commands: `npm run typecheck` (tsc clean) · `npm run build` (production
  build green; stage tokens verified in the emitted CSS) · `npx vitest run`
  (60, 5 files) · `npx playwright test` (12).
- Cases: vitest 60 passed / 0 failed · Playwright 12 passed / 0 failed /
  0 skipped. New this round: **bsystems.integration.test.ts** (12 V2 cases) —
  B-9 confirm-win creates WonDeal + ordered milestones; agent Won forbidden;
  won-lead delete blocked; B-RTC flag + broadcast notification idempotent;
  agent day-only follow-up defaults 09:00 Cairo; agent meeting request notifies
  admins with details; B-4 form-free proposal return for agents; commission
  visibility matrix (closer sees / sales never / locked milestones redacted);
  statements end-to-end (waiting → ST-0001 → pending payment → paid with PNG
  proof; PDF proof rejected; duplicate statement 409); PP-4 account
  provisioning with auto password; impersonation token mint/verify/tamper/
  expiry + deactivated refusal. Playwright: journeys 1–5 (incl. rewritten
  agent + admin-win cycles), security-rbac V2 walls, qa-sweep across all
  roles/viewports.
- Failures: none.
- SPEC coverage touched: V2 rows per docs/REQUIREMENTS-V2.md — B-4, B-9, B-RTC,
  PP-4 (account provisioning), commission visibility, statements,
  impersonation; §13 journeys 1–5 (3/4/5 rewritten for the unified /b-systems
  app) + security-rbac + qa-sweep.
- Verdict: PASS — V2 full suite green.

## Run 015 — 2026-08-09 — Design-system restyle verification (Claude Design handoff)
- Suites/commands: `npx vitest run` (60) · `npx playwright test` (12 — full
  suite re-run after the restyle) · brand-auditor audit.
- Cases: vitest 60 passed / 0 failed · Playwright 12 passed / 0 failed /
  0 skipped · brand-auditor PASS (findings: 1 low RTL padding — fixed;
  sanctioned billboard literals documented).
- Failures: none in the final run. Failures during the round, all fixed
  pre-commit: missing --color-on-accent in the ByteForce token file (caught
  by brand-tokens.test.ts); journey5 combined-text assertion vs the split
  money-tile markup; /b-systems 768px 2-px horizontal overflow (header .user
  flex-shrink).
- SPEC coverage touched: journeys 1–5 + security-rbac + qa-sweep (full
  Playwright suite); §15 responsive/clean-console clauses (768px overflow
  fix); ADR-019 token-contract guard.
- Verdict: PASS — restyle verified green.

## Run 016 — 2026-08-09 — Backup/restore + motion layer + root-redirect round
- Suites/commands: `npm run typecheck` (tsc clean) · `npx vitest run` (62 —
  incl. the new backup.integration.test.ts) · `npx playwright test` (12 —
  full suite with the motion layer, root redirect, and backup UI live).
- Cases: vitest 62 passed / 0 failed / 0 skipped · Playwright 12 passed /
  0 failed / 0 skipped.
- Failures: none.
- SPEC coverage touched: ADR-032 backup round-trip — new
  backup.integration.test.ts proves export → full wipe (db + files) →
  import restores rows, relations, ids, dates, and uploads and writes the
  backup_import log row; invalid-file rejection with nothing deleted. §13
  journeys 1–5 + security-rbac + qa-sweep re-verified with the motion
  layer, the `/` → /login redirect, and the admin backup controls live.
- Verdict: PASS.

## Run 017 — 2026-08-09 — Full suite on embedded PostgreSQL (ADR-033 switch)
- Suites/commands: `npm run typecheck` (tsc clean) · `npx vitest run` (62 —
  embedded Postgres on 5434, fresh per run) · `npx playwright test` (12 —
  embedded Postgres on 5435) · simulated container build: `next build` with
  an unreachable DATABASE_URL (DB-less production build) — green.
- Cases: vitest 62 passed / 0 failed / 0 skipped · Playwright 12 passed /
  0 failed / 0 skipped.
- Failures: none.
- SPEC coverage touched: §13 journeys 1–5 + security-rbac + qa-sweep — the
  full suite re-verified on PostgreSQL (ADR-033); ADR-032 backup
  Export/Import exercised as the SQLite→Postgres data path (16 leads +
  users crossed losslessly); vitest wall time ~6 s vs ~42 s on
  SQLite-on-Windows.
- Verdict: PASS.

## Run 018 — 2026-08-10 — Partner conversion credentials (PP-4 provisioning change)
- Suites/commands: `npm run typecheck` (tsc clean) · `npx vitest run` (64) ·
  `npx playwright test` (12 — full suite).
- Cases: vitest 64 passed / 0 failed / 0 skipped · Playwright 12 passed /
  0 failed / 0 skipped.
- Failures: none.
- SPEC coverage touched: PP-4 account provisioning under the founder's
  credential directive (PROGRESS Entry 015) — 2 new integration cases:
  (1) conversion provisions the partner's login with exactly the
  admin-entered email + password (role bsystems_partner, linked to the
  Partner record); (2) email-without-password is refused with nothing
  converted. No-email conversion without a login re-verified unchanged.
  §13 journeys 1–5 + security-rbac + qa-sweep re-run green with the new
  Won-gate Password field live.
- Verdict: PASS.

## Run 019 — 2026-08-10 — Founder V3 batch + dashboard animation round
- Suites/commands: `npm run typecheck` (tsc clean) · `npx vitest run` (71) ·
  `npx playwright test` (13 — full suite).
- Cases: vitest 71 passed / 0 failed / 0 skipped · Playwright 13 passed /
  0 failed / 0 skipped.
- Failures: none.
- SPEC coverage touched: 7 new vitest cases for the ADR-034 flows —
  snap-back impersonation tokens, the registration approval cycle service,
  and the won-deal math barriers. E2E: journey 4 reworked to the approval
  flow (request → admin approve → email-then-phone sign-in); security-rbac
  now approves via API; NEW impersonation journey added (13th spec);
  journey 1's KPI reads wait for the AnimatedValue count-up to settle.
  Full suite green on the new per-run embedded-Postgres data dirs +
  pid-derived ports.
- Verdict: PASS.

## Run 020 — 2026-08-11 — Partnership CRM founder V4 batch (drag board, admin edit/delete, alignment)
- Suites/commands: `npm run typecheck` (tsc clean) · `npm run build`
  (production build clean) · `npx vitest run` (83) · `npx playwright test`
  (full suite). Local dev, embedded Postgres (per-run instances).
- Cases: vitest 83 passed / 0 failed / 0 skipped · Playwright 16 passed /
  0 failed / 2 skipped (the two skips are the audit opt-in specs, by
  design).
- Failures: none in the final run. One test-side fix during stabilization
  (test defect, no bug filed): the new journey-3 spec's modal Save locator
  collided under Playwright strict mode with the page's "Save numbers"
  button — locator scoped to the modal.
- SPEC coverage touched: §10.2 PP rows via the NEW drag path (same trigger
  ids as actions, so the PP gates apply unchanged). 4 new
  partners.integration.test.ts cases: drag enforces the target stage's
  group (intake return to Lead form-free); drag into Won runs the PP-4
  completeness gate; deleteProspect full cascade incl. file deletion and
  attributed-lead survival; updatePartner partial edit + deletePartner
  attribution-nulling with the prospect kept in Won as history. 1 new E2E
  (journey3): "founder V4: partners board drag opens the stage form; edit +
  delete from detail" — drag Lead→Didn't Answer with a pre-checked number,
  drag back to Lead with no form, edit company name via modal, delete with
  confirm, card gone from the board.
- Verdict: PASS.

## Run 021 — 2026-08-11 — Uploads-durability incident fix (UPLOADS_DIR, missing-file states, proof replace)
- Suites/commands: `npm run typecheck` (tsc clean) · `npm run build`
  (production build clean; new benign Turbopack "dynamic filesystem
  access" warnings from the env-dependent uploads path — see the
  IMPLEMENTATION.md note) · `npx vitest run` (84) · `npx playwright test`
  (full suite). Local dev, embedded Postgres (per-run instances). Plus an
  18-agent adversarial review workflow (3 lenses × verify) over the
  incident fix.
- Cases: vitest 84 passed / 0 failed / 0 skipped · Playwright 16 passed /
  0 failed / 2 skipped (the two skips are the audit opt-in specs, by
  design).
- Failures: none in the automated suites (incident under test: BUG-004).
- SPEC coverage touched: storage/attachment layer and statements services
  (no §10 pipeline rows). 1 new integration test: lost-proof fileOk flag
  + replaceStatementProof swap + the paid-only guard.
  Adversarial-review CONFIRMED findings, all fixed in-round:
  /api/health filename leak → sample shows opaque storage keys only;
  orphaned NEW file when the replace transaction fails → cleanup catch
  deletes it; silently-broken recording players → "Recording file
  missing" fileOk badge on prospect detail; dead proof link on the
  closer Payments page → missing-file badge; printable statement
  document overclaiming "Payment proof on file" → line omitted when the
  blob is gone. One confirmed pre-existing tradeoff deliberately
  ACCEPTED, not fixed: public /api/health disclosure (IMPLEMENTATION.md
  note, Entry 018).
- Verdict: PASS.

## Run 022 — 2026-08-12 — Logo fixes round (statement-document mark, header home links)
- Suites/commands: `npm run typecheck` (tsc clean) · `npm run build`
  (production build clean) · `npx vitest run` (84) · `npx playwright
  test` (full suite). Local dev, embedded Postgres (per-run instances).
- Cases: vitest 84 passed / 0 failed / 0 skipped · Playwright 16 passed /
  0 failed / 2 skipped (the two skips are the audit opt-in specs, by
  design).
- Failures: none.
- SPEC coverage touched: none (UI-only branding/navigation round — real
  B-Systems mark on the printable statement document, header logos link
  to the current app's landing; no §10 pipeline rows).
- Verdict: PASS.

## Run 023 — 2026-08-12 — Per-lead team chat with @mentions (founder V5)
- Suites/commands: `npm run typecheck` (tsc clean) · `npm run build`
  (production build clean) · `npx vitest run` (92) · `npx playwright
  test` (full suite). Local dev, embedded Postgres (per-run instances).
  Plus a 26-agent adversarial review workflow (security / correctness-UX
  / consistency lenses) over the feature.
- Cases: vitest 92 passed / 0 failed / 0 skipped · Playwright 16 passed /
  0 failed / 2 skipped (the two skips are the audit opt-in specs, by
  design).
- Failures: none in the automated suites.
- SPEC coverage touched: no §10 pipeline rows — new comments/notifications
  surface (ADR-036). 8 new comments integration tests (mentionable sets
  per bucket incl. role-change drop-out, mention word-boundary cases,
  notification routing, cascade delete, zod body limits); the backup
  roundtrip now exercises leadComment; security-rbac e2e extended
  (cross-agent comment → 403); journey3 e2e extended (admin posts a
  mention, chip renders). Adversarial review CONFIRMED 17 findings — all
  fixed pre-ship except one deliberately ACCEPTED behavior (an unresolved
  @mention fails silently server-side and renders as plain text without a
  chip — IMPLEMENTATION.md note). The two HIGH UI findings fixed
  pre-ship: mention-suggestion popup clipped by the card's
  overflow:hidden (suggestions now render in-flow) and the newest message
  scrolled out of view (thread now auto-scrolls to the newest message).
- Verdict: PASS.

## Run 024 — 2026-08-12 — SSL audit round (scheme cleanliness + logout downgrade fix)
- Suites/commands: `npx vitest run` (92) · `npx playwright test` (full
  suite) — re-run green after the logout fix. Local dev, embedded
  Postgres (per-run instances). Plus a 3-agent audit workflow over the
  founder's production "Not secure" report: absolute-URLs lens,
  redirect-downgrade lens (incl. reading the installed Next 16.3 and
  next-auth 5 beta sources), badge-causes/hardening lens.
- Cases: vitest 92 passed / 0 failed / 0 skipped · Playwright 16 passed /
  0 failed / 2 skipped (the two skips are the audit opt-in specs, by
  design).
- Failures: none in the automated suites. Audit finding fixed in-round:
  BUG-005 — logout's signOut({redirectTo}) absolutized "/login" against
  the proxy-reported x-forwarded-proto, emitting an http:// Location
  behind a misreporting proxy (fixed in src/lib/auth/actions.ts, commit
  ce5ff36).
- SPEC coverage touched: none (no §10 pipeline rows — transport/auth
  posture audit). Audit conclusion: the app is scheme-clean — zero
  external scripts/fonts/CDN/analytics (mixed content impossible),
  every browser-loaded resource same-origin relative, no absolute-URL
  construction, empty next.config, middleware redirects relativized by
  Next itself. HSTS + http→https redirect deliberately DEFERRED
  (IMPLEMENTATION.md note).
- Verdict: PASS (code side; the "Not secure" badge itself is
  host/Cloudflare TLS configuration — founder action, Entry 021 (h)).

## Run 025 — 2026-08-13 — Full Arabic ⇄ English translation round (ADR-037)
- Suites/commands: `npm run typecheck` (tsc clean) · `npm run build`
  (production build clean) · `npx vitest run` (92) · `npx playwright
  test` (full suite incl. NEW e2e/i18n.spec.ts). Local dev, embedded
  Postgres (per-run instances).
- Cases: vitest 92 passed / 0 failed / 0 skipped · Playwright 17 passed /
  0 failed / 2 skipped (the two skips are the audit opt-in specs, by
  design).
- Failures: none.
- SPEC coverage touched: no §10 pipeline rows — presentation layer only
  (engine constants stay English in code, DB, and API payloads;
  translation happens at render, ADR-037). Because the EN output stayed
  byte-identical, the WHOLE pre-existing suite (unit + integration + e2e
  journeys 1–5) passed UNCHANGED — itself the regression proof for the
  string externalization. New coverage: e2e/i18n.spec.ts — toggle →
  <html dir="rtl" lang="ar"> + Arabic heading → Arabic login flow → back
  to EN from the app header.
- Verdict: PASS. Known limits logged (Entry 022 items (i)/(j)):
  server-side error strings remain English pending an error-code scheme;
  ByteForce thin-page metadata titles partly English; two Arabic
  terminology choices awaiting founder review.

## Run 026 — 2026-08-13 — Founder board-UX fixes round (card overflow, whole-card open, drag layering)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (92) ·
  `npx playwright test journey3 journey4 journey5 qa-sweep i18n`
  (targeted drag flows + responsive sweep + i18n) · `npx playwright
  test` (full suite). Local dev, embedded Postgres (per-run instances).
- Cases: vitest 92 passed / 0 failed / 0 skipped · Playwright targeted
  10 passed / 0 failed · Playwright full 17 passed / 0 failed / 2
  skipped (the two skips are the audit opt-in specs, by design).
- Failures: none in the final runs. One transient full-suite vitest
  startup failure ("Vitest failed to find the runner" / describe
  context undefined, all 8 files, zero tests collected) cleared on
  rerun with no code change — environmental, not reproducible, no bug
  filed.
- SPEC coverage touched: none (no §10 pipeline rows — presentation-only
  board card fixes: .bcard text clamp, whole-card click-through with a
  post-drag click guard, drag-origin column layering). Drag/commit
  behavior unchanged; EN rendered output byte-identical, so journeys
  3–5 passing unchanged is the regression proof.
- Verdict: PASS.

## Run 027 — 2026-08-13 — Founder board-UX round, part 2: Owner select empty in the board's stage forms (ADR-038)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (92) ·
  `npx playwright test` (full suite). Local dev, embedded Postgres
  (per-run instances).
- Cases: vitest 92 passed / 0 failed / 0 skipped · Playwright full 17
  passed / 0 failed / 2 skipped (the two skips are the audit opt-in
  specs, by design). Full e2e wall time 3.9m.
- Failures: none in the final runs. Two environmental notes: (1) Run
  026's "transient" vitest startup failure (runner not found, 8 files,
  zero tests collected) is now root-caused — it reproduces
  deterministically when vitest is launched from a lowercase
  drive-letter cwd (`d:/CRM`) and clears from `D:/CRM`; environmental
  (Windows path-casing in module resolution), not a code bug, no
  in-repo fix. (2) One Playwright attempt hung in global-setup — the
  embedded e2e Postgres finished initdb but the postmaster never
  started (no log, no postmaster.pid) and pg.start() polled forever;
  killed the run tree and reran clean. Matches the zombie-instance
  caveats already documented in scripts/local-postgres.ts; no bug
  filed.
- SPEC coverage touched: no §10 pipeline rows changed — a data-source
  fix for the Owner select in the V2 §3 admin/sales stage forms
  (ADR-038): listBsOwnerReps() auto-provisions bsystems SalesRep cards
  from active bsystems_sales accounts; all five bsystems Owner call
  sites switched. EN rendered output stayed byte-identical (the new
  option labels are DB data, not literals), so journeys 3–5 passing
  unchanged is the regression proof for the board/detail/partners
  forms.
- Verdict: PASS.

## Run 028 — 2026-08-14 — "Didn't answer" flag feature round (ADR-039)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (93 —
  one NEW integration test) · `npx playwright test` (full suite incl.
  NEW e2e/no-answer.spec.ts). Local dev, embedded Postgres (per-run
  instances).
- Cases: vitest 93 passed / 0 failed / 0 skipped · Playwright full 18
  passed / 0 failed / 2 skipped (the two skips are the audit opt-in
  specs, by design). Full e2e wall time 4.7m.
- Failures: none.
- SPEC coverage touched: none of the §10 rows change — the flag is
  deliberately outside the transition tables (ADR-039, mirrors
  ready_to_close V2 §3). New coverage: (unit) toggle persists on/off,
  both moves activity-logged (no_answer / no_answer_cleared, stages
  null), no notification, idempotent re-clear; (e2e) admin flags a
  New-column card → "No answer" badge on the card AND the lead detail
  header → clears it → badge gone, card never leaves its column; (e2e)
  an agent cannot toggle another agent's lead (403 — security-rbac
  extension, same wall as /ready). Existing EN strings byte-identical;
  the three new strings shipped as Msg {en, ar}.
- Verdict: PASS.

## Run 029 — 2026-08-14 — ByteForce board intake-column fix round (ADR-040)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (93) ·
  `npx playwright test` (full suite; journey1 extended with the
  New-column assertion). Local dev, embedded Postgres (per-run
  instances).
- Cases: vitest 93 passed / 0 failed / 0 skipped · Playwright full 18
  passed / 0 failed / 2 skipped (the two skips are the audit opt-in
  specs, by design). Full e2e wall time 3.9m.
- Failures: none. (One tsc round during development: Prisma's `in`
  filter rejects the readonly INTERNAL_STAGES tuple — fixed by
  spreading into a mutable array before any run was recorded.)
- SPEC coverage touched: §6.3's board definition changes under founder
  override (ADR-040) — display only, no §10 transition rows. journey1
  now proves a freshly added lead renders on /byteforce/crm (New
  column) BEFORE its first transition; the rest of journey1 passing
  unchanged shows the five original columns behave identically.
- Verdict: PASS.

## Run 030 — 2026-08-14 — No-answer auto-clear round (ADR-039 addendum)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (94 —
  one NEW integration test) · `npx playwright test` (full suite). Local
  dev, embedded Postgres (per-run instances).
- Cases: vitest 94 passed / 0 failed / 0 skipped · Playwright full 18
  passed / 0 failed / 2 skipped (the two skips are the audit opt-in
  specs, by design). Full e2e wall time 4.4m.
- Failures: none.
- SPEC coverage touched: no §10 rows change — the clear rides inside
  applyLeadEvent's existing transition transaction (same update as the
  stage write). New coverage: flagged lead + successful stage move →
  noAnswer false + exactly one "no_answer_cleared" activity row;
  moving an unflagged lead adds no cleared row (no noise).
- Verdict: PASS.

## Run 031 — 2026-08-14 — To-Do page round (ADR-041)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (98 —
  NEW todo.integration.test.ts, 4 tests) · `npx playwright test` (full
  suite incl. NEW e2e/todo.spec.ts). Local dev, embedded Postgres
  (per-run instances).
- Cases: vitest 98 passed / 0 failed / 0 skipped · Playwright full 19
  passed / 0 failed / 2 skipped (the two skips are the audit opt-in
  specs, by design). Full e2e wall time 4.0m.
- Failures: none.
- SPEC coverage touched: none of the §10 rows — a read-only projection
  (ADR-041). New coverage: (unit) Cairo-day windowing across the
  midnight boundary (early-Cairo-morning instant counts as today,
  yesterday as overdue, tomorrow excluded); latest-record-only
  selection (superseded follow-ups never resurface; leads that left the
  stage drop off); role scoping (agent own / sales internal / admin
  all); admin extras (live meeting + pending statement + open milestone
  today, completed milestones excluded, extras hidden from sales).
  (e2e) admin creates a lead, moves it to Following Up dated today via
  the API, sees the row on /b-systems/todo, clicks through to the lead.
- Verdict: PASS.

## Run 032 — 2026-08-14 — Leads-list filters + ordering round
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (100 —
  NEW lead-sort.test.ts, 2 pure unit tests) · `npx playwright test`
  (full suite; qa-sweep re-covers /b-systems/leads with the new filter
  form at all five widths). Local dev, embedded Postgres (per-run
  instances).
- Cases: vitest 100 passed / 0 failed / 0 skipped · Playwright full 19
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.1m.
- Failures: none.
- SPEC coverage touched: none of the §10 rows — presentation-layer
  filtering/ordering over the existing V2 §2.2 list. New coverage:
  stagePriority ranking (negotiation > sending_proposal >
  meeting_setting > following_up > new, terminals last, unknowns
  bottom) and the three sort orders incl. input non-mutation.
- Verdict: PASS.

## Run 033 — 2026-08-14 — ByteForce board parity round (ADR-042)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (100 —
  the A-7 drag-rejection case REWRITTEN to assert the founder-approved
  drag behavior, count unchanged) · `npx playwright test` (full suite
  incl. NEW e2e/byteforce-board.spec.ts). Local dev, embedded Postgres
  (per-run instances).
- Cases: vitest 100 passed / 0 failed / 0 skipped · Playwright full 20
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.1m.
- Failures: none.
- SPEC coverage touched: A-7 overridden by founder directive (ADR-042)
  — the internal pipeline now accepts drag events; the engine's drag ==
  matching action (same group, same §10 trigger), asserted in the
  rewritten transition test (T-1 with follow_up/initial on drag
  new→following_up). New e2e: drag on /byteforce/crm opens the internal
  follow-up form, confirm moves the card; didn't-answer chip toggles on
  the board; whole-card click opens the lead. journey1 + qa-sweep
  passing unchanged over the new client board is the regression proof
  for the rewrite of CrmBoardBody.
- Verdict: PASS.

## Run 034 — 2026-08-14 — Lead archive round (ADR-043)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (101 —
  one NEW integration test) · `npx playwright test` (full suite incl.
  NEW e2e/archive.spec.ts + an /archive 403 line in security-rbac).
  Local dev, embedded Postgres (per-run instances).
- Cases: vitest 101 passed / 0 failed / 0 skipped · Playwright full 21
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.1m.
- Failures: none.
- SPEC coverage touched: no §10 rows — archive is orthogonal to the
  pipeline (the stage survives). New coverage: (unit) archiving hides
  the lead from listBsLeads default / internalDashboard.totalLeads /
  todoFor, appears under { archived: true }, unarchive restores with
  stage + archivedAt cleared, both moves activity-logged; (e2e) archive
  from the detail (inline confirm) → header badge → gone from board and
  default Leads view → present under ?view=archived → unarchive →
  back on the board; (e2e) a foreign agent gets 403 on /archive.
- Verdict: PASS.

## Run 035 — 2026-08-14 — Batch hardening round (adversarial review fixes)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (106 —
  five NEW tests) · `npx playwright test` (full suite). Local dev,
  embedded Postgres (per-run instances).
- Cases: vitest 106 passed / 0 failed / 0 skipped · Playwright full 21
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.1m.
- Failures: none.
- SPEC coverage touched: T-0 added as the internal pipeline's generic
  move id (drag back to intake — ADR-042 addendum; outside the §10.1
  rows, mirrors B-1/PP-3's fallback role), asserted in the transition
  test. New coverage: (unit) archived leads are read-only — stage
  events, ready-to-close, no-answer, and edits all reject with
  "Unarchive this lead first" and operability returns on unarchive;
  B-6 groupless proposal-sent return never resurfaces the stale
  follow-up (the proposal is the latest record); a stale arranged
  meeting never resurfaces past a newer unarranged one (control case
  included); Cairo spring-forward-at-midnight day (2026-04-24) starts
  at the first EXISTING instant with the eve keeping its last hour and
  windows contiguous; fall-back day contiguous. The unchanged e2e suite
  (21/2) is the regression proof for the board toast change, the
  detail-page archived gating, and the To-Do query restructure.
- Verdict: PASS.

## Run 036 — 2026-08-14 — Leads filter sidebar + universal search
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (112 —
  six NEW tests) · `npx playwright test` (full suite incl. NEW
  e2e/leads-filters.spec.ts). Local dev, embedded Postgres (per-run
  instances, now UTF8 — ADR-044).
- Cases: vitest 112 passed / 0 failed / 0 skipped · Playwright full 22
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 3.2m.
- Failures: three during the round, all fixed before the final run —
  (1) BUG-006: /b-systems/leads?q=<arabic> returned 500 (22P05,
  WIN1252 cluster) — fixed by ADR-044 and now covered both unit and
  e2e; (2) a self-inflicted 400 in the new spec (B-Systems lead
  creation requires companyName); (3) brand-auditor FAIL on the
  disclosure caret — logical borders with a fixed 45° rotation point
  sideways under dir="rtl" — fixed with mirrored [dir="rtl"] rotations
  and re-verified by screenshot in Arabic at 390px (the rest of the
  diff audited clean: tokens only, correct brand scope, no pink/
  gradient misuse, every new string a bilingual Msg).
- SPEC coverage touched: no §10 rows — filtering and search are read-side
  only. New coverage: (unit) listBsLeads search hits the NAME (partial,
  case-insensitive), the COMPANY, the NUMBER, one query hitting a name
  here and a company there, a spaced/punctuated digits query
  ("010 123" and "010-1234-567" → 0101234567), an ARABIC name and
  company, no-match, and composition with the owner bucket + the
  archived view; (e2e) admin searches a partial number with a space,
  sees exactly one row, gets the "No leads match these filters." empty
  state on a dead query, resets via Clear filters, round-trips an Arabic
  lead through the API and the search box, and at 390px finds the
  sidebar collapsed behind the Filters disclosure (opens it, the query
  is preserved). qa-sweep passing unchanged at 1440/1024/768/560/390 is
  the regression proof for the new grid layout.
- Verdict: PASS.

## Run 037 — 2026-08-14 — "Organic" lead type
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (114 —
  two NEW tests) · `npx playwright test` (full suite, unchanged set).
  Local dev, embedded Postgres (per-run instances).
- Cases: vitest 114 passed / 0 failed / 0 skipped · Playwright full 22
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 3.3m.
- Failures: none.
- SPEC coverage touched: §5 lead fields — the lead TYPE set grows from
  four to five (cold_call, event_data, personal_connection,
  campaign_lead, organic); no §10 rows (type never gates a transition).
  New coverage: (unit) the set is exactly those five in order, every
  member has an English label AND a distinct Arabic translation, and
  createLeadSchema accepts "organic" while still refusing an unknown
  type; the created lead stores and renders it. The unchanged e2e suite
  is the regression proof that every existing type dropdown (both
  brands' add/edit forms, the partner add-lead form, the leads filter
  sidebar) still renders and submits — they all map over LEAD_TYPES.
- Verdict: PASS.

## Run 038 — 2026-08-14 — Search + filters on the CRM boards
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (116 —
  two NEW tests) · `npx playwright test` (full suite incl. a NEW second
  test in e2e/leads-filters.spec.ts). Local dev, embedded Postgres
  (per-run instances).
- Cases: vitest 116 passed / 0 failed / 0 skipped · Playwright full 23
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.5m.
- Failures: one during the round, fixed before the final run — the
  390px leg of the Leads spec asserted the sidebar starts CLOSED on a
  URL that already carried ?q=; the panel now opens itself when a
  filter is active, so the spec was corrected to assert both halves of
  that behavior (closed with no filters, auto-open with one).
- SPEC coverage touched: no §10 rows — board filtering is read-side.
  New coverage: (unit) listBsLeads narrows by TYPE server-side and
  composes type+search; "any"/undefined mean no narrowing; listOwnLeads
  takes the same search/type narrowing while its ownership scope still
  holds (another owner's lead never leaks in, whatever the query says);
  (e2e) admin filters the B-Systems board by search — the matching card
  stays, the others go — the panel reopens showing the applied query,
  Clear filters restores the full board, a type with no cards shows the
  board's "No cards match these filters." state, and the ByteForce
  board filters and clears the same way. qa-sweep passing unchanged on
  /b-systems/crm and /byteforce/crm at 1440/1024/768/560/390 is the
  regression proof that the inline panel does not disturb the
  full-bleed board's alignment or introduce overflow.
- Verdict: PASS.

## Run 039 — 2026-08-14 — Undo (ADR-045)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (126 —
  ten NEW tests in the NEW src/lib/services/undo.integration.test.ts) ·
  `npx playwright test` (full suite incl. NEW e2e/undo.spec.ts). Local
  dev, embedded Postgres (per-run instances).
- Cases: vitest 126 passed / 0 failed / 0 skipped · Playwright full 24
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.3m.
- Failures: three during the round, all fixed before the final run —
  (1) two undo tests written against assumptions that did not hold (the
  stage label is "Following Up", and backdating only the NEWEST entry
  fakes a state expiry cannot produce); (2) a real design correction
  found while fixing them — undo now retires the user's other pending
  entries so it is ONE step, never a stack offering inverses its own
  application has invalidated; (3) after the undo pill landed,
  getByLabel("Search") in the filters spec matched the pill too (its
  accessible name reads "Undo: Added Sidebar Search Lead") — the spec's
  locators are exact now.
- SPEC coverage touched: no §10 rows change — undo REVERSES a row's
  effect, it never introduces a transition (every application writes an
  ActivityLog row with trigger "undo"). New coverage: (unit) each
  allowlisted kind restores its prior state — stage event (stage back,
  created follow-up gone, entry spent, second call refused), no-answer,
  ready-to-close, archive/unarchive, field edit (only edited fields
  restored), lead create (deletes the fresh lead; REFUSES once it has
  history), prospect stage event; and the guards — another user can
  neither see nor apply it, an expired entry is neither offered nor
  applied (and is retired), a fingerprint mismatch after a colleague's
  move refuses without touching anything, a Won transition is never
  undoable and silences the button, and money moves (milestone check)
  plus deletions retire pending entries. (e2e) admin moves a card on the
  board, the pill names that exact move, one click puts the card back in
  New and the pill disappears; deleting leaves it quiet.
- Verdict: PASS.

## Run 040 — 2026-08-17 — Same-stage records (ADR-046)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (138 —
  eight NEW tests in the NEW src/lib/services/same-stage.integration.test.ts
  plus four NEW engine cases in transition.test.ts) · `npx playwright
  test` (full suite incl. NEW e2e/same-stage.spec.ts). Local dev,
  embedded Postgres (per-run instances).
- Cases: vitest 138 passed / 0 failed / 0 skipped · Playwright full 25
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.4m.
- Failures: one during the round, fixed before the final run — the new
  e2e asserted the rendered follow-up date as "8 Sep 2026, 15:30", but
  en-GB abbreviates September as "Sept" on this ICU; the assertion is a
  regex tolerating both (the day/year/time carry the proof).
- SPEC coverage touched: no §10 row changes — the three new actions are
  founder rows OUTSIDE the tables (triggers FU-AGAIN, NEG-DUE,
  MTG-RESCHEDULE) that resolve to the card's current stage. New
  coverage: (engine) follow_up_again is offered from Following Up on
  internal/bsystems/partners and returns from===to with the follow-up
  group; negotiation_follow_up is bsystems-only and carries the new
  after_negotiation context; reschedule_meeting returns the MEETING
  group (not T-7's in-place meeting_reschedule) on all three; each is
  refused from a stage that does not own its record and terminal stages
  offer none. (integration) a second follow-up is created without the
  stage moving, logged as group_added with no from/to, and the To-Do
  swaps to the NEW date while the superseded one leaves Overdue; the
  agent light form (no time) defaults to 09:00 Cairo; undo names the
  record ("Recorded another follow-up on …") and removes exactly it;
  the partnership pipeline behaves identically; the negotiation
  response date reaches the To-Do while the stale Following-Up record
  never resurfaces in Negotiation; a rescheduled meeting supersedes the
  old one on the To-Do and the old one does not linger in Overdue.
  (e2e) the admin presses "Log another follow-up" on the lead detail,
  saves a new date, sees two follow-up records and the card still in
  the Following Up column.
- Verdict: PASS.

## Run 041 — 2026-08-17 — Assign a lead to an agent or partner (ADR-047)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (146 —
  eight NEW tests in the NEW src/lib/services/assign.integration.test.ts)
  · `npx playwright test` (full suite; e2e/security-rbac.spec.ts gained
  a NEW assertion). Local dev, embedded Postgres (per-run instances).
- Cases: vitest 146 passed / 0 failed / 0 skipped · Playwright full 25
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.3m.
- Failures: none.
- SPEC coverage touched: no §10 rows — assignment is ownership, not a
  transition. New coverage: (unit) an assignment moves the lead onto the
  target's board (listOwnLeads) and off the previous owner's; ownerType
  derives per role (agent / partner / internal) and the owner-bucket
  queries follow; partnerId AND source survive a handover on a
  PP-5-attributed lead; the new owner gets one "assigned" notification
  carrying the leadId; the assignment is activity-logged with the
  admin's label; the To-Do projection follows the new owner; undo
  restores the previous ownerUserId + ownerType; and the guards refuse
  admins, ByteForce staff, deactivated accounts, pending registrations,
  unknown users, archived leads and cross-brand leads. listAssignableOwners
  returns only live approved agents/partners/internal sales.
  (e2e) an agent POSTing /api/b-systems/leads/:id/assign gets 403 —
  the wall is requireBsAdmin, so an agent can neither push a lead onto
  a colleague nor pull one to themselves.
- Verdict: PASS.

## Run 042 — 2026-08-17 — Dial + the call sheet (ADR-048)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (150 —
  four NEW tests in the NEW src/lib/phone-dial.test.ts) · `npx
  playwright test` (full suite incl. the NEW e2e/call-sheet.spec.ts,
  two tests). Local dev, embedded Postgres (per-run instances).
- Cases: vitest 150 passed / 0 failed / 0 skipped · Playwright full 27
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.4m.
- Failures: none in the suites. The brand-auditor subagent on the diff
  returned FAIL and was fixed before the commit — see the coverage note.
- brand-auditor (pre-commit, on the diff): one BLOCKING finding and five
  more, all fixed. (1) BLOCKING — .card-dial filled solid --color-accent,
  which is the WON cue in both brands (B-Systems Signal Pink /
  ByteForce orange = --color-stage-won-accent) and would have repainted
  every card in every column with it, at a size where white-on-accent
  measures 3.13:1 / 3.34:1 against the 4.5:1 AA floor; it is now an
  outlined link-ink mono chip, AA-clean in both brands and legible as an
  ACTION rather than a status. (2) .call-cta-number carried a gratuitous
  opacity: .9 on the most important string on the page — removed.
  (3) the number had no bidi isolation, so a "+20 100 …" run reorders
  under dir="rtl" — now direction: ltr + unicode-bidi: isolate and
  dir="ltr" on the span (the first place in the repo this bites).
  (4) the aria-label used a hand-rolled .replace instead of the
  canonical formatMsg composer. (5) the dial chip used --font-body for
  an uppercase micro-chip where every sibling uses --font-mono.
  (6) eleven strings in the new dict/call.ts were byte-for-byte
  duplicates of dict/crm's leadDetail — deleted; the call sheet reads
  the lead detail's own labels, so the two can never drift. Plus three
  cleanups: hover transitions for the new controls, the handset glyph
  no longer hidden at ≤560px (the very device the page is for), and the
  lead-detail Call button moved from accent to primary so the page has
  one pink object (Ready to close), not two. Everything else passed:
  zero hardcoded colors/fonts/radii, logical properties throughout,
  every string a Msg, no emoji, correct brand scope both sides.
- SPEC coverage touched: no §10 rows — the call sheet is read-only.
  New coverage: (unit) tel: sanitising strips spaces / dashes / dots /
  brackets, keeps an international prefix, normalises a 00 prefix to +,
  and returns null for a number with no digits. (e2e) the Call chip on
  a board card navigates to the call sheet — proving it neither drags
  the card nor triggers the whole-card navigation; the dial button
  carries the accessible name "Call now — +20 100 123-4567" (the number
  as typed) while its href is the sanitised "tel:+201001234567"; the
  sheet shows the lead's company, industry, position and requirements,
  a mailto: link for the email, and the Details / Latest update / Stage
  records / History sections; the lead-detail header's Call button
  reaches the same page; the sheet has NO horizontal overflow at
  1440/1024/768/560/390 (the §15 sweep, run in this spec because the
  page needs a lead id and qa-sweep's list is id-free); and an agent
  opening another owner's call sheet URL gets the not-found page —
  requireLeadAccess holds on the new route.
- Verdict: PASS.

## Run 043 — 2026-08-17 — Permanent user deletion (ADR-049)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (155 —
  five NEW tests in the NEW
  src/lib/services/user-delete.integration.test.ts) · `npx playwright
  test` (full suite; e2e/security-rbac.spec.ts gained a NEW assertion).
  Local dev, embedded Postgres (per-run instances).
- Cases: vitest 155 passed / 0 failed / 0 skipped · Playwright full 27
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.4m.
- Failures: none.
- SPEC coverage touched: no §10 rows. New coverage: (unit) one fixture
  carrying EVERY reference a user can hold — agent profile + CV
  attachment, roles, a notification, an undo entry, two owned leads, a
  comment, a follow-up they owned, and a statement that paid them — is
  deleted and each reference asserted where ADR-049 says it lands: the
  account, roles, PortalRep, the CV attachment row, the notifications
  and the undo entries are GONE; both leads survive with ownerUserId
  null + ownerType "admin" and one "owner_deleted" activity row each;
  the comment survives unlinked with its authorLabel; the follow-up
  survives with ownerPortalRepId null; the statement survives with
  closerUserId null and closerLabel intact; their old activity rows keep
  their denormalised actor label and the deletion itself is logged
  ("user_deleted"). A partner COMPANY survives its login (Partner.userId
  nulled, the referred lead's partnerId untouched). Self-delete,
  bootstrap-admin delete and an unknown id are all refused with nothing
  destroyed. The delete retires the acting admin's pending undo entry
  (never undoable). And a control: deactivating leaves the lead with its
  owner, proving Remove and Delete are genuinely different.
  (e2e) an agent DELETEing /api/b-systems/users/:id gets 403.
- Verdict: PASS.

## Run 044 — 2026-08-17 — Partners & Agents: agent cards + PP-4a (ADR-050)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (164 —
  NINE new tests in src/lib/services/partners.integration.test.ts) ·
  `npx playwright test` (full suite; NEW spec
  e2e/partners-agents.spec.ts, and journey3 + qa-sweep + security-rbac
  updated for the founder-directed rename). Local dev, embedded
  Postgres (per-run instances).
- Cases: vitest 164 passed / 0 failed / 0 skipped · Playwright full 28
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 3.9m.
- Failures: none. One defect was caught by the new tests before the
  commit: `persistGroup` (leads.ts) had no arm for the `won_agent`
  group, so every agent Won threw "Group payload does not match
  required" from inside the transaction — the gate is consumed by the
  side effect, not written as a child record, exactly like won_partner.
- SPEC coverage touched: §7.2's Won gate now has a second form (PP-4a,
  a founder row outside the §10.2 table, named like the other non-§10
  rows). PP-1/PP-2/PP-3 are re-exercised on an AGENT card to prove the
  pipeline is genuinely shared, not copied.
  New coverage: (unit) kind-conditional validation both ways — a
  partner card without companyName or without businessActivity is
  rejected on those paths and an unlabelled payload still defaults to
  "partner", while an agent card parses AND SAVES with nothing but a
  name and a number (every other column null, stage lead), rejects a
  malformed number, and rejects a missing name; the strictness that left
  card creation is proved to live at the gate instead — a bare card is
  refused four times over, once per missing field, each with its own
  named message (address, then speciality, then the sign-in email, then
  the password, then the 8-character rule), with nothing created until
  the gate is complete and the resulting PortalRep carrying values that
  existed only in the gate; the kind is immutable (an edit naming
  companyName on an agent card leaves the column null and the kind
  unchanged) while a PARTNER card still refuses an emptied company name;
  a full agent journey — didn't answer → alternative number
  auto-returns to Lead (PP-2) → follow-up → Won — where the partner gate
  is REFUSED on an agent card, an 8-character-short password is
  refused with nothing created, and the complete gate produces a User
  (name, phone, active, registrationStatus "approved", a
  bcrypt-verifiable password, the passwordPlain copy), the
  bsystems_agent role, the PortalRep profile (first/last/address/
  speciality), the card's agentUserId, the PP-4a activity row — and NO
  directory Partner; a converted agent appears in listAgentsDetailed()
  and NOT in listPartners(), while a partner card converted alongside it
  still produces its directory Partner and no agent profile; duplicate
  email and duplicate phone are each refused with the signup path's
  message, both cards stay in Lead and nothing is written; the CV
  uploaded with the card is visible on the card, absent from the
  recordings list, and after conversion is the PortalRep's CV with the
  SAME storage key (moved, not copied) and the file still readable; and
  a public signup creates a pending user and NO PartnerProspect.
  (e2e) the new spec creates an agent card through the UI with ONLY a
  name, a number and a CV (kind picker → signup field set), asserts the
  kind chip and data-kind on the board and the CV on the card, follows
  up, opens the Won gate — where the name and number are prefilled, the
  speciality box is provably EMPTY, and the admin types address,
  speciality, email and password — converts, and then
  signs in AS THAT AGENT with the admin-set email + password, landing on
  /b-systems/crm — with the Agents section listing them, the Partners
  directory not, and the Registrations approval queue never mentioning
  them.
- Verdict: PASS.

## Run 045 — 2026-08-17 — The data-entry role (ADR-051)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (174 —
  TEN new tests in the NEW
  src/lib/services/data-entry.integration.test.ts) · `npx playwright
  test` (full suite; NEW spec e2e/data-entry.spec.ts). Local dev,
  embedded Postgres (per-run instances).
- Cases: vitest 174 passed / 0 failed / 0 skipped · Playwright full 30
  passed / 0 failed / 2 skipped (audit opt-in skips, by design). Full
  e2e wall time 4.9m.
- Failures: none in the end. Two were found and fixed during the round.
  (i) The new e2e's first draft asserted 403 against invented lead ids
  and got 404 — `requireLeadAccess` resolves the id BEFORE the role, so
  those assertions were proving "no such row", not "no such right". Every
  refusal now runs against a REAL id: the admin's own lead, and the
  data-entry user's own card. (ii) The new spec then broke journey 5 in
  the full run only: the suite shares one seeded database and journey 5
  drags a specific card by position, so the two leads and two cards this
  spec adds pushed "Fresh Deal" down the New column and the drag missed.
  The spec now deletes everything it created (via the admin) before it
  ends — worth remembering for any future spec that writes to the
  B-Systems board.
- SPEC coverage touched: no §10 rows (a role, not a transition).
  New coverage: (unit) a lead entered by a data-entry user lands
  ownerType "internal" with ownerUserId AND salesRepId null in stage
  "new" — A-6's unassigned state, not a new one — carries
  createdByUserId, and broadcasts a `needs_owner` notification to every
  admin (userId null) deep-linked by leadId; the admin finds exactly
  that lead under the new "Unassigned" owner filter and an OWNED lead is
  absent from it; assigning it (ADR-047) removes it from the queue while
  the creator stays on record; a data-entry account never appears in
  listAssignableOwners; a card they add carries the creator and sits in
  intake. The correction rule is proved from four directions: allowed
  while the lead is untouched, refused the moment it moves a stage,
  refused as soon as it has an owner even in intake, refused outright on
  someone else's entry, refused on a CONVERTED card but allowed on an
  intake one — and refused for anyone who is not a data-entry user at
  all (an admin holding the role too goes through the admin door). Their
  own view lists only their rows and flips each one to read-only once it
  moves.
  (e2e) the qa-sweep gained the new page — console-clean and free of
  horizontal overflow at 1440/1024/768/560/390, signed in as the seeded
  data-entry account. And a real data-entry session: signs in and lands on its ONE page,
  has no CRM/Users/Won-Leads nav, ADDS a lead and an agent card through
  the UI, sees the lead as "Waiting for an owner", creates a second card
  through the API (201) and CORRECTS it (200) — then is refused 403 on
  thirteen mutations against real ids, including a stage move on its own
  card, every mutation of an admin's lead (event, assign, archive,
  ready, no-answer, PATCH, comment), Users create/update, reps,
  registrations approval and milestones, plus DELETE of its own card;
  and every admin page URL bounces it back to its own landing rather
  than to a sign-in form. The admin then finds the entered lead waiting
  under ?owner=unassigned while their own owned lead is not there.
- Verdict: PASS.

## Run 046 — 2026-08-17 — Accounting Phase 1: schema + piaster engine + importer (ADR-052)
- Suites/commands: `npx tsc --noEmit` (clean — after excluding the two
  gitignored reference archives from the sweep, which contributed ~484
  pre-existing alien errors) · `npx vitest run` (216 = baseline 174 +
  42 new in src/lib/accounting/engine.test.ts and
  import.integration.test.ts) · `npx playwright test` (untouched
  baseline). Local dev, embedded Postgres (per-run instances).
- Cases: vitest 216 passed / 0 failed / 0 skipped · Playwright 30
  passed / 0 failed / 2 skipped (audit opt-in, by design), 4.9m wall.
- Failures: one during the round — the importer test first asserted 2
  stored targets after re-import, but the B-Systems fixture document
  deliberately has none (expectation fixed to 1, the ByteForce target).
- SPEC coverage touched: none (accounting is INTEGRATION-PLAN scope,
  not SPEC §10). New coverage encodes the SPA's business rules at
  piaster scale: cash basis (a late payment lands in its paidMonth, a
  pending item only in A/R); approval-gates-cash (on-hold expenses
  absent from spend/net/treasury, present in A/P); auto-payroll
  derivation (start month, effective-dated raise, deactivation-forward,
  payrollPaid approval marks, LINKED manual row replaces the auto row
  for its month while an UNLINKED one adds on top, memberUpsert
  same-month replacement with partial patches); media pass-through
  (only the fee in profit, budget washes through treasury, held ≠
  debt); loans (partial repayment, floor at zero, the 50-piaster
  settlement epsilon proved from both sides — 50 settles, 51 stays
  open, and totals still carry the 50); treasury running balance
  (opening + monthly nets + moves, liveTreasury at the newest active
  month incl. future months, derived payroll draining cash only once
  approved); the derived client A/R ledger (running statement lines,
  trimmed names, no-client rows excluded); monthly P&L by type with
  the 6-month trend; department profitability (tagged income vs cost,
  media_fee as pure income, untagged overhead, all-time scope); the
  dashboard reconciliation pass. The importer proves Phase 1's
  definition of done — a representative two-company export (on-hold
  expense, mid-year raise, member leaving this month, linked manual
  payroll, legacy no-`paid`-key row, deduction/bonus payroll row,
  partially-forwarded media budget, partial loan repayment, ε-settled
  lent loan, orphan payrollPaid key, a 1,999.5-EGP amount) reproduces
  the old dashboard EXACTLY in piasters: treasury 8,550.00 · month net
  3,000.00 · A/R 3,000.00 · A/P 12,300.00 · committed salary 8,000.00 —
  and the reported numbers equal a fresh engine pass over the stored
  rows; payroll never materialises as expense rows; old-id links
  (rosterId, payrollPaid keys, mediaRef) remap onto new cuids;
  re-import replaces idempotently; a single-company file demands its
  company; junk files 400.
- Verdict: PASS.

## Run 047 — 2026-08-18 — Accounting Phase 2: the eleven screens + import UI (ADR-052)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (216 —
  unchanged from Run 046; this commit is UI + routes over the tested
  engine) · `npx playwright test` (full suite; NEW e2e/accounting.spec.ts,
  4 tests, + a 13-path accounting sweep in qa-sweep.spec.ts). Local dev,
  embedded Postgres (per-run instances).
- Cases: vitest 216 passed / 0 failed · Playwright 35 passed / 0 failed /
  2 skipped (audit opt-in, by design), ~6.1m wall.
- Failures: two during the round. (i) The new qa-sweep test (13 paths ×
  5 widths plus dev-mode first-hit compilation of 12 new pages) blew the
  60s default test timeout — it now sets 240s for itself. (ii) None
  functional. Observed and triaged as benign: the dev webserver
  occasionally prints "The destination stream closed early" when a
  Playwright navigation abandons a page mid-render; browser consoles
  stayed clean (the sweep asserts on those).
- SPEC coverage touched: none (INTEGRATION-PLAN scope). New coverage:
  (e2e) an admin books a month through the UI — adds a collected income
  (4,321 EGP), an expense that stays ON HOLD (1,111 EGP), sees the
  dashboard carry income/on-hold but NOT spend, approves the expense from
  its row and watches month net land on exactly EGP 3,210 — the cash
  basis and the approval gate proved through real screens. Founder
  decision 5 proved three ways: Media Buying visible under the ByteForce
  filter, absent from the strip under company=bsystems, and its URL
  bounces to the dashboard. The import screen ingests a minimal
  single-company export end-to-end (file input → summary), reports the
  derived totals (EGP 600 = 100 opening + 500 collected) and the
  B-Systems dashboard then shows them. The 403 matrix fires all 21
  accounting endpoints (income/expenses/payroll-paid/roster/media/loans/
  loan-payments/treasury/settings/targets/import, every method) as
  internal sales, agent AND data-entry — 63 live refusals — and each
  role's page visit bounces to its own landing; partner accounts are
  provisioned mid-flow rather than seeded, and the identical
  requireBsAdmin role list refuses them by construction. The qa-sweep
  covers all twelve accounting screens (media under ByteForce; the
  dashboard also under the B-Systems filter) at 1440/1024/768/560/390 —
  console-clean, no horizontal overflow — and the 390px mobile menu now
  asserts the Accounting nav item.
- Brand audit: the brand-auditor agent on the new UI returned FAIL
  (narrow) and both findings were fixed before commit: the generic
  "positive" status chip had reused the WON (Signal Pink) tint for
  Collected/Paid/Active/Settled/Deposit — the majority states of mature
  books, which would have drowned the Won cue (the ADR-046 precedent) —
  now an indigo intake tint; and the "Ad budget held" KPI rendered its
  money value in accent ink — the accent tone is now removed from the
  tile API entirely so it cannot drift back. A third informational
  finding (an unlabelled switcher group) also fixed. Re-audit criteria:
  zero hardcoded colors/fonts, tokens/design-system classes only, RTL
  logical properties + dir="ltr" Latin runs, every string a Msg — PASS.
- Verdict: PASS.

## Run 048 — 2026-08-18 — Vault Phase 4: schema, services, invariants (ADR-053)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run`
  (266 = baseline 216 + 50 new across
  src/lib/services/vault/{lateness,row-count}.test.ts and
  vault.integration.test.ts) · `npx playwright test` (untouched
  baseline — the new migration deploys under it). Local dev, embedded
  Postgres (per-run instances).
- Cases: vitest 266 passed / 0 failed / 0 skipped · Playwright 35
  passed / 0 failed / 2 skipped (audit opt-in, by design).
- Failures: one during the round — a new CSV-count test expected the
  all-text file ("Name,Note" over prose cells) to lose a header row,
  but the ported A-1 heuristic DELIBERATELY reads an all-text row 1 as
  data so headerless lists are never undercounted (the reference app
  documents the same limitation); the expectation was fixed to assert
  the documented behaviour. Also updated (intentionally, same commit):
  the partners cv fixture that passed a bare "PK" zip as .docx — the
  ADR-053 sniffing upgrade now REJECTS that, and the test proves both
  the rejection and that a real OOXML container still passes.
- SPEC coverage touched: none (vault is INTEGRATION-PLAN scope). New
  coverage encodes the reference app's invariants natively: the sheet
  link-XOR-file rule (Zod union at the boundary + 422 service assertion
  against final state, both directions, no orphaned rows/blobs); the
  task RESULT GATE (422 with nothing committed, whitespace text
  refused, any ONE of text/file/link passes, saved-earlier results
  count, double completion refused); LATENESS computed once at
  completion and FROZEN (late-by-3 and on-the-day cases; deadline
  edited a month out after completion — wasLate/daysLate/completedAt
  untouched; live overdue flag distinct from the frozen record; the
  pure math unit-tested for the Cairo midnight boundary, the
  21:30-UTC-is-next-day-Cairo edge, and winter UTC+2); reopening
  (clears the trio, keeps result text/files/links, logs the erased
  values, refuses open tasks, refuses archived tasks); archive-not-
  delete on all four kinds (out of default lists and counts, read-only
  while archived, restorable, archived duplicates stop clashing);
  duplicate-URL 409 handshake (warn → acknowledge → both live);
  append-only activity (create/complete/archive/restore each leave
  their entry with actor label + open→completed stages); undo of the
  SAFE mutations only (archive offers a personal snapshot-inverse,
  fingerprint refuses a changed record, task completion INVALIDATES
  pending undo); employee cards (open/overdue/completed counts,
  archived tasks excluded, deactivated cards take no new tasks but keep
  frozen history); CSV auto-count with as-of=today plus version-append
  on file replacement (predecessor Attachment rows retained); the
  upgraded sniffing (bare zip renamed .xlsx refused, binary .csv
  refused, real OOXML accepted); vault global search across the four
  kinds (archived excluded, 2-character minimum).
- Verdict: PASS.

## Run 049 — 2026-08-18 — Vault Phase 5: the six screens + e2e (ADR-053)
- Suites/commands: `npx tsc --noEmit` (clean) · `npx vitest run` (266
  passed — unchanged from Run 048; Phase 5 is UI over the tested
  services) · `npx playwright test` (40 passed / 0 failed / 2 skipped
  (audit opt-in, by design), 7.3m wall — up from 35: four vault e2e
  tests + the vault qa-sweep). Local dev, embedded Postgres (per-run
  instances), production `next build` under the Playwright webServer.
- Cases: the vault journey — admin creates an employee CARD, assigns a
  task due today, clicks Complete: the RESULT PANEL opens (never a bare
  error), "Save & complete" with nothing recorded surfaces the server's
  422 message and the task stays Open with nothing committed; typing a
  result note and completing in the same step flips the row to
  Completed with the frozen "On time" verdict. A sheet created from an
  uploaded CSV shows the count read from the file itself (3 rows,
  header detected) with the file link served through /api/files. A
  document (PDF) archives — confirm-click, leaves the default list —
  appears on the Archive tab with its Archived badge, and restores in
  one click back into the documents list. The 403 matrix fires all 20
  vault endpoints (employees/forms/sheets/documents/tasks incl.
  result/complete/reopen/archive + search, every method) as internal
  sales, agent AND data-entry — 60 live refusals — and each role's
  /b-systems/vault page visit bounces to its own landing; partner
  accounts are provisioned mid-flow rather than seeded, and the
  identical requireBsAdmin role list refuses them by construction. The
  qa-sweep covers all seven vault screens at 1440/1024/768/560/390 —
  console-clean, no horizontal overflow — and the 390px mobile menu now
  asserts the Data Vault nav item.
- Brand audit: the brand-auditor agent on the new UI returned FAIL
  (narrow) and every finding was fixed before commit: dict CTA labels
  carried a hardcoded "+ " prefix (now JSX chrome per the accounting
  precedent, dict labels clean and reused as modal titles); the
  overview's activity table showed raw entityType/action tokens (now
  Msg-mapped closed vocabularies; the free-form trigger column stays
  deliberately technical mono/LTR — it embeds names and dates); ×
  close buttons were labelled "Cancel" (now "Close"); u-ltr scoping
  (deadline dates and filenames isolated, a translated link un-LTR'd);
  aria-pressed on a link swapped for aria-current. Also fixed in the
  same pass, found by hand: bare form controls missing the design
  system's .field-input class, and a .field/.check-row class conflict
  that would have stacked checkbox rows vertically. Re-audit criteria —
  zero hardcoded colors/fonts, tokens/design-system classes only,
  Signal Pink untouched (status chips reuse the accounting indigo
  intake/following tints), RTL logical properties, every string a
  Msg — PASS.
- Failures: none in the final runs. One mid-round hazard worth
  recording: an earlier Playwright run was started before the audit
  fixes landed and would have tested a stale build — it was killed and
  re-run clean rather than trusted (its zombie next-server on :3100
  needed a manual kill; the per-run DB ports made the rest safe).
- SPEC coverage touched: none (vault is INTEGRATION-PLAN scope).
- Verdict: PASS.

## Run 050 — 2026-08-18 — ADR-054: modules at the switcher, per-company brand, module import/export
- Suites/commands: `npm test` (vitest, embedded per-run Postgres) and
  `npx playwright test` (prod build + embedded e2e Postgres) — run at each of
  the three ADR-054 commits; the numbers below are the final (commit 3) gate.
  `npx tsc --noEmit` clean (src; .next validator noise is stale generated
  types the running dev server owns). brand-auditor subagent run after the
  commit-2 UI work.
- Cases: vitest 274 passed / 0 failed (266 baseline + 8 new: 5 accounting
  export round-trip incl. the founder's REAL all-companies file, 3 vault
  module backup round-trip). Playwright 43 passed / 0 failed / 2 skipped
  (the standing audit skips) — 40-test baseline + the four-shell switcher
  walk, the vault brand-follows-filter proof, and the vault export/import
  round-trip; the accounting spec additionally asserts the brand swap, the
  SPA-shaped export (filename + EGP figures + ALL-companies wrapper), and
  two GET export rows in its 403 matrix (now 23 routes × 3 non-admin roles).
- Failures: one mid-work Playwright failure at commit 1 (accounting qa-sweep,
  240s timeout): a Link prefetch canceled by the next navigation wedged
  Chromium's in-flight counter so `networkidle` never fired on a silent
  network (trace: zero pending requests, healthy 0.6s/load pace). Fixed in
  the sweep helper — the networkidle wait is now bounded at 10s and falls
  through (console errors still fail the test on their own); qa-sweep then
  9/9 green (accounting sweep 42s). Not filed as a BUG — a test-harness
  flake class, no product defect.
- Brand audit (commit 2): FAIL → resolved. Medium: the dashboard target
  meter's under-goal gradient fill sat outside the gradient sanction — the
  kept-SPA design includes it, so the ByteForce token comment + ADR-054 now
  name the meter fill explicitly. Low (flagged to founder in PROGRESS): the
  SPA's brand-colored dashboard eyebrow renders Signal Pink as a multi-word
  run under company=bsystems. Info items: KPI label keeps the SPA's sans
  (documented in ADR-054), asset-exemption comments added to the two module
  favicons, ARCHITECTURE + byteforce-brand skill updated to the bare
  [data-brand] scoping and the sanctioned ByteForce hero gradient.
- SPEC coverage touched: §15 sweep/security rows (qa-sweep, security-rbac
  module gating), the ADR-052/053 accounting + vault e2e journeys, ADR-019
  token parity, ADR-054 round-trip proofs (directive C).
- Verdict: PASS — all three ADR-054 commits green at their gates.

## Run 051 — 2026-08-19 — WhatsApp, Kind filter, nav slider, column cap (four founder requests)

- Suites/commands: `npx tsc --noEmit` clean at every commit; `npx vitest run`
  (embedded per-run Postgres) and `npx playwright test` (prod build + embedded
  e2e Postgres) per gate; brand-auditor subagent over the session's UI work.
- Cases: vitest 279 passed / 0 failed (274 baseline + 4 wa.me normalisation
  units in phone-dial.test.ts + 1 prospect kind/search server-side narrowing
  integration case). Playwright FINAL GATE 46 passed / 0 failed / 2 skipped
  (the standing audit skips) — 43-test baseline + three new: the Partners &
  Agents Kind-filter/chips smoke, the nav-slider walk, and the column-cap
  drag-from-scrolled-column proof. call-sheet.spec additionally asserts the
  wa.me hrefs (card chip + call-sheet button).
- Failure history across the mid-work runs (all spec-side, no product
  defects; every root cause is written up in IMPLEMENTATION 2026-08-19):
  (1) byteforce-board whole-card click hit the new WhatsApp chip at the
  card's geometric center → clicks the subtitle line now. (2) data-entry's
  cleanup derived a card id from "the card's only link" — three links live
  on a card now; the strict-mode abort left rows on the shared serial DB
  and journey5's drag missed on the shifted board → the cleanup names the
  link, journey5 recovered on the rerun. (3) The new nav-slider spec ran at
  900px, where the admin header leaves the strip ~43px — a press "moved
  only 30px" because 30px WAS 70% of the strip; slide() now pages by
  max(70%, 160px) and the spec runs at 1180px. (4) After the DragOverlay
  refactor, journey3 hit a strict-mode double (the aria-visible overlay
  clone during the drop animation) and journey4/5 drops drifted a column
  under load (board auto-scroll between measure and drop) → overlay clones
  are aria-hidden; all dragTo helpers re-measure the target column and land
  on its live box before mouse.up; the byteforce cap test cleans up by
  ARCHIVE (the ByteForce API deliberately has no lead delete).
- Brand audit: PASS — chips/nav/masks tokens-only, logical properties
  throughout, rtl: chevron flips, no WhatsApp green anywhere (deliberate),
  #000 mask-image literals judged alpha-only geometry inside the themes
  allowlist; vault logo pin keeps scope integrity.
- SPEC coverage touched: §15 sweep (all five widths on the changed screens),
  §10 drag rows re-proven under DragOverlay (journeys 1-5, same-stage,
  no-answer, undo all green), ADR-043 archive as test cleanup, ADR-051
  data-entry walls re-proven.
- Verdict: PASS — final gate green at the tip carrying all four commits.

## Run 052 — 2026-08-19 — To-Do assign/take: review round + full gate

- Suites/commands: `npx tsc --noEmit` · `npx vitest run` (embedded per-run
  Postgres) · `npx playwright test` (FULL suite: prod build + embedded e2e
  Postgres), all three on the final tree of the To-Do assign/take commit
  (ADR-055) after the review round's four fixes.
- Cases: tsc clean (0 errors). vitest **284 passed / 0 failed**, 23 files
  (Run 051 baseline 279 + 3 for the feature + 2 for the review round: the
  To-Do owner name falls back owner → sales rep → partner company while a
  bare internal lead keeps a null name; a multi-hat admin+sales account
  taking a lead lands in the ADMIN bucket and stays off the internal-sales
  To-Do). Playwright **49 passed / 0 failed / 2 skipped** (`test-results/
  .last-run.json` → `"status": "passed"`, `failedTests: []`) — Run 051's 46
  plus the three e2e/todo-assign.spec.ts journeys, the two standing skips
  being the audit opt-ins. Duration: vitest 82s, Playwright 8.0m.
- Failures: none. No re-runs were needed — the suites were green first try
  on the fixed tree (the earlier vitest attempt that reported "23 failed /
  no tests" was the known lowercase-cwd trap: launched from `d:/CRM` the
  runner cannot find its own runner module; relaunching from `D:/CRM` is
  the fix, not a code change).
- Review round covered by this gate (all four fixes are in the run above):
  the To-Do owner label is now the app's owner chip (bucket · owner / rep /
  partner company, "Unassigned" reserved for ADR-051's internal-no-rep-no-
  account state); components/shared/TodoBody is brand-neutral again (render
  prop; the B-Systems controls live in components/bsystems/TodoRowActions,
  so the ByteForce To-Do route carries no B-Systems client module); the
  dead `selfName` prop is gone; assignLeadOwner resolves the admin bucket
  FIRST so an admin who also holds a sales role does not park their own
  "Take it" in the shared internal bucket.
- SPEC coverage touched: ADR-041 To-Do projection (owner plumbing +
  Cairo-day/live-record cases re-proven), ADR-047 assign machinery and its
  ADR-045 undo entry, ADR-051 unassigned definition (label wording + the
  data-entry walls), ADR-043 archive guard on reassignment, §15 journeys
  1-5 / qa-sweep / security-rbac all re-run green under the changed shared
  component.
- Verdict: PASS — final gate green on the tree that was pushed.

## Run 053 — 2026-08-19 — Two founder fixes: the drag handle on touch, and zoom-proof layout

- Suites/commands: `npx tsc --noEmit` · `npm test` (vitest, embedded per-run
  Postgres, launched from `D:\CRM` — see the lowercase-cwd trap in Run 052) ·
  `npx playwright test` on two targeted sets, each a full prod build + embedded
  e2e Postgres on port 3100.
- Cases:
  · tsc clean (0 errors) on both commits.
  · vitest **284 passed / 0 failed**, 23 files — unchanged from Run 052's
    baseline. Neither commit touches a service, so no unit case was added; the
    behaviour under change is geometry and gestures, which only Playwright can
    see.
  · COMMIT 1 set — `board-touch` (4, new) + `byteforce-board` (2) + `journey3`
    (2) + `journey4` (1) + `journey5` (1) + `partners-agents` (2) + `no-answer`
    (1) + `same-stage` (1) + `i18n` (1): **15 passed / 0 failed**
    (`test-results/.last-run.json` → `"status": "passed"`, `failedTests: []`).
  · COMMIT 2 set A — `zoom` (5, new) + `nav-slider` (2, one new) +
    `board-touch` (4) + `byteforce-board` (2) + `journey3` (2) +
    `partners-agents` (2) + `i18n` (1): **18 passed / 0 failed**.
  · COMMIT 2 set B (the global-CSS/layout blast radius) — `qa-sweep` (9) +
    `journey4` (1) + `journey5` (1) + `accounting` (4) + `vault` (6) + `undo`
    (1) + `impersonation` (1): **23 passed / 0 failed**, `.last-run.json`
    `"status": "passed"`. Duration 6.4m.
- BOTH new specs were seen RED FIRST, on purpose — a suite that was never red
  proves nothing:
  · e2e/board-touch.spec.ts: with `touch-action: none` put back on `.bcard`,
    the column's scrollTop after a CDP touch swipe that starts on a card
    measured **0** against an expectation of `> 20`. Restored → green.
  · e2e/zoom.spec.ts: run against the pre-fix tree (source stashed, spec kept)
    it failed A1 with the full measured table —
    page overflow +22 / +7 / +3 / +2 / +1 / 0 / 0 / 0 / 0 / +48 and
    board.left −22 / −7 / −3 / −1.5 / −0.5 / +0.5 / +2 / +3 / +4 / +5.5 at zoom
    25 / 50 / 67 / 80 / 90 / 100 / 125 / 150 / 200 / 300%. **Red at the 50% and
    80% models specifically** (+7px and +2px of real horizontal page overflow),
    plus A5 red at 50% ("the board moved 15.0px sideways just because the page
    scrolls") and A6 red at 200% ("the column collapsed to 1.64 cards").
    After the fix: overflow 0, board.left 0.00, first-column-minus-title 0.00 at
    every one of the ten zooms; A5 0px; A6 ≥ 2.59 cards everywhere and still
    capping (scrollHeight 1157 vs clientHeight 373-928).
- NEW TEST INFRASTRUCTURE, and the reason it exists: headless Chromium launches
  with `--hide-scrollbars`, so `100vw === documentElement.clientWidth` in the
  suite and nowhere else — which is exactly why qa-sweep's and nav-slider's
  overflow assertions were green while real Chrome overflowed. e2e/zoom.spec.ts
  declares `test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } })`,
  SCOPED TO THAT FILE (putting it in playwright.config.ts would shift geometry
  by 15px under the whole existing suite). Zoom is modelled with three knobs:
  viewport scaling for layout, a forced `html::-webkit-scrollbar` width injected
  via `context.addInitScript` for the scrollbar half (injecting after load does
  not relayout an existing scrollbar), and `documentElement.style.zoom` for
  fractional pixels. It also forces `html { overflow-y: scroll }`, because a
  zoomed-out viewport makes the page short and the scrollbar — and therefore the
  bug — disappears.
- Failures: none on either final tree. One genuine defect was DISCOVERED by the
  new spec at the 300% model and fixed in the same commit: the header's module
  switcher pushed the page 48-64px sideways at a 480px viewport (BUG-010).
- SPEC coverage touched: §2.7 board / column cap (ADR-056 A+B+C), the three
  boards' drag contract (ADR-042, ADR-050 unchanged in behaviour for a mouse),
  §15 "no horizontal overflow on every major screen" — now asserted along a
  ZOOM axis as well as a width axis, and for the first time with real
  scrollbars.
- Verdict: PASS for both commits. The full suite is the next gate's job; the
  sets above cover every spec that touches the changed CSS, the four shells, the
  three boards and the nav slider.

## Run 054 — 2026-08-19 — Review round + FULL gate on the drag-handle / zoom pair

- Suites/commands: `npx tsc --noEmit` · `npx vitest run` (embedded per-run
  Postgres, launched from `D:\CRM` — see the lowercase-cwd trap in Run 052) ·
  `npx playwright test`, the WHOLE suite, one full prod build + embedded e2e
  Postgres on a pid-derived port.
- Cases:
  · tsc clean (0 errors) on the final tree.
  · vitest **284 passed / 0 failed**, 23 files, 84.2s — unchanged from Run 053.
    Nothing under test here is a service: the changes are CSS geometry, a
    gesture surface and three e2e oracles.
  · Playwright, FULL SUITE: **59 passed / 0 failed / 2 skipped**, 61 total,
    9.1m. The 2 skips are the standing audit opt-ins (`e2e/audit.spec.ts`).
    `test-results/.last-run.json` → `{"status": "passed", "failedTests": []}`
    — read directly, not inferred from piped output.
    Against Run 053's baseline (46 + 2 skips before the To-Do work): +4
    board-touch, +5 zoom, +1 nav-slider A9, +3 todo-assign = 59.
  · MEASUREMENT RUN, before any code change, to settle finding 1 with numbers
    instead of arithmetic: a throwaway spec rendered all three boards in the
    real app, read every `.bcard` rect, then mutated the names to force the
    2-line clamp and the key datum to a long string and re-read. Result, at a
    218px column: B-Systems CRM 186.3 / 190.4 / **202.4px**, Partners pipeline
    160.1 / 160.1 / 176.2px, ByteForce CRM 147.2 / 162.2 / 178.3px. The shipped
    `--bcard-h: 176px` was documented as "the RICHEST card" and is beaten by the
    plain seeded B-Systems card. Spec deleted; the numbers are now in
    design-system.css, ADR-056 part C and BUG-009.
- What the round changed, and what each change is pinned by:
  · Cap floor 373px → **429px**, off a NEW `--bcard-h-max: 204px`; `--bcard-h`
    keeps sizing the ceiling. Pinned by zoom A6 (live card rect, and the seeded
    names now WRAP to the 2-line clamp so the live oracle and the frozen
    constant cannot drift apart unnoticed) and by byteforce-board, which derives
    the whole clamp from the CSS custom properties instead of the old literal
    `clientHeight <= 520` — that literal was viewport-independent only under the
    retired flat 510px ceiling.
  · Grip: full card height → **26 x 44px centred**. Pinned by two NEW
    assertions in board-touch: the grip's height is ≥24px (WCAG 2.5.8, both
    axes now) and ≤ half the card, and a NEW gesture (1b) swipes from the rail's
    own column BELOW the button and requires the column to scroll further.
  · board-touch's two `el.scrollTop = 0` / `el.scrollLeft = 0` resets replaced
    by real `touchSwipe` resets in a bounded loop, and the horizontal-pan check
    moved last so it needs no reset at all. Sample points come from live
    geometry (a `page.evaluate` that picks a card provably inside the list),
    because the fling decides how far the column travelled.
- Failures: none. No debris on the shared serial DB — every spec that seeds
  leads archives them (ADR-043), and the run's specs ran in file order with the
  drag-dependent journeys (3, 4, 5) green after board-touch and byteforce-board.
- Port note: 3100 was held for the whole session by an unrelated project's
  server (`D:\Healthcare App`, 404s on `/login`). Rather than kill another
  workstream's process, the full suite ran through a throwaway copy of
  playwright.config.ts with 3100 → 3105 and nothing else changed; the copy was
  deleted before commit. If this recurs, the config is one `process.env` read
  away from taking a port override.
- SPEC coverage touched: §2.7 board / column cap (ADR-056 part C, amended in
  place), the three boards' touch drag contract (ADR-056 part A, amended in
  place), §15 no-horizontal-overflow along the zoom axis (unchanged).
- Verdict: PASS. Brand audit PASS on the changed surfaces — no hex or
  `font-family` added anywhere in the diff, the new `.bcard-grip` rule uses
  `--color-hairline` / `--color-muted` / `--color-surface-tint` / `--color-ink`
  / `--color-primary` only (all three token files define each), and every new
  box property is logical (`inset-inline-end`, `inset-block`, `margin-block`,
  `margin-inline`), so the grip still flips to the card's left in Arabic — which
  board-touch asserts. The one repo-wide hex hit,
  `src/app/api/files/[id]/route.ts`, is the standalone missing-file HTML page
  served outside the app shell and outside the theming layer: pre-existing,
  documented, untouched here.

## Run 055 — 2026-08-20 — The agents pipeline (ADR-057): engine, migration, board — full gate
- Suites/commands: `npx tsc --noEmit` (after each of the three commits) ·
  `npx vitest run` (embedded per-run Postgres, launched from `D:\CRM` — the
  lowercase-cwd trap in Run 052 still applies) · `npx playwright test`, the
  WHOLE suite, on a COPIED config at port **3177** (`playwright.tmp3177.config.ts`,
  deleted after the run): 3100 was held by another workstream and 3000 by the
  founder's dev server, and no other workstream's process was touched.
- Cases:
  · tsc clean (0 errors) on commit 1, commit 2 and the final tree.
  · vitest **307 passed / 0 failed**, 24 files. Baseline before this work was
    304 in 23 files (Run 054's 284 plus the To-Do/undo work since). The delta:
    +13 engine cases (§10.2a's PA-1…PA-5, the config-shape test, illegal moves
    both directions, terminal refusals, the same-stage slot test, and the
    partner-unchanged regression block), +2 migration cases (NEW FILE
    `src/lib/services/agent-stages-migration.integration.test.ts`), +2 To-Do,
    +1 backup, +1 assign, +3 brand-tokens, minus the renames inside the existing
    partners suite. `src/lib/services/partners.integration.test.ts` 22/22 with
    the agent flow rewritten onto `contacted` / `qualified` and two NEW
    assertions that the agent card's move logs `PA-2` and `PA-4` while the
    portal_rep row keeps `PP-4a`.
  · Playwright, FULL SUITE: **62 passed / 0 failed / 2 skipped**, 9.3m. The 2
    skips are the standing audit opt-ins (`e2e/audit.spec.ts`).
    `test-results/.last-run.json` → `{"status": "passed", "failedTests": []}`,
    read from the file, not inferred from piped output.
    Against Run 054's 59 + 2 skips: +3 from the new `e2e/agent-pipeline.spec.ts`.
- THE MIGRATION, PROVED TWICE, TWO WAYS. This was the highest-risk part of the
  change and was not taken on trust:
  (1) An integration test that reads
      `prisma/migrations/20260819180000_agent_stages/migration.sql` off disk,
      strips comments, and executes the SHIPPED statements — so the test can
      never drift from the file that ships. Fixtures: an agent card at every one
      of the seven stages that could exist (lead, following_up, didnt_answer,
      meeting_setting, lost, won, and an already-migrated qualified), the `won`
      one carrying a REAL minted account (User + `bsystems_agent` role +
      PortalRep) plus a FollowUp and a Meeting; a partner at following_up; a
      converted partner with its directory Partner row; ActivityLog rows for
      both kinds; and an unconsumed UndoEntry for each kind.
      BEFORE: `{agent:lead 1, agent:following_up 1, agent:didnt_answer 1,
      agent:meeting_setting 1, agent:qualified 1, agent:won 1, agent:lost 1,
      partner:following_up 1, partner:won 1}` — 9 rows.
      AFTER:  `{agent:lead 1, agent:contacted 1, agent:didnt_answer 1,
      agent:meeting_setting 1, agent:qualified 2, agent:lost 1,
      partner:following_up 1, partner:won 1}` — 9 rows. Exactly two moved.
      The converted agent: `converted` still true, `agentUserId` unchanged, User
      still active + approved with its role, PortalRep the same row, FollowUp
      and Meeting both intact. Agent history reads `lead → contacted` and
      `contacted → qualified`; partner history still reads `lead → following_up`
      and `following_up → won`. The agent's pending UndoEntry is consumed; the
      partner's is untouched. Then RUN AGAIN: a full snapshot (prospects + logs)
      compares equal, and a second test runs it against an ALREADY-migrated
      database and asserts nothing moves.
  (2) A throwaway Postgres and the REAL `prisma migrate deploy`, not raw SQL:
      apply all migrations, delete the ADR-057 row from `_prisma_migrations` to
      rewind the ledger, insert live-shaped fixtures, then deploy. Prisma
      reported `Applying migration 20260819180000_agent_stages` and
      `All migrations have been successfully applied.`
      BEFORE `{agent:won 1, agent:following_up 1, agent:lead 1,
      agent:didnt_answer 1, agent:meeting_setting 1, agent:lost 1,
      partner:following_up 1, partner:won 1}`; converted card stage=won,
      converted=true, agentUserId intact, 1 followUp, 1 User, 1 PortalRep;
      agent log `following_up -> won`; partner log `following_up -> won`; agent
      undo consumed=false.
      AFTER `{agent:lead 1, agent:didnt_answer 1, agent:meeting_setting 1,
      agent:lost 1, partner:following_up 1, partner:won 1, agent:contacted 1,
      agent:qualified 1}`; converted card stage=qualified, converted=true,
      agentUserId intact, 1 followUp, 1 User, 1 PortalRep; agent log
      `contacted -> qualified`; PARTNER log still `following_up -> won`; agent
      undo consumedAt set.
      Ledger rewound and DEPLOYED A SECOND TIME: counts, the converted card, its
      relations and both logs identical — idempotent under the real deploy path,
      which is what `scripts/start.mjs` retries and what `/api/health`
      self-heals with. Probe script and its `.pgdata` directory deleted.
- What the e2e proves that nothing else can:
  · Kind = All renders exactly two `.board` elements; `[data-pipeline="partner"]`
    reads Lead / Didn't Answer / Following Up / Meeting Setting / Won / Lost and
    `[data-pipeline="agent"]` reads Lead / Contacted / Didn't Answer / Meeting
    Setting / Qualified / Lost, IN ORDER; neither carries the other's exclusive
    columns.
  · A drag in each board on the SAME page opens the right form and commits to
    the right column; dragging an agent card onto the partner board opens no
    modal and moves nothing (separate DndContexts — the drop never registers).
  · `?kind=partner` and `?kind=agent` each render exactly one board.
  · Arabic: both section headings translated, the agent columns read
    عميل محتمل / تم التواصل / لم يرد / تحديد اجتماع / مؤهَّل / خسارة, the first
    column sits to the RIGHT of the last (reading order preserved), and Partners
    still sits ABOVE Agents (stacking is block-axis).
  · The founder's second sentence, through the UI: create an agent card, drive
    it to Qualified through the gate, find the minted agent in the lead's
    "Responsible for this lead" roster, assign, then sign in as him in a second
    browser context and see the lead on his CRM board and his To-Do.
  · `e2e/partners-agents.spec.ts` rewritten onto the new vocabulary and now also
    asserts the partner "Won" option is NOT offered on an agent card, that the
    Qualified card is terminal (the sentence renders, no Next action select),
    and that the card lives in the Agents board and not the Partners one.
    Everything from the Converted badge through "Agent account created" to the
    agent signing in and landing on `/b-systems/crm` is unchanged — that is the
    proof the gate MOVED without changing what it collects.
- Failures found and fixed during the round (both in the new e2e, before any
  commit): the assign modal's `<option>` label is `"{name} — {role}"`, so
  selecting by a guessed label timed out — the test now reads the option's
  VALUE, which cannot drift with the formatting. And journey 3's column
  locators had to be scoped to `[data-pipeline="partner"]` or Playwright's
  strict mode fails on the DEFAULT view, where four stage ids appear twice.
- Not run: `/brand-audit` as a skill. The two new token families were instead
  pinned by three NEW assertions in `src/lib/brand-tokens.test.ts` (three-scope
  parity including `src/themes/neutral.css`, which that file never read before;
  the Tailwind `@theme inline` bridge; and a coverage walk over every stage of
  every pipeline that fails if `stageKey()` falls through to `lost` or returns a
  key with no `[data-stage-key]` rule). A grep over the changed `.ts`/`.tsx`
  files found zero hardcoded hexes or `rgb()`.

## Run 056 — 2026-08-20 — Agents pipeline: reviewer findings adjudicated, then the FULL gate again
- Suites/commands: `npx tsc --noEmit` · `npx vitest run` (embedded per-run
  Postgres, launched from `D:\CRM` — the lowercase-cwd trap of Run 052 still
  applies) · `npx playwright test`, the WHOLE suite, on a COPIED config at port
  **3111** (`playwright.alt.config.ts`, deleted after the run): 3100 was taken
  by another project's `next start` (`D:\Healthcare App`) and 3000 by the
  founder's dev server. Neither process was touched. · a standalone migration
  re-proof against a throwaway embedded Postgres on port 5449.
- Cases:
  · tsc **clean (0 errors)** on the final tree.
  · vitest **311 passed / 0 failed**, 25 files. Run 055 was 307 in 24 files;
    the +4 is the NEW `src/components/internal/historyPhrases.test.ts` (3 cases:
    PP-2 and PA-2 both carry §10.2/§10.2a's wording, every pipeline that can
    emit `number_added` is covered, and the row id the ENGINE stamps resolves to
    the phrase) plus a third case in the migration suite (SQL ↔ `importBackup`
    parity).
  · Playwright, FULL SUITE: **64 passed / 0 failed / 2 skipped**, 9.5m. The 2
    skips are the standing audit opt-ins (`e2e/audit.spec.ts`). Run 055 was
    62 + 2; the +2 are the toast-slot test and the filtered-empty-section test
    in `e2e/agent-pipeline.spec.ts`.
    `test-results/.last-run.json` → `{"status": "passed", "failedTests": []}`,
    read from the file, not inferred from the piped summary.
- THE MIGRATION, RE-PROVED FROM SCRATCH (it changed in this round, so it was
  re-run rather than re-read). A throwaway embedded Postgres, and the REAL
  `prisma migrate deploy` — no raw SQL, no rewinding of `_prisma_migrations`.
  The ADR-057 migration folder was moved OUT of `prisma/migrations` first, so
  the ledger was built the way production's was:
  · `migrate deploy` #1 applied **11** migrations (everything before the
    rename). `_prisma_migrations` has no `20260819180000_agent_stages` row.
  · Live-shaped fixtures inserted at the OLD stages: an agent card at each of
    following_up / lead / didnt_answer / meeting_setting / lost / won, the `won`
    one carrying a REAL minted account (User + `bsystems_agent` UserRole +
    PortalRep) plus a FollowUp and a Meeting; a partner at following_up; a
    converted partner with its directory Partner row; 4 ActivityLog rows; and
    3 UndoEntry rows — an OLDER partner-card entry and a NEWER agent-card entry
    belonging to the SAME admin, plus a second admin's entry.
    BEFORE `{agent:following_up 1, agent:lead 1, agent:didnt_answer 1,
    agent:meeting_setting 1, agent:lost 1, agent:won 1, partner:following_up 1,
    partner:won 1}` — 8 rows.
  · The folder restored; `migrate deploy` #2 reported exactly **1** migration
    applied — ``Applying migration `20260819180000_agent_stages` `` — and the
    row is recorded `finished_at NOT NULL`.
    AFTER `{agent:lead 1, agent:contacted 1, agent:didnt_answer 1,
    agent:meeting_setting 1, agent:qualified 1, agent:lost 1,
    partner:following_up 1, partner:won 1}` — 8 rows. Exactly two moved.
  · **21 of 21 assertions PASS, 0 FAIL**: both renames; the four untouched agent
    stages; BOTH partner rows untouched; `converted` still true; `agentUserId`
    unchanged; 1 FollowUp + 1 Meeting still attached; the User still
    active + approved with `bsystems_agent` and the SAME PortalRep row; the
    partner's directory row intact; agent History reading `lead → contacted` and
    `contacted → qualified` while partner History still reads
    `lead → following_up` and `following_up → won`; the dead-stage undo retired;
    **the older entry underneath it retired too** (ADR-045 honesty); the other
    admin's entry untouched.
  · IDEMPOTENCE, both ways: `migrate deploy` #3 applied **0** migrations, and
    the migration FILE re-executed by hand (the manual-psql / `migrate resolve`
    path the header advertises) left a full snapshot — prospects, logs and undo
    rows — byte-identical. A pending undo written AFTER the deploy SURVIVES the
    re-run, which is the case a back-to-back re-run structurally cannot catch.
  · FINAL row counts: `partnerProspect 8, activityLog 4, undoEntry 4, user 1,
    portalRep 1, partner 1, followUp 1, meeting 1`.
- NEGATIVE CONTROL (the guards were proved to bite, not just to be green): the
  OLD statement 3 was pasted back into the shipped file and the migration suite
  re-run — **all 3 cases went RED** (honesty promotion, the already-migrated
  case, and the SQL ↔ import parity diff). The fixed statement was then restored
  and the suite re-run green. Without this the new assertions would have been
  unfalsifiable.
- BRAND AUDIT (by hand — no Agent tool in this environment): **PASS**. No hex,
  `rgb()`, `hsl()`, arbitrary Tailwind value or `font-family` in any changed
  component (`PartnersBoard.tsx`, `pages.tsx`, `ProspectEventPanel.tsx`,
  `HistoryPanel.tsx`, the new `historyPhrases.ts`). Both new stage families
  exist in ALL THREE scopes — `branding/byteforce/tokens.css` (8 vars),
  `branding/b-systems/tokens.css` (8), `src/themes/neutral.css` (8) — are
  bridged in `globals.css`'s `@theme inline` and bound in `design-system.css`'s
  `[data-stage-key]` block. ByteForce: `contacted` sits on the Royal Violet ramp
  beside `following`/`meeting`, `qualified` on the Bold Orange ramp one step
  short of `won`; no value outside the palette + the ADR-014 danger red.
  B-Systems: `contacted` is Process Lavender, `qualified` Signal Pink — used as
  a well tint / accent bar / chip, never as a page surface or body text; no
  green, teal or orange. RTL: no physical left/right in any changed file;
  `.toast-wrap` is `inset-inline: 0`. No emoji in App A strings.
- Failures: none. The only red during the round was self-inflicted and fixed
  before the final run: the new toast e2e asserted `toHaveText` on the toast
  `<p>`, which also contains the `aria-hidden` "!" icon — it is `toContainText`
  now. Root-caused with an instrumented throwaway spec (dragged card, live
  `.col--over-valid`, actual toast text) rather than by retrying, and the
  throwaway spec was deleted. Nothing was filed in BUGS.md.

## Run 057 — 2026-08-21 — The accounting row ✓ carries its settled state (founder)
- Suites/commands: `npx tsc --noEmit` · `npx vitest run` (embedded per-run
  Postgres, launched from `D:\CRM` — the lowercase-cwd trap of Run 052 still
  applies) · `npx playwright test e2e/accounting.spec.ts` on the STOCK config at
  port **3100** (checked free first: nothing was listening on 3000 or 3100, so
  no copied config was needed and no other workstream's process was touched).
  The FULL Playwright suite is the phase gate's job, not this change's.
- Cases:
  · tsc **clean (0 errors)** on the final tree.
  · vitest **311 passed / 0 failed**, 25 files — the Run 056 baseline held
    UNCHANGED (this change adds no unit test; its contract is a rendered
    attribute + class, which is e2e's ground).
  · Playwright `e2e/accounting.spec.ts`: **5 passed / 0 failed**, 1.9m.
    Run 047 had 4 tests in this file; the +1 is the new
    *"the row ✓ turns green while the row is settled — and back again"*.
    `test-results/.last-run.json` → `{"status": "passed", "failedTests": []}`,
    read from the file rather than inferred from the piped summary.
    The four pre-existing tests are unchanged, assertions included — the first
    one still clicks `row.locator("button").first()` (the ✓) and still reads
    EGP 4,321 / 1,111 / 3,210 off the dashboard.
- What the new e2e actually proves (state, never paint): on a manual expense,
  an income row and the AUTO payroll row derived from the roster — the ✓ starts
  `aria-pressed="false"` and WITHOUT `row-toggle--acct-settled`; one click makes
  the existing green chip appear (Collected / Paid) AND the button report
  `aria-pressed="true"` + the class; a second click clears BOTH. Repeated under
  `company=bsystems` so the other brand's surface is exercised too. Rows are
  booked into a far-future month (`2099-01`); the bsystems rows are wiped anyway
  by the import test's replace-all a few tests later.
  **Two corrections after review (see Run 058), both applied to this spec.**
  (a) "no colour is ever sampled" was true and was the wrong call for the
  cross-brand leg: the state class is set by ONE React branch regardless of
  brand, so asserting it under `company=bsystems` added no brand signal at all.
  That leg now samples the resolved background once and compares it with the
  ByteForce one. (b) "an isolated far-future month" was not exact: the ✓ stamps
  the collection with TODAY's date, so between a click and its un-click an
  income row's cash sits in the CURRENT month by design. Every row still ends
  un-settled and the suite is serial with the absolute-total test first, so the
  isolation held — but the spec now says so in its own words, and a new leg
  deliberately walks the current-month view to prove the un-settle round trip
  from there too.
- Failures: none in the final run. Two reds on the way, both self-inflicted and
  fixed: (1) the first attempt at the AUTO-row assertion used
  `getByText("from roster")`, which is a strict-mode violation — the row carries
  the badge AND the type cell "Salary (from roster)"; it is `{ exact: true }`
  now. (2) one earlier full-vitest run showed a single failure in
  `src/lib/services/agent-stages-migration.integration.test.ts` (snapshot
  equality). It reproduced neither on the clean HEAD tree (3/3) nor on the final
  tree (311/311, twice), touches nothing this change edits, and is a flake of
  the shared embedded-Postgres round — recorded here rather than filed in
  BUGS.md, and worth a second look if it returns during the gate round.
- Brand audit (checklist, by hand): PASS on everything it checked — but it
  checked the wrong thing in one place, and Run 058 caught it. "…which already
  exist in ALL THREE scopes" was verified the way every automated guard here
  verifies it: by searching the FILES. In `branding/b-systems/tokens.css` the
  pair was declared inside the `.bs-mesh` rule, not inside
  `[data-brand="bsystems"]` — present in the file, absent from the scope, and
  with a bare `var()` and no fallback that means no green under a real B-Systems
  root. Fixed in Run 058 (moved into the scope) along with the guard itself:
  `src/lib/brand-tokens.test.ts` reads tokens per SCOPE now. The rest of this
  audit stands: no hex, no `rgb()/hsl()`, no `font-family` in any changed file;
  no physical left/right (the rule sets background/border-color/color only, so
  RTL is unaffected); no new token; no emoji added to any App A string. Contrast
  #1B7A44 on #E6F4EC = 4.73:1 (AA, normal text), identical in both brands.

## Run 058 — 2026-08-21 — Green settled ✓: reviewer findings adjudicated, then the FULL gate
- Scope: the ten reviewer findings on commit af52ab9 (the row ✓ carrying its
  settled state), verified one by one against the code, then the whole gate on
  the resulting tree. Everything below is the FINAL tree, folded into that same
  commit — nothing here shipped as a follow-up.
- Suites/commands: `npx tsc --noEmit` · `npx vitest run` (embedded per-run
  Postgres) · `npx playwright test` — the FULL suite, stock config, port
  **3100**. Both 3000 and 3100 were checked free before starting (nothing
  listening), so no config was copied and no other workstream's process was
  touched. All three launched from `D:\CRM` with a CAPITAL D: the first vitest
  attempt of this session ran from a lowercase `d:\CRM` and every one of the 25
  files died with "Vitest failed to find the runner" / "Cannot read properties
  of undefined (reading 'config')" — the Run 052 trap, still live. Worth knowing
  precisely, because it is easy to misread as a broken test: the SAME lowercase
  cwd also kills a single-file run on a clean HEAD, which looks like "this file
  cannot be run alone". It can. From `D:\CRM` a single-file run is fine and was
  used for the red/green probe below.
- Cases:
  · tsc **clean (0 errors)**.
  · vitest **312 passed / 0 failed**, 25 files. Run 057 was 311; the +1 is the
    new *"the accounting green pair is declared in ALL THREE brand SCOPES"* in
    `src/lib/brand-tokens.test.ts`. One existing test was also tightened (the
    ADR-019 parity check now reads the scope, not the file) — it stays green on
    the fixed tree and goes red on the broken one, see below.
  · Playwright FULL suite: **65 passed / 0 failed / 2 skipped**, 10.0m. Run 056
    (the last full round) was 64 + 2; the +1 is the accounting green test from
    this commit. The 2 skips are the standing audit opt-ins
    (`e2e/audit.spec.ts`). `test-results/.last-run.json` →
    `{"status": "passed", "failedTests": []}`, read from the file, not inferred
    from the piped tail.
- Findings adjudicated (10 — 2 medium fixed, 1 medium answered and covered,
  6 low fixed/absorbed, 1 low recorded as a boundary):
  · **The accounting green was NOT in the B-Systems brand scope** (medium,
    real, and the most valuable finding of the round). In
    `branding/b-systems/tokens.css` the pair sat inside the `.bs-mesh` rule —
    in the file, outside `[data-brand="bsystems"]`, since the day it landed in
    8fe9e05. Both consumers spend it through a bare `var()` with no fallback,
    so under a real B-Systems root the ✓ and the `.acct-chip--good` pill would
    paint no green at all; it only ever looked right because the accounting
    layout stamps `data-brand="byteforce"` on `<html>` and the scope div merely
    inherits. Moved into the brand scope. **The guards were blind because they
    all read the FILE:** `brand-tokens.test.ts` now extracts tokens from the
    SCOPE with a brace-matching `scopeBody()` — applied to the ADR-019 two-brand
    parity check AND to a new ADR-057-style three-scope check over
    `--color-acct-*`. Verified the new test actually bites: reverting the token
    move turns it RED (`expected [] to deeply equal [ '--color-acct-positive',
    '--color-acct-positive-tint' ]`), and the old file-scanning form stayed
    green through it: that is not a hypothesis, it is Run 057 — the whole suite
    was green on the misplaced tree.
  · **`aria-pressed` contradicted the accessible name** (medium, real; raised
    twice, as findings 2 and 7). `aria-label` carried the ACTION and flipped
    with the state, so a collected row announced "Mark pending, pressed". Fixed
    the way the APG says: the name is now the state (`Collected` / `Paid`) and
    never moves, `aria-pressed` carries on/off, and the action wording lives in
    `title` alone — which also dissolves the low finding that `aria-label` and
    `title` were the identical string being announced twice.
  · **Un-settling an income row can remove it from the month on screen**
    (medium, real behaviour, deliberately kept). Cash basis: a collected row
    lists under its issue month AND its cash month; clearing the collection
    clears the cash, so a row that was in the view only on the cash basis
    leaves it. The proposed fix (hold the row) would park an uncollected amount
    and its Pending receivable in a month it does not belong to. Kept, recorded
    in the ADR-054 addendum and the CHANGELOG in the founder's own terms, and
    the e2e now walks that leg — collect in `2099-01`, switch to the CURRENT
    month, un-settle the green ✓ THERE, assert the row leaves and is Pending
    again under `2099-01`.
  · **Token-file comments named a fence narrower than the shipped CSS** (low,
    real): all three said "scoped to .acct-chip" while `.row-toggle--acct-settled`
    had joined it. They are the surface `/brand-audit` reads, so all three now
    name both consumers and cite the addendum.
  · **A failed toggle was silent and a double click could undo itself** (low,
    real): `useAction` returned `busy` and `error` and both row action groups
    threw them away. The ✓ is `disabled` while its own request is in flight, and
    a `.row-error` renders beside the buttons — it matters more now that the
    button's colour is the row's primary state cue.
  · **The cross-brand e2e leg asserted only a class name** (low, real): the
    class comes from one React branch either way, so it carried no brand
    signal. That leg now samples the resolved background and compares it with
    the ByteForce one; the comment no longer claims to be the token guard and
    points at `brand-tokens.test.ts`, which is.
  · **The "isolated month" claim was not exact** (low, real): the ✓ stamps
    TODAY, so an income row's cash sits in the current month between a click and
    its un-click. No correctness change — serial workers, absolute-total test
    first, every row ends un-settled — but the spec comment, TESTING Run 057 and
    the PROGRESS entry now say it plainly instead of overclaiming.
  · **The roster's ⇄ toggle carries no state** (low, explicitly a judgment
    call): agreed and deliberately excluded — it moves an effective-dated
    segment, it is not a money-row settlement, and the founder asked about the
    ✓. Recorded as a boundary in the ADR-054 addendum so the next reader finds
    the reason instead of the gap.
- New/changed test files: `src/lib/brand-tokens.test.ts` (+1 test, and the
  ADR-019 check made scope-aware), `e2e/accounting.spec.ts` (the green test
  rewritten around the fixed accessible name, plus the cash-month leg and the
  cross-brand paint sample; the four pre-existing tests untouched).
- Failures: none. No flake this round — including
  `src/lib/services/agent-stages-migration.integration.test.ts`, the one Run 057
  saw fail once and could not reproduce; it passed in the full round here.
  Still not filed in BUGS.md, still worth watching.
- Brand audit (checklist, by hand): **PASS**, and this time on the scopes rather
  than the files. (1) No hex, no `rgb()/hsl()`, no `font-family` added outside
  `branding/` and `src/themes/` — the only `rgba(...)` in a changed non-token
  file is the e2e constant `NO_PAINT = "rgba(0, 0, 0, 0)"`, which is how
  `transparent` serializes out of `getComputedStyle`, named and commented as
  such. (2) Scope integrity: `--color-acct-positive` / `-tint` now resolve
  inside `[data-brand="byteforce"]`, `[data-brand="bsystems"]` and
  `[data-brand="neutral"]`, identical values in all three, proven by test rather
  than by eye. (3) B-Systems: no pink surface, no gradient, no mesh touched —
  `.bs-mesh` only LOST two declarations that never belonged to it; the green is
  the accounting exception, fenced and now correctly written down in the file.
  (4) ByteForce: palette untouched; no emoji added to any App A string (the ✓
  glyph is pre-existing button content). (5) RTL: the new `.row-toggle:disabled`
  and `.row-error` rules set opacity/cursor/font/color only — no physical
  left/right anywhere; the actions row gained `items-center`, a logical
  alignment. Contrast unchanged: #1B7A44 on #E6F4EC = 4.73:1 (AA, normal text).

## Run 059 — 2026-08-21 — One-month payroll adjustment (ADR-058): deduction/bonus writable, then the override
- Scope: the two commits of ADR-058, gated per commit. NOT the full suite —
  this session's gate was, by instruction, `npx tsc --noEmit` plus the
  accounting unit + integration tests plus `e2e/accounting.spec.ts`. The FULL
  suite belongs to `/phase-gate`.
- Suites/commands, all launched from `D:\CRM` with a CAPITAL D (the Run 052
  trap: a lowercase cwd kills vitest here, single-file runs included):
  `npx tsc --noEmit` · `npx vitest run src/lib/accounting
  src/lib/services/accounting.integration.test.ts` · `npx vitest run
  src/lib/brand-tokens.test.ts` · `npx playwright test e2e/accounting.spec.ts`
  on the stock config, port **3100** (checked free with `netstat` before every
  round — nothing listening on 3000 or 3100, so no config was copied and no
  other workstream's process was touched).
- Cases:
  · tsc **clean (0 errors)** before each of the two commits.
  · COMMIT 1 — vitest accounting **62 passed / 0 failed**, 4 files (engine 39,
    the new `src/lib/services/accounting.integration.test.ts` 10, import and
    export integration unchanged). New coverage: the negative-net refusal, the
    Int/negative/cap refusals, a net of exactly zero ACCEPTED (the boundary is
    not off by one), non-payroll rows stripped on write, clearing stores NULL
    and the export omits the key, a typed 0 stays 0, and editing an IMPORTED row
    preserves deduction 100 / bonus 50. Engine side: the adjustment reaching
    `expenseIn`, `pnl`, `netIn`, `treasuryThrough`, `departments` and
    `dashboard`, a bonus raising `apTotal` by exactly the bonus, and the roster
    standing untouched through it.
  · COMMIT 1 — Playwright `e2e/accounting.spec.ts` **6 passed / 0 failed**.
  · COMMIT 2 — vitest accounting **74 passed / 0 failed**, 4 files (+12 in the
    service integration file: every paid-state transition named in the brief —
    unpaid auto → override, paid auto → override, a deliberate un-approval,
    delete unpaid, delete paid with its ORIGINAL date, toggle-then-delete in
    both directions, move to another month, move to another person, move off
    payroll — plus the dormant-mark equivalence check that compares every total
    with and without the mark to the piaster, the roster-untouched check and the
    department-bucket check).
  · COMMIT 2 — Playwright `e2e/accounting.spec.ts` **7 passed / 0 failed**,
    2.0m. `test-results/.last-run.json` → `{"status": "passed",
    "failedTests": []}`, READ FROM THE FILE, not inferred from a piped tail.
  · `src/lib/brand-tokens.test.ts` **9 passed** — no new token was introduced
    (the row maths uses `.u-muted`, the modal banner `.info-banner`, the new
    action `.row-toggle--restore`, all existing and token-driven), and a hex /
    rgb / font-family scan over both touched UI files returns nothing.
  · Migration check: `prisma/migrations/.../migration.sql:35-36` already
    declares `"deduction" INTEGER` and `"bonus" INTEGER`. NO migration written.
- Failures found and fixed: **BUG-012** — `e2e/accounting.spec.ts` was ALREADY
  RED on a clean tree, before any of this work. Its cross-brand paint comparison
  sampled a settled ✓'s background the instant `toHaveClass(SETTLED)` resolved,
  and `.row-toggle` transitions `background-color` over .15s, so it read
  `rgba(230, 244, 236, 0.97)` against the ByteForce sample's solid
  `rgb(230, 244, 236)` — a different alpha every run (0.925 and 0.97 observed).
  Confirmed pre-existing by stashing the ADR-058 work and re-running the single
  test on clean `main`. Fixed with a `settledPaint()` helper that polls until
  the paint stops moving; the missing-token case the sampling exists to catch
  still fails, as a timeout rather than a mismatch.
- Two e2e failures of my own, both fixed before the commit: a strict-mode
  violation where the person's name matched both the modal banner and the Person
  option (scoped to `.info-banner`), and an assertion that tried to read a
  far-future member's salary off the Roster page, which evaluates everyone at
  TODAY by design (replaced with the two assertions that actually prove the
  roster stands — next month's derived row, and the row that returns after the
  override is deleted).
- Verdict: **PASS** for the stated scope. The full suite is `/phase-gate`'s job.

## Run 060 — 2026-08-21 — ADR-058 review round: the FULL gate on the final tree, plus a money proof
- Scope: the same two commits (ADR-058), re-gated after a review round whose
  seven findings were fixed and folded back into them. Unlike Run 059 this is
  the FULL gate: whole vitest suite, whole Playwright suite, brand audit, and a
  numbered money proof of the deduction and the bonus.
- Suites/commands, all launched from `D:\CRM` with a CAPITAL D (the Run 052
  trap: a lowercase cwd kills vitest here):
  `npx tsc --noEmit` · `npx vitest run` (whole suite) · `npx playwright test`
  (whole suite) on the stock config, port **3100** (`netstat` showed nothing
  listening on 3000 or 3100 before each round, so no config was copied and no
  other workstream's process was touched; the one orphaned `next start -p 3100`
  left by a cancelled round was verified by command line as this run's own child
  before being stopped).
- Cases:
  · `npx tsc --noEmit` — **clean, 0 errors**, on the final tree.
  · `npx vitest run` — **347 passed / 0 failed**, 26 files (was 339/26 on the
    pre-review tree: +8 new tests, all of them regression guards for this
    round's findings). New in `accounting.integration.test.ts`: 2b rewritten
    (the parked mark and the restore), 2c (a DELIBERATE un-approval, and that it
    stays gone), 4 rewritten against a distinct seeded approval date, 4b (an
    approval that ORIGINATES on the override), 6d (moving an on-hold override
    onto an approved person-month), 7 (the second covering row refused on both
    create and update, with the unlinked extra still allowed), 8 (no orphan mark
    where the roster posts no salary) and THE MONEY PROOF. New in
    `import.integration.test.ts`: the negative-net line refused before the
    REPLACE runs, and a negative-component line that still nets ≥ 0 imported
    untouched for fidelity.
  · `npx playwright test` — **FULL SUITE, 67 passed / 0 failed / 2 skipped**
    (`audit.spec.ts`, skipped by its own guard as before), 10.1m, exit code 0.
    `test-results/.last-run.json` → `{"status":"passed","failedTests":[]}`,
    READ FROM THE FILE, not inferred from a piped tail. Two assertions added to
    the override journey: the month and person fields are `disabled` in override
    mode, and a second payroll row for the same person-month is refused with
    *"already has a payroll row"* while the row count and the tile stay put.
  · BRAND AUDIT over the changed UI (`forms.tsx`, `expenses/page.tsx`,
    `dict/accounting.ts`, `design-system.css`) — **PASS**. (1) Hex / rgb /
    font-family scan over every added line: nothing. (2) Scope: the accounting
    shell re-stamps `[data-brand]` per company and the changed markup is
    brand-agnostic (`.info-banner`, `.field-input`, `.row-toggle--restore`,
    `.u-muted`, `text-brand-danger` → `--color-brand-danger`). (3) B-Systems: no
    pink surface, no gradient, no mesh; the one new rule uses
    `--color-surface-tint`, which is Lavender Mist there. (4) ByteForce: palette
    untouched, no emoji in any new App A string. (5) RTL: no physical
    left/right added. ONE FINDING, FIXED: the newly reachable
    `.field-input:disabled` state had no defined appearance and would have
    borrowed the browser's grey — given `--color-surface-tint` / `--color-muted`,
    both of which exist in ALL THREE scopes (`branding/byteforce/tokens.css:36`,
    `branding/b-systems/tokens.css:44`, `src/themes/neutral.css:31` and :27/:40).
- MONEY PROOF (`accounting.integration.test.ts` → "ADR-058 — the money proof",
  all figures Int piasters, EGP ×100). One month (2026-03), two people on the
  roster — Nour 500,000 in Branding, Sara 700,000 in Video — one collected
  invoice of 2,000,000, Nour's salary approved and Sara's not:
  | after | month payroll | paid | on hold | P&L expenses | P&L net | A/P | treasury | roster |
  |---|---|---|---|---|---|---|---|---|
  | 0 · two DERIVED salaries | 1,200,000 | 500,000 | 700,000 | 500,000 | 1,500,000 | 700,000 | 1,500,000 | 1,200,000 |
  | 1 · Nour −20,000 deduction, Paid | 1,180,000 | 480,000 | 700,000 | 480,000 | 1,520,000 | 700,000 | 1,520,000 | 1,200,000 |
  | 2 · Sara +30,000 bonus, On hold | 1,210,000 | 480,000 | 730,000 | 480,000 | 1,520,000 | 730,000 | 1,520,000 | 1,200,000 |
  | 3 · the ✓ on Sara's row | 1,210,000 | 1,210,000 | 0 | 1,210,000 | 790,000 | 0 | 790,000 | 1,200,000 |
  Every movement is exactly the adjustment and nothing else: −20,000 on the
  deduction (month total, paid spend, P&L expenses; +20,000 to net profit and to
  the treasury — the cash he did not pay out), +30,000 on the bonus (month
  total, on-hold, A/P) with paid spend, the P&L and the treasury UNMOVED,
  because an unapproved bonus is not cash. The ✓ then moves 730,000 from on-hold
  to paid in one step. `committedSalary` reads the ROSTER and never moves:
  1,200,000 in all four states — the proof no roster segment was written.
  NO PERSON COUNTED TWICE, at every step: 2 payroll rows for 2 distinct
  rosterIds, with the derived count falling 2 → 1 → 0 → 0 as the overrides take
  over. Departments: Branding 480,000, Video 730,000, shared Overhead 0, and
  480,000 + 730,000 = 1,200,000 − 20,000 + 30,000 exactly.
- Failures found and fixed in this round (each reproduced against the real
  database BEFORE the fix and re-measured after — see PROGRESS Entry 053):
  · HIGH — the shadow deleted the approval mark on ACQUIRE. Measured before:
    approved March salary paidExpenseIn 500,000 → create an On hold linked row →
    0, mark gone → delete the row → still 0, derived row back UNAPPROVED. After:
    500,000 → 0 (covered, on hold) → 500,000 with paidDate 2026-03-05 intact.
    Same via a move: two approved people 1,000,000 → 0 before, → 500,000 (only
    the covered one) and both marks standing after.
  · HIGH — two linked payroll rows for one person-month: 2 rows and
    paidExpenseIn 1,000,000 for one 5,000 EGP salary before; a 400 naming the
    existing row after, on create AND on update, with one row and 480,000.
  · MEDIUM — the import had no negative-net floor: `{amount: 5000,
    deduction: 9000}` imported to a net of −400,000 (an expense that ADDS EGP
    4,000). Refused by name now, before the REPLACE transaction, with
    `acctExpense.count` still 0. A line that nets ≥ 0 through negative
    components (5000 − (−1000) + (−2000) = 4000) still imports untouched:
    treasuryNow −400,000, paidExpenseIn 400,000.
  · LOW — the mark's approval date was rewritten with today: seeded 2026-03-05,
    read back 2026-08-21 before; 2026-03-05 through the create and the delete
    after. The old test could not catch it (it compared against the override's
    own date, which is today's); the fixture now seeds a distinct earlier date.
  · LOW — an orphan mark for a person-month the roster does not pay: after
    delete the mark persisted, and reactivating the member made autoPayroll
    return the salary `paid: true` with paidExpenseIn 500,000, nobody having
    ticked it. After: no mark, `paid: false`, 0.
  · LOW ×2, presentation — the two Arabic payroll labels both opened with
    «تعديل» (they now differ at word one, as the English pair does), and the
    override banner named a month frozen at open time while the month field
    stayed editable (both that field and the person are now locked).
  One e2e failure of my own, fixed before the gate: `getByRole("button",
  {name: "Cancel"})` inside `.modal` is a strict-mode violation — the × close
  button carries `aria-label="Cancel"` too. Scoped to `button.btn-ghost`.
- Verdict: **PASS** — full vitest, full Playwright, tsc and the brand audit all
  green on the final tree, with the money proof measured rather than asserted.

## Run 061 — 2026-08-21 — ADR-059: one prospect pipeline, Waiting, and the login as its own action
- Suites/commands: `npx tsc --noEmit` (clean at every one of the four commits) ·
  `npx vitest run` (full, from `D:/CRM`) · `npx playwright test` (full, build +
  `next start -p 3100`) · a throwaway-database migration proof run twice ·
  `/brand-audit` checklist.
- Cases: **vitest 359 passed / 0 failed** (26 files) · **Playwright 70 passed /
  0 failed / 2 skipped** (10.2 min); `test-results/.last-run.json` reports
  `"status": "passed"` with an empty `failedTests`, read alongside the summary
  line rather than a tail-piped result.
- MIGRATION PROOF (the highest risk in this change), on a fresh embedded
  Postgres, schema deployed WITHOUT the new folder, then seeded and migrated
  with the real `prisma migrate deploy`:
  · BEFORE — partner cards at every OLD stage: `lead 1 · didnt_answer 1 ·
    following_up 1 · meeting_setting 1 · won 1 · lost 1`, plus one already
    migrated agent at `contacted`. Totals: 7 prospects, 1 directory Partner,
    1 attributed lead, 7 ActivityLog rows, 6 follow-ups, 6 meetings,
    3 pending undo entries.
  · AFTER — `lead 1 · contacted 1 · didnt_answer 1 · meeting_setting 1 ·
    qualified 1 · lost 1`, agent `contacted 1` untouched. Same totals for every
    table (7 / 1 / 1 / 7 / 6 / 6) — nothing created, nothing deleted — and
    pending undo 3 → 1 (the affected admin's whole set retired, the bystander
    admin's entry survived).
  · Relations: the converted partner kept `converted`, its directory Partner,
    that Partner's attributed lead, and both child records. Its History was
    rewritten to the new vocabulary while the INTERNAL lead's `following_up`
    history was untouched. Zero rows left on a retired stage.
  · IDEMPOTENCE: `migrate deploy` again (no pending migrations) AND a raw
    re-execution of every shipped statement — the full snapshot compared equal.
- SPEC coverage touched: §10.2 PP-1…PP-9 in full (unit, per row, for BOTH
  kinds), §7.2/§7.2b/§7.2c, §10.1 and the V2 B-rows as a regression net (the
  new `cancelledDestinations` slot must answer identically for the three lead
  pipelines), §13 journeys 3 and the partners/agents pair.
- Failures found and fixed inside the round: (1) `historyPhrases` dropped the
  legacy `PA-2` key when the two configs collapsed into one — every agent card
  moved during ADR-057's two days would have lost its "Returned to Lead" pill;
  fixed by naming the retired id explicitly, with its own test. (2) Three e2e
  drag failures, all the same root cause: dnd-kit scores the collision on the
  dragged CARD's rect and the grip sits at the card's inline-start edge, so
  aiming the POINTER at a column centre leaves the card straddling its
  neighbour — a drop meant for Contacted landed in Lead. The helper now aims so
  the CARD lands centred, and scrolls both ends into view first (seven columns
  are wider and taller than six). (3) A To-Do assertion matched the Undo
  button's own label ("Moved Quiet Contact to Contacted"); scoped to the list.
- Verdict: **PASS** — tsc, full vitest, full Playwright and the brand audit
  green, with the data migration proved on a throwaway database rather than
  asserted.
## Run 062 — 2026-08-21 — ADR-059 review round: fourteen findings adjudicated, then the FULL gate
- Scope: the same four commits (ADR-059), re-gated after a review round whose
  findings were fixed and folded BACK into them — no fifth commit. Full gate:
  tsc, whole vitest suite, whole Playwright suite, brand audit, and a second
  migration re-proof on a throwaway database.
- Suites/commands, all launched from `D:\CRM` with a CAPITAL D (the Run 052
  trap: a lowercase cwd kills vitest here):
  `npx tsc --noEmit` · `npx vitest run` (whole suite) · `npx playwright test`
  (whole suite) on the stock config, port **3100** (`netstat` showed nothing
  listening on 3000 or 3100 before the round, so no config was copied and no
  other workstream's process was touched) · `npx tsx .audit/migration-reproof.ts`
  (throwaway embedded Postgres on port 5477, deleted afterwards).
- Cases:
  · `npx tsc --noEmit` — **clean, 0 errors**, on the final tree.
  · `npx vitest run` — **361 passed / 0 failed**, 26 files (was 359/26 at Run
    061: +2 net, +5 new assertions folded into existing tests). New:
    `todo.integration.test.ts` "PP-8: a follow-up recorded on a Didn't Answer
    card reaches the To-Do" and "PP-8: a follow-up recorded on a meeting card
    stands BESIDE the meeting" (the old case that pinned the opposite was
    rewritten, not deleted — it still asserts the terminals stay out and that a
    NEWER meeting supersedes a follow-up); `prospect-stages-migration.integration.test.ts`
    grew an unexpected-kind fixture (`reseller` at `following_up` and at `won`),
    a `fingerprintValid` column in the parity snapshot, an `updatedAt`
    before/after comparison on BOTH paths, and a surviving-undo fixture (a
    pending entry whose payload names a LIVE stage on a card the rename MOVES);
    `transition.test.ts` PP-6 now pins `requiredGroupForTarget` per kind for
    every active origin.
  · `npx playwright test` — **FULL SUITE, 71 passed / 0 failed / 2 skipped**
    (`audit.spec.ts`, skipped by its own guard as before), 11.0m, exit code 0.
    `test-results/.last-run.json` → `{"status":"passed","failedTests":[]}`,
    READ FROM THE FILE, not inferred from a piped tail. New row, `ok 38`:
    *"PP-6: an agent drags into Qualified with no modal; PP-4 still gates the
    partner"* — the agent's drop leaves `.modal` at count 0 and the card wears
    "No login yet"; the seeded Alexandria Trading House partner wears it too;
    the partner's own drop opens the completeness gate (Key person name,
    Importance) with NO password field, and Cancel reverts to Lead.
  · BRAND AUDIT over the changed UI (`PartnersBoard.tsx`, `pages.tsx`) — **PASS**.
    (1) Hex / rgb / hsl / font-family scan over every ADDED line in the diff:
    nothing. (2) No new class and no new i18n key: the partner card reuses
    `.bcard-tag` and the existing `pPipeline.noLoginYet` (EN + AR already
    shipped), so every existing English string is byte-identical. (3) Scope
    integrity re-measured with the same `scopeBody` parser the guard now uses:
    44 `--color-stage-*` tokens declared, 44 of them INSIDE the brand block, in
    all three of `branding/byteforce/tokens.css`, `branding/b-systems/tokens.css`
    and `src/themes/neutral.css` — none outside, and the Waiting family
    (`""`, `-accent`, `-chip`, `-chip-ink`) present in every scope. (4) B-Systems:
    no pink surface, no gradient, no mesh added. (5) ByteForce: palette
    untouched, no emoji. (6) RTL: no physical left/right added.
- MIGRATION RE-PROOF (`.audit/migration-reproof.ts`, throwaway embedded Postgres,
  port 5477, fresh data dir, deleted after the run). The production shape, not a
  simulation of it: the new folder is parked OUTSIDE `prisma/migrations`, the
  schema is deployed from scratch without it, production-shaped rows are written
  in the RETIRED vocabulary, and then the real `npx prisma migrate deploy` runs —
  exactly what `scripts/start.mjs` runs at boot.
  · STEP 1 — `migrate deploy` from scratch: **12 migrations found, 12 applied**,
    "All migrations have been successfully applied."
  · BEFORE — **6 prospect rows**: `agent:contacted=1 · agent:qualified=1 ·
    partner:following_up=1 · partner:waiting=1 · partner:won=1 ·
    reseller:won=1`. Prospect history `following_up->won=2 · lead->following_up=1`.
    Internal lead: stage `following_up=1`, history `new->following_up=1`.
    Pending undo `admin-x=2 · admin-y=1 · admin-z=1`.
  · STEP 2 — `migrate deploy` again: **13 migrations found**, the new one
    applied. AFTER — **6 prospect rows** (nothing created, nothing deleted):
    `agent:contacted=1 · agent:qualified=1 · partner:contacted=1 ·
    partner:qualified=1 · partner:waiting=1 · reseller:qualified=1`. The
    unexpected kind travelled WITH the partners, which is what `kind <> 'agent'`
    promises. Prospect history `contacted->qualified=2 · lead->contacted=1`.
    Internal lead UNTOUCHED: stage `following_up=1`, history `new->following_up=1`.
    Pending undo `admin-x=0` (the whole pending set of the admin holding a
    DEAD-stage snapshot retired, older row included) · `admin-y=1` · `admin-z=1`.
  · STEP 3 — IDEMPOTENCE, twice over: `migrate deploy` a third time reports
    **"No pending migrations to apply."**, and a raw re-execution of every
    shipped statement leaves the whole count structure byte-identical
    (`idempotent (run1 === run2): true`).
  · `updatedAt` untouched by the SQL across the whole run (`true`) — the property
    undo's fingerprint and the board's ordering both depend on, and the reason
    the restore twin was moved to `$executeRaw`.
  · `_prisma_migrations` tail: `20260818100000_vault_module finished=true ·
    20260819180000_agent_stages finished=true ·
    20260821180000_unified_prospect_stages finished=true`.
- MUTATION PROOFS (a green test proves nothing until it can fail):
  · Narrow the migration's seven `kind <> 'agent'` predicates to
    `kind = 'partner'` → the new fixture fails, naming the stranded rows
    (`reseller:following_up=1 · reseller:won=1` where `contacted`/`qualified`
    were expected). Restored byte-for-byte (`git diff` on `prisma/migrations/`
    empty) and re-run green.
  · Restore `tx.partnerProspect.updateMany` in `normaliseProspectStages` → the
    parity test fails on `fingerprintValid: true` vs `false`. Restored and
    re-run green (3/3).
- Findings adjudicated (14 raised, several duplicates of the same defect):
  · FIXED — the ONE board judged every drop with `partnersConfigFor("partner")`,
    so an AGENT dragged into Qualified opened a confirmation modal with no fields
    in it, against PP-6 and the file's own comment. `onDragEnd` now resolves
    `partnersConfigFor(card.kind)`; the shared config is kept only for rendering
    columns. Covered by a new e2e row and a new unit row.
  · FIXED — the To-Do filtered `didnt_answer` out by COLUMN while the engine
    offers "Record a follow-up" from there, so the record went nowhere. SPEC
    §7.2c is normative and wins; the projection is now every ACTIVE stage. The
    test that pinned the old behaviour was rewritten.
  · FIXED — a follow-up recorded on a `meeting_setting` card removed the MEETING
    from the To-Do (and from the card's datum). The meeting row no longer
    competes; the card keeps the meeting datum in its own column.
  · FIXED — `normaliseProspectStages` bumped `@updatedAt` where the SQL does
    not, which would strand a restored pending undo on a permanent 409 and
    re-sort the board. Now `$executeRaw`, with the parity test widened to diff
    `updatedAt` and fingerprint validity.
  · FIXED — a qualified PARTNER with no login was indistinguishable from one
    with an account (PP-4 sets `converted` at qualification). "No login yet" is
    now computed for both kinds from the detail's own two conditions; SPEC §7.2b
    narrowed to card-carries-state / detail-carries-action, recorded in ADR-059.
  · FIXED — the stage-token guard scanned the FILE, not the `[data-brand]`
    SCOPE, so a misplaced token would pass (the Run 058 blind spot). Routed
    through `scopeBody`, like the accounting-green guard beside it.
  · FIXED (housekeeping) — `SAME_STAGE_FORM_SLOT` deleted (zero callers, and it
    composed through the now-nullable `followUpStage`); the migration test grew
    the unexpected-kind fixture that turns its header's claim into an assertion;
    four stale comments in `prisma/schema.prisma` and `services/partners.ts`
    naming the deleted `won_agent` gate rewritten to cite `createAgentAccount` /
    `createPartnerLogin` and PP-4a.
  · REFUTED — "widen the migration's stranding guard to every card the
    statements moved". The suggested predicate (`p.stage IN
    ('contacted','qualified')`) matches ALL partner cards after a successful
    run, so a retry — which `scripts/start.mjs` and the `/api/health` self-heal
    both perform — would retire undo entries created AFTER the first run. That
    destroys the documented idempotence to fix a frozen LABEL that names a
    retired column while the undo itself still applies correctly (proved above:
    `admin-y` keeps his entry and its fingerprint stays valid). The guard's own
    comment scopes it to the dead-stage WRITE-BACK, which is what it does.
- Verdict: **PASS** — tsc clean, full vitest 361/361, full Playwright 71 passed /
  2 skipped / 0 failed with `.last-run.json` green, brand audit PASS, and the
  data migration re-proved on a throwaway database with before/after row counts
  and two mutation proofs rather than a re-read.

## Run 063 — 2026-08-22 — ADR-060: roster lock, media_campaign + bsystems dept, the module bar, the install identity
- Suites/commands:
  - `npx tsc --noEmit` — clean after every one of the four commits.
  - `npx vitest run src/lib/accounting src/lib/services/accounting.integration.test.ts`
    — 5 files, 99 passed / 0 failed (engine + NEW constants.test.ts vocabulary
    guard + services integration + export/import round trips). Includes the
    regression that PROVES no historical number moved: the founder's real
    export (backups/all-companies-2026-08-17.json) still round-trips with
    identical totals, UNEDITED — that file already holds two campaign
    expenses booked under the pass-through label, and both still count
    exactly as before.
  - `npx playwright test e2e/accounting.spec.ts e2e/module-bar.spec.ts
    e2e/qa-sweep.spec.ts e2e/zoom.spec.ts e2e/nav-slider.spec.ts
    e2e/i18n.spec.ts e2e/board-touch.spec.ts e2e/leads-filters.spec.ts` —
    36 passed / 0 failed (6.9m), `.last-run.json` status "passed". qa-sweep
    now samples 601px (the band the four-segment strip overflowed by +44px)
    on every role, and the NEW module-bar spec runs with real scrollbars.
  - `npx playwright test --config=playwright.port3200.config.ts
    e2e/app-icon.spec.ts` — 1 passed; run on a COPY of the config at port
    3200 because another workstream (D:\Healthcare App) held 3100; the copy
    was deleted afterwards, per the port rule. Proves on the BUILT app that
    the root apple-icon + manifest inject without a root layout, the (home)
    favicon is the real mark, and the group icons are untouched.
- Cases: 137 passed / 0 failed / 0 skipped (99 unit+integration, 37 e2e, one
  interim e2e failure fixed mid-round: the Arabic leg raced the locale switch
  — clicking عربي then navigating cancels the setLocale action; the test now
  waits for html[dir=rtl] before navigating).
- Failures: none outstanding.
- SPEC coverage touched: §15 sweep (overflow at the new 601px viewport);
  accounting module (ADR-052/054/058 journeys re-run green, byte-identical
  strings asserted); the four-shell switcher walk; RTL legs.
- Review fold (same session, before push — the fixes live INSIDE these same
  four commits): module-bar.spec.ts grew a 6th test (320px: the long labels
  really overflow their ~67px cells and the cut is a visible ellipsis on the
  label span — text-overflow never applies to the grid seg itself); both
  sheet tap-size loops (qa-sweep + module-bar) now pin width ≥44 as well as
  height (the EN toggle segment was ~35px wide); accounting.spec.ts asserts
  the roster pointer as VISIBLE adjust-banner text, not only the badge's
  hover-only title. Final-tree full-suite gate: Run 064 below.
- Verdict: PASS — all four commits carried their own green tests; the full
  suite remains the gate phase's job.

## Run 064 — 2026-08-22 — ADR-060 review fold, then the FULL gate on the final tree
- Suites/commands:
  - `npx tsc --noEmit` — clean on the final tree (and after every fold edit).
  - `npx vitest run` — **27 files, 378 passed / 0 failed** (93.6s), rerun on
    the final tree after the review fold.
  - `npx playwright test` — **FULL SUITE: 79 passed / 0 failed / 2 skipped
    (the opt-in AUDIT=1 pair)** in 8.4m, port 3100 (free this session — no
    config copy needed). `test-results/.last-run.json` →
    `{"status":"passed","failedTests":[]}`.
- Money proof (the REAL engine via tsx, piasters, vs an identical base):
  - `media_campaign` 345,678 piasters (EGP 3,456.78), paid: P&L
    totalExpenses **+345,678**, expenseByType.media_campaign = 345,678,
    net **−345,678**; month total (expenseIn) **+345,678**, netIn
    **−345,678**; treasuryThrough **−345,678**. Every delta EXACTLY the
    row's piasters.
  - Pass-through unchanged: client budget 1,000,000 in (fee 150,000),
    850,000 forwarded → net delta **+150,000 (the fee only)**,
    totalExpenses delta **0**, treasury delta **+150,000** — the held
    850,000 washed through treasury and never touched profit.
- Measured mobile numbers (review findings, verified by the new assertions):
  - 320px viewport (305px client width, real scrollbars): each module-bar
    1fr cell ≈67px; ACCOUNTING/BYTEFORCE/B-SYSTEMS genuinely overflow
    (scrollWidth > clientWidth asserted on the label span) and the cut now
    carries an ellipsis (computed text-overflow asserted on the SPAN — a
    grid seg ignores it). Page overflow still ≤1px. At 390px (~85px cells)
    nothing clips.
  - Burger-sheet switcher segments: all six ≥44×44px asserted in BOTH axes
    (qa-sweep + module-bar loops); the EN toggle segment was ~35px wide
    before `min-inline-size: 44px`.
  - The roster pointer is VISIBLE modal-banner text ("…open Payroll
    Roster.") asserted in accounting.spec — no longer only a hover title.
- Gate discovery (fixed test-side, see IMPLEMENTATION "board auto-scrolls
  under a held drag"): the FULL suite failed twice at
  board-touch's grip-drag — green in isolation, green in Run 063's subset,
  green in Run 062's full gate. Repro pinned to accounting.spec (heavier
  since this batch) running first; the trace showed the drop landing on
  "New → Meeting Setting": dnd-kit's edge auto-scroll slid the board a full
  column under the held finger, and the test's PRE-drag drop coordinate hit
  the next stage, whose form has no "Follow-up date" field. Product correct;
  test fixed to park outside the auto-scroll zones, re-aim at the LIVE
  column box, and assert the modal eyebrow names the intended stage
  (a mis-aim now fails in ms, not a 60s hang). Pair repro green (grip drag
  2.4s), then the full suite above.
- Brand audit (checklist, by hand, over the changed UI): **PASS**. Only raw
  colors in the changed set are src/app/manifest.ts's documented asset
  exemption (#1D267D mirrors --bs-indigo; PWA manifests cannot read CSS
  tokens — ADR-060). New CSS is token-only (all tokens pre-existing in all
  three scopes), logical-properties RTL-safe (min/max-inline-size), no new
  fonts, no emoji in App A strings, brand scopes untouched (bar renders
  inside each shell's own data-brand root).
- Failures: none outstanding.
- Verdict: **PASS** — the four folded commits plus the board-touch aim fix
  shipped together on this green tree.

## Run 065 — 2026-08-23 — ADR-061: date-only follow-ups + the Today chip
- Suites/commands:
  - `npx tsc --noEmit` — clean after each of the two commits.
  - `npx vitest run src/lib/services/todo.integration.test.ts
    src/lib/services/same-stage.integration.test.ts
    src/lib/services/bsystems.integration.test.ts
    src/lib/services/leads.integration.test.ts` — 4 files, 72 passed
    (date-only round: withTime pins added; the two 09:00-Cairo-default
    pins — bsystems "day-only follow-up", same-stage light form — now
    guard every role).
  - `npx vitest run src/lib/datetime.test.ts src/lib/brand-tokens.test.ts`
    — 2 files, 13 passed (new sameCairoDay unit test; three-scope guards
    untouched by the chip CSS, which adds no tokens).
  - `npx playwright test byteforce-board board-touch journey1… journey3…
    journey4… prospect-pipeline same-stage todo.spec todo-assign` —
    23 passed (date-only round: forms without time inputs, board key
    datum date-only, `Follow-up time` asserted absent, `.last-run.json`
    status passed).
  - `npx playwright test follow-up-today byteforce-board board-touch
    leads-filters` — 11 passed (chip round: toggle on shows only today's,
    off restores, chip count === rendered cards === pill, overdue card
    disappears/reappears, Arabic اليوم RTL pass; `.last-run.json` passed).
- Cases: 46 e2e + 85 unit/integration passed / 0 failed / 0 skipped
  (34 e2e re-run in both rounds counted once per round above).
- Failures: none.
- SPEC coverage touched: §6.2 field groups (follow_up date-only), §6.3/V2
  §2.3 boards, T-1/T-5 forms, journeys 1/3/4, ADR-042 parity, ADR-059
  prospect-board exclusion.
- Verdict: PASS — both commits green in isolation; full suite deferred to
  the phase gate as usual.

## Run 066 — 2026-08-23 — ADR-061: the Today-only To-Do
- Suites/commands:
  - `npx tsc --noEmit` — clean.
  - `npx vitest run src/lib/services/todo.integration.test.ts
    src/lib/services/same-stage.integration.test.ts
    src/lib/services/assign.integration.test.ts
    src/lib/services/bsystems.integration.test.ts` — 4 files, 70 passed.
    The ADR-059 record-driven prospect projection tests became the ADR-061
    absence guards (no stage, record or meeting brings a prospect row
    back; a control lead's follow-up still lists); new money-does-not-
    vanish test pins statement/milestone expected YESTERDAY under Today
    while an overdue follow-up stays invisible.
  - `npx playwright test todo.spec todo-assign prospect-pipeline` —
    12 passed (`.last-run.json` status passed): no Overdue heading, the
    prospect row absent with a recorded follow-up due today, the assign/
    take-it flow intact on a today-due row.
- Cases: 12 e2e + 70 integration passed / 0 failed / 0 skipped.
- Failures: none.
- SPEC coverage touched: ADR-041 To-Do projection (superseded in part by
  ADR-061), PP-8 To-Do half (removed by ADR-061 — pipeline side intact),
  statements/milestones due semantics.
- Verdict: PASS — commit green in isolation; full suite is the gate's job.

## Run 067 — 2026-08-23 — ADR-061 ship gate (review-round fixes folded in)
- Review round folded into the three ADR-061 commits before this gate:
  `followUpDueAt` gains the spring-forward re-anchor (+ new groups.test.ts),
  the Today chip's Cairo day is sampled post-mount / on press via the shared
  `useTodayFilter` (no SSR hydration mismatch, no stale count across Cairo
  midnight; one memoized pass + a cached Intl formatter), a PRESSED chip
  with cards merely hidden says "No follow-ups due today" (new key, real
  Arabic), and docs corrections (FIVE→FOUR removed time inputs; the
  chip-hides-overdue reading added to the founder-confirmation flag).
- Suites/commands:
  - `npx tsc --noEmit` — clean on the final tree.
  - `npx vitest run` (FULL) — 29 files, 382 passed / 0 failed / 0 skipped
    (new groups.test.ts pins: 09:00-Cairo default, an explicit posted time
    kept, and 2026-04-24 00:30 — a wall-clock that does not exist — staying
    on its POSTED date instead of the eve).
  - `npx playwright test` (FULL suite; build + `next start` on 3100) —
    82 passed, 2 skipped, 0 failed in 12.7m. The two skips are
    audit.spec's opt-in guard (`AUDIT=1`), pre-existing and unrelated.
    `test-results/.last-run.json`: status "passed", failedTests [].
- Brand audit (checklist, by hand, over the changed UI): **PASS**. The
  review round adds NO CSS and NO tokens — the new empty-state string rides
  the existing token-driven `.col-empty`, the chip CSS is unchanged
  (stage vars with token fallbacks only). No raw colors or font-family in
  the round's additions, no physical left/right properties, real Arabic on
  the one new key, existing EN strings byte-identical.
- Cases: 84 e2e (82 passed + 2 pre-existing opt-in skips) + 382
  unit/integration passed / 0 failed.
- Failures: none.
- SPEC coverage touched: full regression — §6.2 field groups, both CRM
  boards (§6.3 / V2 §2.3), all journeys, To-Do, accounting, portal — the
  ship gate for the three ADR-061 commits.
- Verdict: **PASS** — shipped to origin/main.

## Run 068 — 2026-08-23 — ADR-062 commit 1: the TodoDone table, service and walls
- Suites/commands:
  - Migration proof on a THROWAWAY embedded Postgres (fresh data dir, port
    5700-range): `prisma migrate dev --name todo_done` generated
    `20260823071649_todo_done` on top of the 13-migration head; then on a
    SECOND fresh throwaway `prisma migrate deploy` applied all 14 from
    scratch and a repeat run reported "No pending migrations to apply"
    (idempotent boot).
  - `npx tsc --noEmit` — clean.
  - `npx vitest run` on todo-done.integration.test.ts +
    backup.integration.test.ts + todo.integration.test.ts — 3 files,
    27 passed / 0 failed / 0 skipped.
- Cases: 27 passed / 0 failed / 0 skipped. Covers: check/uncheck round-trip
  with completer identity + idempotence; the IDENTITY rule (new follow-up =
  new id arrives uncheckable-clean, old id refused); the dueAt snapshot
  refresh on a rescheduled meeting; liveness walls (moved stage, archived,
  not-today, overdue, unarranged/resolved/superseded meeting); brand from the
  route (cross-brand 404 both directions); ADR-061 prospect-parented records
  404 in leadIdOfTodoRecord; money kinds (pending-expected-yesterday
  checkable, paid refused, completed/undated refused, byteforce refused);
  Postgres-level cascades through deleteLead (FollowUp cascade AND the
  hand-deleted milestone path); backup round-trip with a TodoDone row (ids +
  FKs + completer survive) and a pre-TodoDone payload restoring cleanly with
  zero marks.
- Failures: none.
- SPEC coverage touched: §5.8 (new — manual completion walls + identity), §3
  server-side permissions, backup/restore invariants (ADR-053 sync triangle).
- Verdict: **PASS** — commit 8c894e9.

## Run 069 — 2026-08-23 — ADR-062 commit 2: the projection's Done section + UI round
- Suites/commands:
  - `npx tsc --noEmit` — clean.
  - `npx vitest run` on todo.integration.test.ts + todo-done.integration.test.ts
    — 2 files, 32 passed / 0 failed / 0 skipped (the 8 new ADR-062 projection
    cases on top of the ADR-041/061 set, which is untouched and green).
  - `npx playwright test e2e/todo-done.spec.ts e2e/todo.spec.ts
    e2e/todo-assign.spec.ts e2e/i18n.spec.ts` (build + `next start` on 3100 —
    the port was free; no config copy needed) — 7 passed / 0 failed in 3.0m.
    `test-results/.last-run.json`: status "passed", failedTests [].
- Cases: 32 unit/integration + 7 e2e passed / 0 failed. New projection cases:
  manual check leaves Today for Done with the completer's name and unchecks
  back; day-scoped marks (yesterday's mark neither hides nor lists);
  dueAt-snapshot reset on an in-place reschedule; the founder's own example
  via the REAL event service (auto "moved" beats a prior manual check, not
  restorable); supersession (new task arrives unchecked); meeting outcome
  read over the stage it left for; money (checked statement hides TODAY only
  and is back unchecked tomorrow; paid/completed land as auto-dones;
  uncheckMilestone returns the task); done-list scoping per role. E2E: the
  accessible checkbox (aria "Mark done: …"), Done — N heading, line-through
  + "Done · Elmur", uncheck restore, the board's drag event minting the
  disabled "Moved to Meeting Setting" auto-done row while the new meeting
  task arrives unchecked; the agent checking HIS row and 403ing on an
  admin-bucket record id and on the money kinds; todo-assign + todo + i18n
  re-run untouched-green (existing EN strings byte-identical).
- Brand audit (checklist, by hand, over the changed UI): **PASS** — the
  checkbox is the native input every other screen uses, zero new CSS and
  zero new tokens (three-scope law untouched); done rows use existing
  utilities (`text-brand-muted`, `line-through`); no physical left/right
  properties (flex order keeps RTL); real Arabic on all 13 new keys.
- Failures: none.
- SPEC coverage touched: §5.8 (manual + automatic completion, Done section,
  restore asymmetry, money day-scope), §13's new To-Do completion clause,
  ADR-055 row actions regression, i18n byte-identity.
- Verdict: **PASS** — commit 01dbf41. (The FULL vitest + Playwright sweep is
  the phase gate's job, per the working agreement.)

## Run 070 — 2026-08-23 — ADR-062 SHIP GATE: review adjudication + full suite + migration re-proof
- Scope: the three ADR-062 commits (8c894e9 / 01dbf41 / 9da6541) after the
  review round was folded into them — the guard-first fix on both done
  routes, the checkbox's dead-network path, the Done section's day-scope
  label, the delayed-meeting clarification, and the route-level scope-wall
  tests that SPEC §13's clause was asserting without cover.
- Suites/commands:
  - `npx tsc --noEmit` — **clean** (0 errors), run twice: after the code
    fixes and again on the final tree.
  - `npx vitest run` (FULL) — **31 files, 408 passed / 0 failed / 0 skipped**
    in 59.6s. (+8 over Run 069's set: the new
    `src/lib/services/todo-done-routes.integration.test.ts`.)
  - `npx playwright test` (FULL suite). Port 3100 was held by another
    workstream, so the config was COPIED to `playwright.config.port3117.ts`
    (baseURL + `next start -p 3117`), run, and the copy deleted — the other
    process was never touched. **85 passed + 2 skipped (the pre-existing
    opt-in skips) / 0 failed** in 13.0m; exit code 0.
    `test-results/.last-run.json`: `{"status":"passed","failedTests":[]}`.
  - MIGRATION RE-PROOF on a THROWAWAY embedded Postgres (fresh data dir,
    port 6474, deleted after — never the dev or test cluster):
    `prisma migrate deploy` from scratch applied **14/14** migrations ending
    at `20260823071649_todo_done`; a SECOND `deploy` reported **"No pending
    migrations to apply"**; `prisma migrate status` → **"Database schema is
    up to date!"**. `_prisma_migrations`: **14 rows, none rolled back**.
    `public` base tables: **40**.
- Migration structure verified in the database itself (not from the schema
  file): `TodoDone` has 9 columns (`id`, `followUpId`, `meetingId`,
  `statementId`, `milestoneId` nullable; `dueAt` NOT NULL; `completedById`
  nullable; `completedByLabel` NOT NULL; `completedAt` NOT NULL); 6 indexes
  (pkey + FOUR unique — one per FK — + `TodoDone_completedAt_idx`); 5 foreign
  keys — FollowUp / Meeting / Statement / Milestone all `ON DELETE CASCADE`,
  `completedById → User` `ON DELETE SET NULL`.
- Row counts on the freshly migrated database: TodoDone 0, Lead 0, FollowUp
  0, Meeting 0, Statement 0, Milestone 0, User 0. Live check on that same
  throwaway: inserting one mark → TodoDone **1**; a SECOND mark on the same
  `followUpId` → **23505 unique_violation**; deleting the parent Lead →
  TodoDone **0** (the FollowUp cascade carries the mark out).
- Cases (the review round's additions): 8 new route-level integration cases —
  an anonymous POST answering **401 for a real record id and for a made-up
  one alike, with a byte-identical message** (the pre-fix code answered 404
  vs 401: this case is red on the old routes); `bsystems_sales` completing an
  internal-bucket task and 403 on an agent-owned one; agent and partner each
  reaching only their own record, with the wall holding for the UNCHECK too
  (the other man's mark survives); the money kinds refusing sales and agent
  and admitting the admin; the ByteForce route refusing the money kinds
  outright (400); brand both directions (byteforce_staff walled off a
  B-Systems record, the B-Systems admin off a ByteForce one); the ADR-061
  prospect-parented 404; a deactivated account refused on its OWN record;
  and the liveness wall still refusing the admin a not-today task. One new
  e2e case: a meeting delayed to ANOTHER day leaves Today with no Done row,
  while one delayed to later TODAY stays, unchecked (SPEC §5.8).
- Brand audit (checklist, by hand, over the changed UI — TodoBody,
  TodoCheckbox, the todo dict): **PASS**. Diff scanned for hex/rgb/hsl
  literals, `font-family`, and physical `left`/`right`/`ml-`/`mr-`/`pl-`/
  `pr-` properties: **zero hits**. The one new element is a
  `text-xs text-brand-muted` span inside the existing `.card-head`, which is
  `display:flex; justify-content:space-between` — so it mirrors in RTL by
  order, with no physical property. Zero new tokens (the three-scope law
  untouched); `--color-muted` and `--color-danger` confirmed present in all
  three scopes (branding/byteforce, branding/b-systems, src/themes/neutral).
  i18n: exactly ONE new key (`doneScope` — "Completed today" / "أُنجزت
  اليوم") with real Arabic; the dict diff is purely additive, every existing
  EN string byte-identical.
- Failures: none. Found and FILED, not fixed: **BUG-013** — undoing a T-7
  delayed reschedule leaves `outcome: "delayed"` on the meeting (pre-existing,
  in the undo snapshot's ref ordering; reproduced on the embedded test
  Postgres). It is why the To-Do keeps its `doneMeetingDelayed` label rather
  than deleting it as dead code.
- SPEC coverage touched: §5.8 (all clauses, plus the new delayed-meeting
  sentence), §13's To-Do completion clause — now actually backed by
  integration tests at the wall, which was the gap this round closed — §3
  server-side permissions, ADR-017 fresh-authorization re-read.
- Verdict: **PASS** — shipped to origin/main.

## Run 071 — 2026-08-25 — ADR-063: the optional follow-up time (both commits)
- Scope: the two ADR-063 commits — the `dueTimeSet` marker + migration +
  backfill (commit 1) and the four restored form inputs + every conditional
  follow-up display + docs (commit 2).
- Suites/commands:
  - `npx tsc --noEmit` — **clean** (0 errors), run after each commit's code.
  - `npx vitest run` (FULL) — **32 files, 420 passed / 0 failed / 0 skipped**.
    (+12 over Run 070's 408: the new
    `src/lib/services/follow-up-time.integration.test.ts` — 9 cases — and 3
    new `followUpDueTimeSet` unit cases in `groups.test.ts`.)
  - `npx playwright test` (FULL suite). Port 3100 was held by another
    workstream (a `D:\Healthcare App` Next server), so the config was COPIED
    to `playwright.port3111.config.ts` (baseURL + `next start -p 3111`), the
    suite run against it, and the copy DELETED — the other process was never
    touched. **88 passed + 2 skipped (the pre-existing opt-in skips) /
    0 failed** in 12.1m; exit code 0.
    `test-results/.last-run.json`: `{"status":"passed","failedTests":[]}`.
    (+3 over Run 070's 85: the new `e2e/follow-up-time.spec.ts`.)
- MIGRATION PROOF on a THROWAWAY embedded Postgres (fresh data dir, port 5877,
  deleted after — never the dev, test or e2e cluster). The interesting half is
  that the backfill was proved over REAL legacy rows, not an empty table:
  1. `prisma migrate deploy` on an empty database → 15/15 applied.
  2. Rewound to the PRE-ADR-063 state: `ALTER TABLE "FollowUp" DROP COLUMN
     "dueTimeSet"` + the migration's `_prisma_migrations` row deleted
     (verified absent: `dueTimeSet present before the migration: false`).
  3. Planted **5** follow-ups across both sides of Egypt's DST: 14:30 Cairo
     (summer), 09:00 Cairo (summer), 21:45 Cairo (summer), 09:00 Cairo
     (winter), 09:01 Cairo (winter). **BEFORE: 5 rows, 0 time-set.**
  4. `prisma migrate deploy` → the ADR-063 migration applied over that data.
     **AFTER: 3 time-set / 2 date-only** — 14:30, 21:45 and 09:01 marked
     chosen; both 09:00 rows (summer AND winter, i.e. the Cairo wall clock,
     not a fixed offset) left as days.
  5. IDEMPOTENCE: the migration SQL re-executed by hand → **identical
     counts (3/2)**; a third `prisma migrate deploy` → **"No pending
     migrations to apply."**
  6. DRIFT: `prisma migrate diff --from-config-datasource --to-schema
     prisma/schema.prisma --exit-code` on a second throwaway cluster →
     **"No difference detected."**, exit 0 — the hand-written SQL and
     schema.prisma agree.
- Backfill parity (unit-level, inside the vitest run): the integration test
  READS the UPDATE statement out of the shipped migration file and runs it and
  `backfillFollowUpDueTimeSet` (backup.ts's twin, used by `importBackup`)
  against identical fixtures, diffing the classification — so the restore path
  cannot drift from the migration.
- Founder-journey e2e (`e2e/follow-up-time.spec.ts`, all green): the optional
  input is present and NOT `required`; blank submits cleanly and renders a bare
  date on the lead's records, the board card and the To-Do row; a chosen 16:45
  renders "…, 16:45" in all three; 23:45 is still on TODAY's list (the Cairo
  day never moves); Arabic reads "وقت المتابعة (اختياري)" right-to-left and a
  time chosen there lands.
- Adjusted (behaviour deliberately reversed, not a regression): the three
  existing `Follow-up time` **absence** assertions from ADR-061 —
  `byteforce-board.spec.ts`, `journey4-portal-rep-cycle.spec.ts`,
  `same-stage.spec.ts` — now assert the OPTIONAL input is visible and carries
  no `required`, and their date-only assertions stay exactly as they were
  (all three leave the box blank).
- Failures/bugs filed: none.

## Run 072 — 2026-08-25 — ADR-063 review round + the full ship gate
- Scope: the five review findings raised against the two ADR-063 commits, and
  the complete gate on the tree that shipped. Fixes were folded into the two
  existing commits (`8ed1119` code/migration, `763d71d` forms/display/docs) —
  no third commit.
- Findings adjudicated (4 fixed, 1 refuted-as-a-defect but documented):
  1. **`importBackup` ran the ADR-063 backfill unconditionally** (medium) —
     CONFIRMED and FIXED. Reproduced RED first, on the embedded test Postgres,
     with a permanent regression test rather than a throwaway probe: a
     `dueTimeSet = false` FollowUp at `2026-08-20T07:00:00Z` (10:00 Cairo) was
     exported carrying `"dueTimeSet": false` and came back from `importBackup`
     as `true` (`AssertionError: expected true to be false`). The restore now
     runs the twin only for a PRE-marker payload —
     `predatesFollowUpDueTimeSet(rows)`, i.e. `rows.some(r => !("dueTimeSet" in
     r))`, because `exportBackup` has no `select` and a post-marker export
     always states the key. Same test GREEN after the gate.
  2. **`prisma/seed.ts` broke the `dueTimeSet = false ⇒ 09:00 Cairo`
     invariant** (low) — CONFIRMED and FIXED. The four seeded follow-ups were
     verified with `Intl` in Africa/Cairo as 10:00 / 11:00 / 12:00 / 13:00
     (all inside Egypt's DST window). Three now carry `dueTimeSet: true`; the
     partner-referred lead's moved `2026-08-21T09:00:00Z → 06:00Z` (09:00
     Cairo, same Cairo DAY) and stays unmarked, so the demo holds one example
     of each shape. Confirmed no test or spec pins those instants.
  3. **Four stale "UNREFERENCED since ADR-061" i18n comments** (low) —
     CONFIRMED and FIXED in `auth.ts`, `crm.ts`, `internal.ts`, `partners.ts`.
     Comments only: the four `followUpTime` strings are byte-identical
     (`"Follow-up time"` / `"وقت المتابعة"`), which `e2e/i18n.spec.ts` and the
     three form specs re-proved in the run below.
  4. **The twin's "safe to run on any database" comment** (medium, same fix as
     1) — CONFIRMED and CORRECTED: it was only ever true of rows marked TRUE.
  5. **The spring-forward hour-shift is now visible** (low) — REFUTED as a
     defect, DOCUMENTED as an accepted consequence. Re-measured by running the
     shipped `cairoToUtc`/`utcToCairo`/`followUpDueAt` algorithm over every
     2026 Egypt transition: **45 date×time cases, 45 keep their posted Cairo
     DAY, 3 clocks move** — 00:00/00:30/00:59 on 2026-04-24 → 01:00/01:30/01:59
     — and those three wall clocks do not exist that night. No instant both
     keeps the day and shows 00:30, so no behaviour change; noted beside the
     nudge in groups.ts.
- Suites/commands (final tree, all after the fixes):
  - `npx tsc --noEmit` — **clean** (0 errors, exit 0).
  - `npx vitest run` (FULL) — **32 files, 422 passed / 0 failed / 0 skipped**
    in 110.0s. (+2 over Run 071's 420: both new cases in
    `backup.integration.test.ts` — a post-marker export round-trips a
    date-only row at a non-09:00 Cairo instant unchanged, and a PRE-marker
    export with the key absent is still backfilled.)
  - `npx playwright test` (FULL suite) — **88 passed + 2 skipped / 0 failed**
    in 11.9m, exit code 0. `test-results/.last-run.json`:
    `{"status":"passed","failedTests":[]}` (read directly, not through a pipe).
    The 2 skips are the pre-existing opt-in `audit.spec.ts` pair, unchanged
    since Run 070. Port 3100 was again held by another workstream (the
    `D:\Healthcare App` Next server, PID 26384 — never touched), so the config
    was COPIED to `playwright.tmp3111.config.ts` (baseURL + `next start -p
    3111`), the suite run against it, and **the copy deleted** — verified by a
    clean `git status` before committing.
- MIGRATION RE-PROOF on a THROWAWAY embedded Postgres (fresh data dir
  `.pgdata/proof-adr063`, port 5799, deleted at the end — never the dev, test
  or e2e cluster). **16 checks, 0 failures.** Real `prisma migrate deploy`
  throughout, against the shipped migration file:
  1. Empty database → `prisma migrate deploy` → **15/15 migrations recorded
     finished**, `dueTimeSet` present.
  2. Deploy AGAIN → **"No pending migrations to apply."**, still 15;
     `prisma migrate status` → **"Database schema is up to date"**. Column
     shape read from `information_schema`: **boolean / NOT NULL / DEFAULT
     false**.
  3. Rewound to the PRE-ADR-063 world — `ALTER TABLE "FollowUp" DROP COLUMN
     "dueTimeSet"` + its `_prisma_migrations` row deleted (column verified
     absent; `prisma migrate status` then reported it pending).
  4. Planted **4** legacy follow-ups, read back through the Cairo wall clock to
     prove the instants: **2026-08-20 14:30 and 09:00 (summer, UTC+3)** and
     **2026-01-15 14:30 and 09:00 (winter, UTC+2)**.
  5. `prisma migrate deploy` → `Applying migration
     20260825093000_follow_up_due_time_set` over that data. **Both 14:30 rows
     → `dueTimeSet = true`; both 09:00 rows → `false`**, summer and winter
     alike (the rule is a Cairo wall clock, never a fixed offset). Recorded
     once: `finished_at` set, `applied_steps_count = 1`, `rolled_back_at` null.
  6. IDEMPOTENCE: a further `prisma migrate deploy` → **"No pending migrations
     to apply."**, exactly **one** `_prisma_migrations` row; then the
     migration BODY replayed by hand as `scripts/start.mjs` would on a boot
     retry — the `ADD COLUMN IF NOT EXISTS` did not throw and the backfill
     `UPDATE` **matched 0 rows**, classification byte-identical.
- Brand audit over the changed UI (roleForms, LeadEventPanel,
  ProspectEventPanel, portal groupForms, GroupHistory, internal/pages,
  partners/pages, b-systems crm page): **PASS** — zero hex / `font-family` /
  `rgb()` / `hsl()` in any added line, **no new CSS custom property** (so the
  "a token must exist in all three scopes" law is not triggered at all), the
  inputs wear the shared `field-input` / `field-label` classes that already
  resolve through the theming layer, no physical left/right utilities added
  (RTL, A-12), no `data-brand` touched, and **0 emoji across 521 added lines**.
  The only hardcoded colours in the repo remain the two pre-existing,
  out-of-scope ones (`app/api/files/[id]/route.ts`'s standalone HTML page and
  `app/manifest.ts`'s PWA colours) — untouched by these commits.
- Failures/bugs filed: none.

## Run 073 — 2026-08-25 — ADR-064: the Meeting Setting diary + the "didn't answer" tally (both commits)
- Suites/commands:
  - `npx tsc --noEmit` — clean, run before EACH of the two commits.
  - Commit 1 (ordering + chip): `npx vitest run src/lib/board-order.test.ts
    src/lib/brand-tokens.test.ts src/lib/services/lead-sort.test.ts
    src/lib/datetime.test.ts` → 4 files, 24 cases. Then Playwright over
    `e2e/meeting-order.spec.ts` (new), `e2e/follow-up-today.spec.ts`,
    `e2e/prospect-pipeline.spec.ts` → 16 cases.
  - Commit 2 (the tally): `npx vitest run
    src/lib/services/no-answer-count.integration.test.ts` → 12 cases; then the
    neighbouring suites `bsystems` + `undo` + `leads` + `backup` + `same-stage` +
    `prospect-stages-migration` → 6 files, 74 cases. `backup` re-run after the
    restore twin landed (`backfillNoAnswerCount`) with its 2 new cases → 19
    cases green with the tally suite. Then Playwright over
    `e2e/no-answer.spec.ts` (2 new cases), `e2e/byteforce-board.spec.ts`,
    `e2e/undo.spec.ts`, `e2e/meeting-order.spec.ts` → 11 cases.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port 3140
    (another workstream held 3100) with a verified-free embedded-Postgres port;
    the copy was deleted after each round and never committed. `test-results/
    .last-run.json` read directly after both rounds: `"status": "passed"`,
    `"failedTests": []`.
- Cases: 156 passed / 0 failed / 0 skipped (24 + 16 + 12 + 74 + 11 + a 19-case
  re-run of backup + the tally suite after the restore twin).
- Failures: none.
- SPEC coverage touched:
  - §2.3 / §6.1 the board columns — the Meeting Setting column's ORDER on all
    three boards (ByteForce, B-Systems, Partners & Agents), including the
    datetime-less card sorting last and never vanishing.
  - ADR-061's Today chip, generalised — count, `aria-pressed`, the filtered
    empty state, and the Cairo day, now on the meeting columns.
  - §6.2 meeting field group (the `arranged: false` record with no datetime is
    the "not arranged" card the ordering has to place).
  - ADR-039 the "didn't answer" marker — flag, never a stage; auto-clear on any
    stage move; idempotent clear — all re-proved with the tally added.
  - ADR-045 undo — `lead_no_answer` and `lead_event` inverses restoring the exact
    previous count, plus a pre-ADR-064 payload shape.
  - §10 transition tables untouched (no stage, next action or destination
    changed by either commit).
- Migration proof (throwaway database, ADR-064's
  `20260825204500_lead_no_answer_count`): fresh embedded cluster → `prisma
  migrate deploy` applied every migration → `noAnswerCount` dropped to recreate
  the CURRENT production shape → rows planted (2 leads with `noAnswer = true`,
  1 with `false`). BEFORE: `[{noAnswer:false,n:1},{noAnswer:true,n:2}]`, column
  absent. Migration SQL run verbatim → AFTER:
  `[{noAnswer:false,noAnswerCount:0,n:1},{noAnswer:true,noAnswerCount:1,n:2}]`.
  One row then hand-set to `noAnswerCount = 4` and the SAME SQL replayed (the
  boot retry): unchanged — `bk-clear-1` 0, `bk-flag-1` 1, `bk-flag-2` **4**. The
  invariant `noAnswer === noAnswerCount > 0` held on every row at every step.
- Brand audit over the changed UI (BsBoard, InternalBoard, PartnersBoard, the two
  board pages, partners/pages, the two lead details, CallSheet, the new
  NoAnswerBadge and board-order): **PASS** — zero hex / `rgb()` / `hsl()` /
  `font-family` in any added line, and **no new CSS custom property at all**, so
  the "a token must exist in all three scopes" law is not triggered: the chip
  rides the existing `.today-chip` and the badge the existing `.badge--noanswer`,
  neither of which changed. No physical left/right utilities added (RTL, A-12),
  no `data-brand` touched, zero emoji. Arabic/RTL proved live for both features
  (the chip reads اليوم on Meeting Setting with the order intact under `dir=rtl`;
  the badge reads لم يرد · 2 with `aria-label` عدد المحاولات: 2).
- Failures/bugs filed: none.
- Verdict: **PASS** for both commits. The full-suite ship gate is still owed
  before pushing (phase-gate job); these commits are local.

## Run 074 — 2026-08-25 — ADR-064 SHIP GATE: review adjudication + full suite + migration re-proof
- Suites/commands, all on the FINAL tree, in this order:
  - `npx tsc --noEmit` — clean.
  - `npx vitest run` (FULL, not a subset) — **34 files, 447 tests: 447 passed /
    0 failed / 0 skipped**, 108.43s. That is Run 073's 445 plus the two
    CONCURRENCY cases the review fix added;
    `no-answer-count.integration.test.ts` alone is **14 passed (14)**, up from 12.
  - `npx playwright test` (FULL suite, every spec) — **95 passed / 0 failed /
    2 skipped** of 97 collected, 11.8m. `test-results/.last-run.json` read
    directly afterwards: `{"status": "passed", "failedTests": []}`. The 2 skips
    are `e2e/audit.spec.ts`, opt-in behind `AUDIT=1`
    (`test.skip(!RUN, "audit is opt-in (AUDIT=1)")`) — a standing gate, not a
    regression.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port 3200:
    another workstream still held 3100 (PID 26384, LISTENING) and was left
    alone, per the rule. The copy `playwright.p3200.config.ts` was deleted
    afterwards and never committed; the embedded-Postgres port stays pid-derived.
  - The suite was run TWICE, end to end. The first full run (95 passed /
    2 skipped, `"status": "passed"`) predated the one assertion added for finding
    3, so rather than topping it up with a targeted spec the whole suite was
    re-run on the final tree — the verdict above is the second run's.
- Cases: 447 vitest + 95 Playwright = **542 passed, 0 failed, 2 skipped
  (opt-in)**, plus the 8-check migration re-proof below.
- Failures: none.
- Review adjudication — 7 findings raised; two PAIRS were the same defect
  described twice (1+5, and 3+7), so 5 distinct. All 5 verified against the code
  and schema, and all 5 FIXED; none needed refuting.
  1. **MEDIUM — `setNoAnswer` lost a concurrent attempt, and its undo entry lied.**
     The read sat OUTSIDE the transaction and the write was an absolute value, so
     two overlapping presses both read 2 and both wrote 3: two tries made, one
     recorded — exactly the number the founder asked the card to keep. Worse, the
     loser's undo payload carried the count it had already lost while its
     `fingerprint` still MATCHED the row it wrote, so the undo was accepted and
     rolled the tally further back than the press being undone. Fixed with an
     atomic `noAnswerCount: value ? { increment: 1 } : 0` (`SET "noAnswerCount" =
     "noAnswerCount" + 1`) and an undo prior taken from inside the transaction —
     the counting press from `fresh.noAnswerCount - 1`, the resetting press from
     an in-transaction read. TWO NEW integration cases exercise a REAL race
     against the embedded Postgres (`Promise.all`, not a sequential loop):
     "racing presses each count" (1 banked + 5 concurrent gives 6 attempts AND 6
     activity rows) and "racing presses each snapshot their OWN prior number"
     (4 concurrent, so the four entries' priors are the set {0,1,2,3}, asserted
     as a SET because landing order is not deterministic, plus the
     `noAnswer === count > 0` invariant on every payload).
  2. **LOW — ADR-064 justified the sort key with a row no write path produces.**
     `persistGroup` nulls the datetime whenever `arranged` is false, so the
     `arranged:false` + datetime "proposed slot" is real in the schema and
     handled by both the key datum and the sort key, but unreachable today.
     ADR-064 and IMPLEMENTATION note 5 corrected in place. Persisting the slot
     was considered and deliberately NOT done: it would print a time nobody
     agreed to and order the founder's diary by it — a pipeline change needing
     its own ADR and a founder answer.
  3. **LOW — `aria-label` on a bare span is prohibited by ARIA 1.2.** The badge's
     "Tried 3 times" sentence never reached a screen reader (`role=generic`
     forbids a name); only the hover half of the documented contract worked.
     `role="img"` added, and `e2e/no-answer.spec.ts` now asserts the COMPUTED
     accessible name (`getByRole("img", { name: "Tried 3 times" })`) — the
     existing `toHaveAttribute` assertions passed either way and could never have
     caught it.
  4. **LOW — a default drop into Meeting Setting vanished behind its own new
     Today chip.** The drop form defaults to "not arranged", an unarranged
     meeting stores no datetime, and the chip keeps only today's instants — so
     the freshly dropped card rendered NOWHERE, and near-certainly, because it is
     the default rather than a choice. `useTodayFilter` gained a `landedHere`
     counter (default 0, so every existing caller is unchanged) and releases the
     filter when a card lands; all three boards bump it for the destination stage
     on a successful commit, which also retires ADR-061's latent version of the
     same papercut on Following Up. SPEC 2.3 and the changelog updated.
  5. **LOW — the column-height floor's measured constant was stale.** The comment
     sized `--bcard-h-max` against "the meta row's two buttons"; a flagged card
     now carries three plus a widened badge. RE-MEASURED in Chromium on the
     shipped CSS at the 218px six-column width: the richest card is **195.4px**
     unflagged and **235.5px** flagged — the badge wraps `.bcard-chips` AND the
     third button wraps `.bcard-meta`, about +40px, far more than the ~16px one
     extra button would cost (the seed data's tallest card is 186.3px and would
     have hidden this entirely). `--bcard-h-max` 204px to **220px** (floor 429 to
     461px): the largest floor that still sits under 62vh on the founder's
     1440x760 monitor (471px), so his column does not move — the whole point of
     the documented band. The A6 zoom fixture now FLAGS its last lead, so the
     live oracle is a real worst-case card (measured **195.3px**; two of those
     plus the gap are 399.6px, inside the new 461px floor — A6 green).
- SPEC coverage touched: 2.3 the Today chip (the drop-release clause added);
  6.3 the "didn't answer" tally (its concurrency semantics); ADR-045 undo (the
  `lead_no_answer` inverse under concurrency); 10 transition tables untouched by
  every step-1 fix.
- MIGRATION RE-PROOF (throwaway database, `20260825204500_lead_no_answer_count`)
  — **8/8 checks passed**, and more faithful than Run 073's, because the legacy
  rows are planted BEFORE the migration runs instead of after a hand-dropped
  column:
  - fresh embedded cluster on port 5877, EMPTY. The ADR-064 migration folder
    PARKED, then `npx prisma migrate deploy` applied every earlier migration from
    scratch; `information_schema` confirms `noAnswerCount` does NOT exist yet.
  - two legacy rows inserted by raw SQL: `proof-flagged` (`noAnswer = true`) and
    `proof-clean` (`noAnswer = false`).
  - migration folder restored, `npx prisma migrate deploy` reported "The
    following migration(s) have been applied: 20260825204500_lead_no_answer_count".
    AFTER: `proof-flagged {noAnswer: true, noAnswerCount: 1}` and
    `proof-clean {noAnswer: false, noAnswerCount: 0}` — the FLAGGED lead
    backfilled to 1, the UNFLAGGED one left at 0.
  - `migrate deploy` run a SECOND time (idempotence): "16 migrations found in
    prisma/migrations / No pending migrations to apply.", both tallies unchanged.
  - the SQL BODY replayed against a lead hand-set to 5 (the boot retry in
    `scripts/start.mjs`): `ADD COLUMN IF NOT EXISTS` no-ops and the `= 0` guard
    matches nothing — `proof-flagged` stays **5**, `proof-clean` stays 0.
  - column shape verified from `information_schema`: `integer`, `NOT NULL`,
    `DEFAULT 0`.
- Brand audit over the changed UI (NoAnswerBadge, TodayChip, InternalBoard,
  BsBoard, PartnersBoard, design-system.css): **PASS**. Across 216 added lines:
  zero hex / `rgb()` / `hsl()` / `oklch()` / `font-family`, zero emoji, zero
  physical left/right utilities (RTL, A-12), `data-brand` untouched,
  `--gradient-hero` and `.bs-mesh` untouched. The single custom-property line is
  the VALUE of the pre-existing `--bcard-h-max`, a component-local property on
  `.col-cards` that exists in NO brand scope (grepped: it appears only in
  `design-system.css`), so the "a token must exist in all three scopes" law is
  not triggered — no new token was introduced. No i18n dict file was touched at
  all, so every existing English string is byte-identical and no new key needed
  Arabic. The only hardcoded colours in the repo remain the two pre-existing,
  out-of-scope ones (`app/api/files/[id]/route.ts`'s standalone HTML page and
  `app/manifest.ts`'s PWA colours) — untouched.
- Failures/bugs filed: none.
- Verdict: **PASS** — ship gate cleared for both commits.

## Run 075 — 2026-08-25 — ADR-065 SHIP GATE: the unread mark + web push, both commits, full suites, migration proof, secret sweep
- Suites/commands, all on the FINAL tree, in this order:
  - `npx tsc --noEmit` — clean. (Run once per commit and again after every
    review fix; clean every time.)
  - `npx vitest run` (FULL, not a subset) — **36 files, 478 tests: 478 passed /
    0 failed / 0 skipped**, 112.14s. That is Run 074's 447 plus **31**: 30 new
    push cases (`src/lib/services/push/push.test.ts` 11 pure cases — the feature
    flag and the payload; `src/lib/services/push.integration.test.ts` 19 cases —
    the registry, the wall, delivery, pruning, every type, the inert path) and
    1 new `brand-tokens.test.ts` case (the full semantic set in all THREE
    scopes). `backup.integration.test.ts` gained assertions inside an existing
    case rather than a new one, so its count is unchanged.
  - `npx playwright test` (FULL suite, every spec) — **98 passed / 0 failed /
    2 skipped** of 100 collected, 12.5m.
    `test-results/.last-run.json` read directly afterwards:
    `{"status": "passed", "failedTests": []}`. The 2 skips are
    `e2e/audit.spec.ts`, opt-in behind `AUDIT=1` — the same standing gate as
    Run 074, not a regression. Collected went 97 → 100: `notifications.spec.ts`
    (+1) and `push-notifications.spec.ts` (+2).
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port
    **3220**: another workstream still held 3100 (PID 26384, LISTENING) and was
    left alone, per the rule. The copy also pinned the embedded-Postgres port,
    because the committed config's pid-derived `5500 + pid % 400` landed on a
    live socket (5556) on the first attempt and initdb refused; two later ports
    were vacated the same way by this session’s own stopped runs, so the final
    run used app 3220 / Postgres 5740. The copy
    `playwright.local.config.ts` was deleted afterwards and never committed; the
    committed config is untouched.
  - The FULL suite COMPLETED twice. The first full run was green (98 passed /
    2 skipped) but predated two later fixes; a second was started, then stopped
    mid-flight the moment a third fix landed, because a run against a superseded
    tree proves nothing about the one being pushed. The verdict above is the
    third launch and the second completion — on the truly final tree, with
    `npx tsc --noEmit` and the full vitest re-run against that same tree first.
    Nothing was "topped up" with a targeted spec.
- Cases: 478 vitest + 98 Playwright = **576 passed,
  0 failed, 2 skipped (opt-in)**, plus the 5-stage migration proof and the
  10-check secret sweep below.
- Failures: none.

### The two new e2e specs, and what they would catch
- `e2e/notifications.spec.ts` — two real notifications made the way the app
  makes them (mark two leads ready to close), then: both rows carry
  `data-unread="true"` AND the accessible word "Unread"; the row is really
  PAINTED (a tinted background, a 3px inline-start bar in a different colour, a
  title at weight ≥ 700, measured through `getComputedStyle`); opening one
  deep-links to its lead and takes its mark away while its neighbour keeps its
  own; under Arabic the mark keeps its word (`غير مقروء`) and the bar's logical
  start resolves to `border-right: 3px` with `border-left: 0`; and the whole
  thing repeats in the OTHER brand through a ByteForce lead-chat mention.
  It would FAIL against the pre-change code at the first locator: `.bell-item`
  and `data-unread` did not exist.
- `e2e/push-notifications.spec.ts` — **the inert path first, because that is
  what ships**: `/sw.js` served 200 as JavaScript with `no-store`, its source
  containing `push` and `notificationclick` handlers and NO `fetch` handler; the
  ADR-060 manifest still 200 and still named B-Systems; all three `/api/push/*`
  routes 401 for an anonymous caller; the key route answering `{"key": null}`
  for a signed-in admin; NO enable control in the bell menu;
  `navigator.serviceWorker.getRegistrations()` **empty** after browsing both
  apps; and zero console errors along that path. Then the three honest states,
  with the key stubbed at the network edge and each browser state set explicitly
  through `addInitScript`: the pressable offer (English and Arabic), the
  blocked-by-the-browser sentence with no button, and the iPhone-not-installed
  sentence with no button.
- **Contrast is now asserted, not assumed.** Both specs compute the WCAG ratio
  from the LIVE painted colours (`getComputedStyle` on the row's background and
  the text's colour) and require ≥ 4.5:1 for the marked row's title AND body, in
  both brands. This is the permanent guard for review finding 1 below; the
  earlier `toHaveAttribute` assertions passed either way and could never have
  caught it.

### Migration proof — `20260825230000_push_subscription`, on a THROWAWAY database
Ran on a fresh embedded-Postgres cluster with its own port and its own data dir
(never `.pgdata/dev`, never the vitest or e2e clusters), then stopped and
deleted. Five stages, all passed:
1. `npx prisma migrate deploy` on an EMPTY database — all **17** migrations
   applied in order, "All migrations have been successfully applied."
2. The shape is real: 8 columns with the right types and defaults
   (`userAgent` `''::text`, `createdAt`/`lastSeenAt` `CURRENT_TIMESTAMP`);
   `PushSubscription_endpoint_key` UNIQUE, `PushSubscription_userId_idx`,
   `PushSubscription_pkey`; and `PushSubscription_userId_fkey` with
   `confdeltype = 'c'` (ON DELETE CASCADE).
   Behaviour: one user holding TWO devices is fine; a DUPLICATE endpoint is
   refused with SQLSTATE **23505**; deleting a user cascades their device away
   (3 rows in, ps-3 gone, ps-1/ps-2 intact).
3. `npx prisma migrate deploy` AGAIN — "No pending migrations to apply."
4. The migration FILE replayed by hand against the already-migrated database,
   TWICE more, with no error — the case `scripts/start.mjs` actually creates
   when it retries `migrate deploy` after a half-applied deploy. (Running
   `migrate deploy` twice proves almost nothing here: the second run reads
   `_prisma_migrations`, sees the row and skips the file.)
5. The data survived the replay unchanged, and
   `SELECT ... WHERE finished_at IS NULL OR rolled_back_at IS NOT NULL` returned
   **0** rows.

### Secret sweep — 10 checks, all clean
Run against the generated keypair itself (read from the scratchpad file, never
printed) plus the generic shapes a leak would take:
1. no generated key in any of the **473** tracked files;
2. no generated key in any commit of the series (`17a8489..HEAD`);
3. no generated key in the staged or the unstaged diff;
4. no real `.env*` file tracked (`.env.example` is a pre-existing template and
   is excluded by name — then asserted absent from every commit, so the
   exclusion cannot hide a change to it);
5. no `VAPID_*` name assigned a key-shaped value anywhere in the repo;
6. no `"use client"` file reading `VAPID_PRIVATE_KEY` or the keypair;
7. no `NEXT_PUBLIC_*VAPID*` name in any of the **435** CODE files — narrowed to
   code on purpose after it first fired on `docs/DECISIONS.md` and
   `docs/IMPLEMENTATION.md`, which NAME the rejected variable in prose;
   documenting a rejected name is the opposite of shipping it, and what matters
   is that nothing the BUNDLER reads contains one;
8. `VAPID_PRIVATE_KEY` read in exactly ONE non-test code file
   (`src/lib/services/push/config.ts`) — one named place, so the blast radius is
   one file;
9. every VAPID value in a test fixture is a self-evident fake
   (`test-public-key`, `test-private-key`, `pub`, `priv`), never key-shaped;
10. and the strongest form, taken from the BUILT artefact rather than the
    source — see below.
- Check 10, from the BUILT artefact rather than the source: `.next/static`
  contains **zero** occurrences of `VAPID_PRIVATE_KEY`, `VAPID_PUBLIC_KEY`,
  `web-push` or `vapidDetails`. Source can be reasoned about; a bundle cannot
  argue.

### Brand audit — PASS, with one real regression caught and fixed
Run over both commits' UI by the `brand-auditor` lens. Verdict: PASS on every
criterion SPEC §4.4 enumerates — no hardcoded hex/`rgb()`/font-family in any
added line (every colour a `var()` or a `color-mix()` over tokens, every type a
`font:` shorthand ending in `var(--font-body)`); the "NO NEW TOKEN" claim
verified **36/36** (12 distinct tokens × 3 scopes); B-Systems pink confined to
three cues (a 3px bar, a 7px dot, a 7px tick) with the row's surface an INDIGO
tint — strictly less pink than the pre-existing `.bell-count`; ByteForce palette
clean with no emoji; RTL clean (`text-align: start`, `border-inline-start`,
`margin-inline-end`, zero physical left/right). Findings 1-4 below came from it.

### Review adjudication — 6 findings, all verified, all FIXED, none refuted
1. **MEDIUM — the unread tint pushed the row's BODY text under WCAG AA.**
   `--color-muted` on the B-Systems tint measures **4.17:1**, under the 4.5:1
   bar for 12.5px text, and **3.30:1** once the hover deepens it (ByteForce a
   marginal 4.56:1 / 3.62:1). The regression landed on exactly the rows the
   feature exists to draw the eye to. Fixed with
   `.bell-item[data-unread="true"] .feed-text { color: var(--color-ink-soft) }`
   — a token present in all three scopes, at a (0,3,0) specificity that also
   settles the cascade against the `text-brand-muted` utility on the same
   element. Turned into a LIVE e2e contrast assertion in both brands rather than
   a one-off measurement.
2. **MEDIUM (self-review) — a rotated keypair would have produced a LYING UI.**
   A `PushSubscription` is welded to the `applicationServerKey` it was made
   with. After a rotation the old subscription still looks healthy to the
   browser, every send is refused with 403 (not the 404/410 that prunes), and
   the control would have read "Phone notifications are on" while the phone
   stayed silent for ever — the dishonest state ADR-065 §5 forbids. Fixed with
   `boundToKey()`: a mismatch reads as OFF at mount, and pressing enable
   unsubscribes and re-subscribes against the current key. The comparison's
   failure mode is deliberately benign — unreadable ⇒ "no" ⇒ exactly what a
   first-time enable does. README corrected too: it had claimed rotation was
   seamless, which was not true of the code as first written.
3. **LOW — `.bell-item:hover` was invisible in B-Systems.** It hovered to
   `--color-surface` (Paper `#FAFAFD`) against the menu's `#FFFFFF` card: a
   5/255 delta, visible in ByteForce and imperceptible in B-Systems. Fixed by
   deepening the card with the same `color-mix()` the unread hover uses.
4. **LOW — the read-row dimming cost legibility it no longer earns.**
   `opacity: .6` composited the muted body line to ≈2.4:1. The dimming used to
   BE the read/unread signal; four positive cues carry that now, so it only has
   to soften a row it no longer has to distinguish. Raised to `.75`.
5. **LOW — the bell-foot buttons forked the button primitives.** `.bell-foot-btn`
   and `--go` reproduced `.btn-ghost` and `.btn-primary` token for token, down to
   the identical hover `color-mix`, so any future change to the primitives would
   have missed the bell foot. Replaced with `btn-primary btn--sm` /
   `btn-ghost btn--sm`, duplicate rules deleted; the foot inherits the shared
   transition and `:active` feedback for free.
6. **LOW (self-review) — the `web-push` ESM interop was betting on one shape.**
   `(await import("web-push")).default` is correct under Node's ESM interop
   (verified: `default.sendNotification` is a function, the namespace's is
   `undefined`) but some bundlers hand back the namespace instead. This path
   cannot be exercised in CI — there is no push service and no phone — so it now
   accepts BOTH shapes rather than betting on one.
- **A gap in the GUARDS, not the code, was also closed.**
  `brand-tokens.test.ts` enforced the identical semantic set between the two
  BRAND files only; `neutral.css` was machine-checked for the stage tokens and
  the accounting pair and trusted for everything else — a latent third instance
  of the exact failure ADR-057 exists for. The three scopes are identical today
  (90 tokens each, verified) and a new case keeps them that way. Trap for the
  next person: `neutral.css` declares stage tokens several to a line, so the
  ADR-019 pair-check's `^\s*` anchor sees only the first of each — a probe
  written that way reported 33 phantom omissions before the anchor was dropped.

### What is NOT covered, stated plainly
No test in this repository proves that a real phone buzzes. That needs a real
push service, a real VAPID pair and a real device, and none of the three exists
in CI — the sender is faked everywhere, deliberately (ADR-065 decision H). What
IS proved is everything on either side of it: the row that triggers it, who may
receive it, what the payload may contain, where a tap lands, what happens when
a device is gone, and — most importantly — that with no keys configured none of
it runs at all. The founder's first press on his own iPhone is the end-to-end
test, and the ADR says so rather than implying otherwise.

## Run 076 — 2026-08-26 — ADR-066 SHIP GATE: per-admin module access — three commits, both full suites, migration proof, brand audit
- Suites/commands, all on the FINAL tree, in this order:
  - `npx tsc --noEmit` — clean. Run once per commit and again after the brand-audit
    fix; clean every time.
  - `npx vitest run` (FULL, not a subset) — **37 files, 496 tests: 496 passed /
    0 failed / 0 skipped**, 125.71s. That is Run 075's 478 plus **18**, all in one
    new file, `src/lib/services/module-access.integration.test.ts`. No existing
    file's count changed — this feature adds a guard, it does not alter any
    behaviour an existing test describes.
  - `npx playwright test` (FULL suite, every spec) — **105 passed / 0 failed /
    2 skipped** of 107 collected, 14.2m.
    `test-results/.last-run.json` read directly afterwards:
    `{"status": "passed", "failedTests": []}`.
    The 2 skips are `e2e/audit.spec.ts`, opt-in behind `AUDIT=1` — the same
    standing gate as Runs 074 and 075, not a regression. Collected went 100 → 107:
    the 7 cases of the new `e2e/module-access.spec.ts`.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port
    **3117**. Port 3100 was verified free at the time (`netstat` showed nothing
    LISTENING anywhere in the 3xxx range), but the house rule is to leave the
    shared port alone rather than race another workstream for it. The copy
    `playwright.port3117.config.ts` was deleted afterwards and never committed;
    the committed config is untouched.
  - The FULL Playwright suite COMPLETED TWICE and was green both times
    (105 passed / 2 skipped, 12.6m then 14.2m). The FIRST completion predated the
    one brand-audit fix below, and a run against a superseded tree proves nothing
    about the one being pushed — so `npx tsc --noEmit`, the full vitest and the
    full Playwright suite were all re-run from scratch on the final tree, and the
    verdict above is that second pair. Nothing was "topped up" with a targeted
    spec; `test-results/.last-run.json` above is the FINAL run's file.
- Cases: 496 vitest + 105 Playwright = **601 passed, 0 failed, 2 skipped
  (opt-in)**, plus the 7-stage migration proof below.
- Failures: none.

### The 18 new vitest cases, and what each would catch
`src/lib/services/module-access.integration.test.ts` — the real route modules,
the real guards, the real Postgres; only `auth()` is stubbed (the
`todo-done-routes` pattern), because the session is the one part of a request
that cannot come from the database.
- **The wall, per module (3 cases).** A blocked admin gets 403 from
  `GET /api/accounting/export` (and `GET /api/vault/search`) while an allowed one
  gets 200, and the 403 BODY names the module. Each case also asserts the OTHER
  module is untouched — proving the two switches are genuinely independent, which
  a single shared flag would pass every other assertion here.
- **A legacy account keeps both (1).** A row written with no opinion about the
  flags comes back `true`/`true` and reaches both modules — the migration's
  promise, expressed against the column default.
- **Anonymous is 401 before any flag is read (1).**
- **The wall is the DATABASE ROW (2).** One session is minted and never touched
  again: call → 200, flip the column underneath it → 403, flip it back → 200. No
  sign-out, no new token. This is the case that fails the moment anybody moves
  the flags into the JWT.
- **The flag can never GRANT (2).** Five non-admin roles are each created with
  BOTH flags explicitly `true` — which is what the column default puts on every
  non-admin row in the real table — and every one is refused on both modules. The
  assertion is on the 403 BODY, not the status: a non-admin must receive the ROLE
  message, never a module message, which pins the ORDER of the two checks.
  Reverse them and only this assertion goes red. A second pure case exercises
  `canUseModule` with no database at all, including an admin who also holds
  another role.
- **No self-lockout (4).** Revoking your own Accounting or Vault throws and writes
  nothing (verified by re-reading the row AND by the two modules still answering
  200 afterwards); another admin may revoke and restore the same person freely
  while his own access stays put; a self-save that sets both flags TRUE still
  succeeds — the rule refuses a `false`, not the presence of the field, and the
  edit modal posts both flags on every save of an admin; a new admin is born with
  both, and one can be withheld at creation.
- **Impersonation, both directions (2).** A full admin acting AS a blocked admin
  is refused on both modules while his own session still passes; a blocked admin
  acting AS a full admin is allowed on both while his own session is still
  refused. Needed no production code, which is exactly why it needed a test: a
  future refactor of the session shape could invert it without touching a line
  of this feature.
- **The forty-route audit, written as a test (3).** It READS
  `src/app/api/accounting` and `src/app/api/vault` with `readdirSync` and asserts,
  per `route.ts`, that it calls the module guard AND contains no `requireBsAdmin`
  — the absence matters as much as the presence, so a half-finished edit calling
  both still fails. A ≥ 40 floor and a `files.length > 0` guard mean a namespace
  that MOVES fails loudly instead of passing vacuously over zero files. A third
  case sweeps every `page.tsx`/`layout.tsx` in the two route groups the same way,
  skipping the route-group `<html>` shells that never held a guard. A route or
  page added tomorrow cannot silently miss the wall.

### The 7 new e2e cases (`e2e/module-access.spec.ts`)
Serial, through the real UI, on the shared seeded database.
1. The founder creates an admin through the real Add-user form with the Data
   Vault unticked, and a second with both. Asserts the Modules fieldset does not
   exist until "B-Systems admin" is ticked, that both boxes start ticked, and
   that only the blocked admin's row wears "No Data Vault".
2. The blocked admin's DESKTOP header pill shows ACCOUNTING and B-SYSTEMS and no
   VAULT; `/vault` redirects to `/no-access?module=vault` with the module named in
   the heading, "Nothing else changed" on the page and a working link back; a
   DEEP url (`/vault/tasks`) is refused the same way; and
   `GET /api/vault/search` is 403 with "Data Vault" in the body.
3. The same admin still reaches `/accounting` (page AND API 200) and still uses
   Users and the CRM — a module switch, not a demotion.
4. The ADR-060 PHONE MODULE BAR drops the segment too, and the shortened bar
   still cannot push the page sideways.
5. An allowed admin is completely unaffected: both segments, both modules, both
   APIs.
6. The founder's own row: both module boxes DISABLED, the reason visible, and his
   own access to both modules still answering 200.
7. Two live sessions at once — the founder revokes the Data Vault from an admin
   who is already signed in and standing inside it. His very next API call is 403
   and `/vault` now refuses him, WITHOUT a sign-out, while Users and the rest of
   the CRM still work.

### Migration proof — throwaway cluster, 7 stages
Own port (**5777**), own data dir (`.pgdata/migproof-<pid>`, deleted afterwards),
never `.pgdata/dev` and never the test or e2e clusters.
1. `prisma migrate deploy` with `20260826090000_user_module_access` MOVED ASIDE —
   i.e. production's schema as it stands this morning.
2. Insert, by raw SQL, one pre-existing `bsystems_admin` and one pre-existing
   `bsystems_sales`, both born before the columns existed.
3. Put the migration back and `prisma migrate deploy`.
4. Read both rows: `canAccessAccounting = true`, `canAccessVault = true` on BOTH.
   The admin keeps exactly the access he had; the script FAILS LOUD if he does
   not.
5. `prisma migrate deploy` again (no-op — it reads `_prisma_migrations` and
   skips), AND the migration SQL FILE replayed by hand against the already-migrated
   database. That second half is the part that matters: `scripts/start.mjs`
   retries `migrate deploy` at boot, so the real risk is a HALF-APPLIED file being
   replayed, which a repeat `migrate deploy` never exercises (IMPLEMENTATION.md
   §10). Both `ALTER TABLE … ADD COLUMN IF NOT EXISTS` statements replayed clean.
6. Re-read both rows — unchanged, both still true.
7. `prisma migrate status`: "Database schema is up to date!", 18 migrations found,
   no drift.

### Brand audit
Run against the diff by the `brand-auditor` subagent. **PASS** — zero hardcoded
colours or fonts anywhere in the change, zero unresolved classes, **zero new
tokens** (so ADR-057's three-scope law is not even engaged), no B-Systems rule
touched, and the new Arabic verified as genuine and RTL-safe. Two Low items:
- `/no-access` used the sign-in shell WITHOUT its brand billboard, so its 400px
  column sat pinned to the inline start of a very wide screen. **Fixed** (one
  utility class, commit 3) and both full suites re-run afterwards.
- The Arabic for "Vault" differs between the switcher segment (`الخزنة`) and the
  module's full name (`خزنة البيانات`). **Not changed, deliberately**: the English
  does exactly the same thing (the segment reads "VAULT", the module is called
  "Data Vault"), `switchVault` is a pre-existing ADR-054 string that
  `e2e/module-bar.spec.ts` asserts on byte-for-byte, and the house rule is that
  existing English strings stay identical.
- Verified separately: `git diff 53bce87..HEAD -- src/lib/i18n/` contains no
  deleted lines at all — every i18n change is a pure insertion, so no existing
  string moved a byte.
- Verdict: PASS — 601 cases green across both full suites on the final tree, the
  forty-route wall proved by a test that reads the directory rather than by a
  count taken once, the migration proved idempotent on a throwaway cluster with
  an existing admin keeping his access, and the brand audit clean.
## Run 077 — 2026-08-29 — ADR-067 SHIP GATE: one merged CRM — four commits, both full suites, the access matrix per role
- Suites/commands, all on the FINAL tree, in this order:
  - `npx tsc --noEmit` — clean. Run once per commit and again after every fix
    below; clean every time.
  - `npx vitest run` (FULL, not a subset) — **40 files, 596 tests: 596 passed /
    0 failed / 0 skipped**, 161.77s. Run 076's 496 plus **100**, in three new
    files: `src/lib/crm/company.test.ts` (44), `legacy-routes.test.ts` (5 cases
    covering 25 addresses) and `page-company-guards.test.ts` (51 — one pair per
    route file, plus three whole-directory sweeps).
  - `npx playwright test` (FULL suite, every spec) — **119 passed / 0 failed /
    2 skipped** of 121 collected, 14.2m. The 2 skips are `e2e/audit.spec.ts`,
    opt-in behind `AUDIT=1` — the same standing gate as Runs 074-076, not a
    regression. Collected went 107 → 121: the 6 cases of the new
    `e2e/byteforce-redirects.spec.ts` and the 8 of `e2e/company-switch.spec.ts`;
    no spec was deleted. `test-results/.last-run.json` read directly afterwards:
    `{"status": "passed", "failedTests": []}` — the summary line AND the file,
    never a tailed pipe.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port
    **3177**, verified free with `netstat` first. Port 3100 was also free at the
    time, but the house rule is to leave the shared port alone rather than race
    another workstream for it. The copy `playwright.e2e-3177.config.ts` was
    deleted afterwards; the committed config is untouched.
- **A BASELINE was taken before the first line of code**, and it mattered:
  `npx vitest run` on the pre-change tree came back **494 passed / 2 failed** —
  both in `src/lib/services/prospect-stages-migration.integration.test.ts`,
  comparing two activity-log arrays whose row ORDER is not pinned. Nothing to do
  with this work. Both have passed on every run since, which makes them an
  ordering flake rather than a break; filed in `docs/BUGS.md` so the next reader
  does not mistake a green run for a fix.
- Cases: 596 vitest + 119 Playwright = **715 passed, 0 failed, 2 skipped
  (opt-in)**.
- Failures: none on the final tree. Six were found and fixed along the way; the
  most important one is below, because it is the reason this ADR ships safe.

### The failure that earned its keep
`e2e/data-entry.spec.ts` went red, and it was right to. The first draft of
`requireCompanySection` took only the company, so widening the merged shell to
admit `byteforce_staff` ALSO admitted `bsystems_data_entry` — the add-only
account ADR-051 deliberately carved out of every pipeline screen — into Won
Leads, Statements, the board and the printable statement document. Nothing in
the UI would have shown it; the account simply had doors it never had.

The fix is structural, not a patch: the guard now takes the role list it accepts
as a REQUIRED parameter typed as a NON-EMPTY tuple, so `tsc` listed all sixteen
call sites and each got back the exact list its page carried before the merge.
Company is checked FIRST and the role SECOND, so a ByteForce teammate is turned
away by the company (to his own home) and a data-entry account by its role (to
its one page) — each landing exactly where it landed before. A new sweep case
fails any shared page that resolves a company without narrowing roles.

### The 100 new vitest cases, and what each would catch
- **`src/lib/crm/company.test.ts` (44).** The permission core, tested before any
  UI existed. Every role combination the seed can produce against every shape a
  `?company=` value can arrive in — absent, junk, the company you hold, the one
  you do not. The last case is the one that matters most: over ALL 64 role
  subsets, `resolveCompany` never returns a company outside
  `companiesFor(roles)`. That turns "nobody gains access they do not have today"
  from a promise into an assertion.
- **`legacy-routes.test.ts` (5 cases, 25 addresses).** One per redirect rule,
  including both id-bearing shapes (the ones baked into pushes already delivered
  to the founder's phone), the `unassigned` literal, `/byteforce/login` →
  `/login`, and six stale shapes that must land on Home rather than 404. It also
  asserts `/api/byteforce/**` is NOT redirected — that namespace is the wall.
- **`page-company-guards.test.ts` (51).** The anti-hole sweep. It reads the whole
  merged route directory and fails naming any `page.tsx` that does not call a
  company-aware guard, that reaches for the company-blind `requirePageRole` /
  `requireBsAdminPage`, that resolves a company without narrowing roles, or that
  calls the THROWING `bsRoleOf` before its company is pinned. A page added
  tomorrow cannot quietly become the hole — which is the only honest mitigation
  for the one structural cost of putting the company in the query string: a Next
  server layout can read neither searchParams nor the pathname, so the layout
  cannot be the wall.

### The 14 new Playwright cases
- **`e2e/byteforce-redirects.spec.ts` (6).** The promise to every old link: the
  five sections, the rep drill-down with its `unassigned` bucket and its
  `?view=archived` tab (proving the query is MERGED, not replaced), the lead and
  call-sheet deep links against a real seeded lead, a filtered board URL, six
  stale shapes that must not 404, and an anonymous visitor who reaches sign-in
  without a loop and lands on ByteForce afterwards.
- **`e2e/company-switch.spec.ts` (8).** Per role. The founder switches and the
  CHROME is asserted IDENTICAL before and after (brand attribute, wordmark,
  header background) — the founder's "I don't want the entire interface to
  change", pinned. The nav adapts, and every href it renders is walked for a 200
  and a heading. The company survives nav clicks, the back button, and BOTH
  filter forms — the GET-form drop was the highest-probability confusion bug in
  this change and it now has a test in each company. A ByteForce-locked teammate
  gets no switch on any destination or in the burger sheet, asserted NEGATIVELY.
  A B-Systems-only rep is refused the ByteForce routes with a 200, not a 500 —
  the `bsRoleOf`-throws trap, asserted by STATUS rather than by URL. Data entry
  still has exactly one destination in either company. Arabic mirrors, keeps its
  words, and does not overflow at 320 / 390 / 601 / 820px.

### Rewritten, never deleted
Sixteen specs navigated to `/byteforce` paths and fifteen asserted the old
landing; every one was rewritten to the merged address. Three changed MEANING
rather than URL and were rewritten by hand:
- `e2e/security-rbac.spec.ts` — its two cross-app blocks are now the merge's own
  matrix: an agent who types the ByteForce company lands back on his own board
  with no ByteForce card on it, and ByteForce staff LIVE in `/b-systems` but are
  refused all ten B-Systems-only sections, each asserted with a 200 status so a
  500 cannot pass as a refusal. Both API 403s are untouched — the API wall did
  not move, and the spec proves it.
- `e2e/module-bar.spec.ts` — the bar is three segments, not four; the RTL order
  assertion now indexes from the end rather than assuming four; the sheet holds
  seven segments (3 modules + EN/عربي + the 2 companies); and the 320px ellipsis
  test tells the truth about its own premise: with three cells instead of four,
  ACCOUNTING now FITS at the project's floor, so the test asserts the fit, pins
  the ellipsis STRUCTURE that would clip a longer label, and proves a real cut at
  240px. Leaving that one alone would have left it green while testing nothing.
- `e2e/qa-sweep.spec.ts` — the four-shell walk became a three-module walk plus a
  company switch, and the sheet's nav rows are now located by their own class,
  because the module strip legitimately carries a "CRM" segment down there too.
- `e2e/journey5` — its drag helper scrolls the card into its column's view first,
  the way a person does. The columns scroll INTERNALLY (`.col-cards` caps at
  62vh), so a card far down a busy column was laid out below its own column's
  visible box; the ASSERTION is unchanged.
- `e2e/app-icon.spec.ts` and `e2e/notifications.spec.ts` kept their assertions and
  gained honest comments: ByteForce work now carries the B-Systems tab icon
  (flagged for the founder in PROGRESS), and the unread bar is no longer measured
  "under the other brand's tokens" because there is one brand in the CRM now.

### Brand audit
No new token, in any scope. The company switch reuses `.switcher` /
`.switcher-seg` and four variables that already exist in all three files
(`--color-muted`, `--color-ink`, `--color-surface-card`, `--font-mono`) — checked
in `branding/b-systems/tokens.css`, `branding/byteforce/tokens.css` and
`src/themes/neutral.css`. Grepped the new components and the merged layout for
hex/rgb/hsl literals and font-family names: none. `branding/byteforce/tokens.css`
is untouched and still consumed by the accounting module's per-company scope, so
`src/lib/brand-tokens.test.ts` reads the same file it always did and passes
unchanged — retiring one SHELL is not retiring a brand.

### No migration
This change touches no Prisma model, no column and no enum, so there is no
migration to prove on a throwaway database. Said explicitly so the absence reads
as a decision rather than an omission.

## Run 078 — 2026-08-29 — ADR-067 part two: the company reaches the DATA — three commits, both full suites, the inventory walked in a browser
- Suites/commands, all on the FINAL tree, in this order:
  - `npx tsc --noEmit` — clean. Run per commit and after every fix; clean every time.
  - `npx vitest run` (FULL) — **42 files, 609 tests: 609 passed / 0 failed /
    0 skipped**, 132.11s, from `D:/CRM` (capital D). Run 077's 596 plus **13**,
    in two new files: `src/lib/services/company-scope.integration.test.ts` (6)
    and `todo-company-scope.integration.test.ts` (7).
  - `npx playwright test` (FULL suite, every spec) — **124 passed / 0 failed /
    2 skipped** of 126 collected, 14.1m. The 2 skips are `e2e/audit.spec.ts`
    behind `AUDIT=1` — the standing gate since Run 074, not a regression.
    Collected went 121 → 126: the 5 cases of the new
    `e2e/company-inventory.spec.ts`; no spec deleted.
    `test-results/.last-run.json` read directly afterwards:
    `{"status": "passed", "failedTests": []}` — the summary line AND the file.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port
    **3178**, verified free with `netstat` first, deleted afterwards and never
    committed; the checked-in config is untouched. Port 3100 was left alone.
- A BASELINE was taken before the first line of code: `npx vitest run` on the
  pre-change tree came back **40 files / 596 passed / 0 failed**, matching Run
  077's final figure. So every number above is attributable to this work.
  Notably the Run 077 baseline's two `prospect-stages-migration` flakes
  (BUG-014) did NOT reappear in either run here.
- Cases: 609 vitest + 124 Playwright = **733 passed, 0 failed, 2 skipped
  (opt-in)**.
- Failures: none.

### The tests were written to be able to fail, and were checked that they can
Every assertion added here was MUTATION-CHECKED against the bug it exists for —
the change reverted, the suite re-run, the failure confirmed, the change
restored. Three of them earned that:
- Removing the company from `closerWonLeads` turns the commission test red.
- Restoring the literal stage list in BOTH places in `todoFor` turns the
  negotiation test red. (Reverting only ONE of the two did not — the second gate
  still caught it, which is how the check found that a single-line mutation was
  not enough to prove the pair.)
- The first draft of the marks-scoping test asserted on the To-Do's OUTPUT and
  passed happily with the scoping removed — because the output was never wrong;
  the READ was. Rewritten to assert on the query itself, it fails as it should.
  A test that cannot fail is worse than no test, because it is counted.
- Verdict: PASS — 733 cases green across both full suites, the cross-company
  data isolation proved from the ABSENCE side with twins seeded in both
  companies, and the ByteForce inventory walked screen by screen in a real
  browser rather than checked off a diff.

## Run 079 — 2026-08-29 — ADR-068 SHIP GATE: the twelve-hour clock and the negotiation To-Do row — three commits, both full suites
- Suites/commands, all on the FINAL tree, in this order:
  - `npx tsc --noEmit` — clean. Run per commit and after every fix; clean every
    time. It is also the instrument this change was DRIVEN by: making `locale` a
    required parameter on `formatCairo` produced 48 errors, which is the list of
    every screen in the product that prints a date or a clock.
  - `npx vitest run` (FULL) — **43 files, 652 tests: 652 passed / 0 failed /
    0 skipped**, from `D:/CRM` (capital D). Run 078's 609 plus **43**:
    28 in `src/lib/datetime.test.ts` (the twelve-hour table in both languages,
    the marker/separator codepoints, the date-only guard, the wire round-trip),
    4 in the new `src/lib/datetime.sweep.test.ts`, 6 in
    `same-stage.integration.test.ts` and 4 in
    `todo-done-routes.integration.test.ts` for the negotiation row, and 1 more
    on the notification body in `bsystems.integration.test.ts`.
    `page-company-guards.test.ts` went 51 → 51 in count but one of its
    assertions started actually running (see below).
  - `npx playwright test` (FULL suite, every spec) — **126 passed / 0 failed /
    2 skipped** of 128 collected, 13.7m. The 2 skips are `e2e/audit.spec.ts`
    behind `AUDIT=1` — the standing gate since Run 074, not a regression.
    Collected went 126 → 128: one new case in `e2e/follow-up-time.spec.ts` (the
    AM/PM pair plus the "no 24-hour hour anywhere" negative, EN and AR) and one
    in `e2e/same-stage.spec.ts` (the negotiation response row, both languages,
    checkbox and Done). No spec deleted.
    `test-results/.last-run.json` read directly afterwards:
    `{"status": "passed", "failedTests": []}` — the summary line AND the file.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port
    **3178**, verified free with `netstat` first, deleted afterwards and never
    committed; the checked-in config is untouched. Port 3100 was left alone.
- A BASELINE was taken before the first line of code: `npx vitest run` on the
  pre-change tree came back **42 files / 609 passed / 0 failed**, matching Run
  078's final figure. Every number above is attributable to this work.
- Cases: 652 vitest + 126 Playwright = **778 passed, 0 failed, 2 skipped
  (opt-in)**.
- Failures: none on the final tree. Three were met and fixed on the way, all in
  the new tests rather than in the product: an ambiguous `getByRole("button",
  {name: "EN"})` that also matched an undo pill; an Arabic To-Do section
  addressed by the page TITLE instead of the section heading; and `.check()`
  timing out on a control that replaces its own row on refresh (the house
  pattern is `.click()`).

### SPEC coverage touched
§2 (the display-clock constraint, new), §4.1 / §4.4 (amended by ADR-067, written
down here), §5.8 (the To-Do — the negotiation response row and the shared page),
§6 (App A as a mode). Journeys 1–5 all re-run green, including the two ByteForce
journeys and journey 3's partner cycle, which is where a broken date formatter
would have shown first.

### Assertions UPDATED, never deleted
Seven pinned 24-hour expectations changed, and each is a correct update rather
than a removal:
- `e2e/follow-up-time.spec.ts` ×4 — `16:45` → `4:45 PM`, `23:45` → `11:45 PM`,
  and the Arabic one from `18:30` to the full Arabic rendering with the ص/م
  marker.
- `src/lib/services/bsystems.integration.test.ts` ×1 — the stored meeting
  notification body, now asserted through a computed `formatCairo(...)` rather
  than a literal, because `"Sep"` / `"Sept"` is ICU-dependent and this is the
  last place to accept a fragile expectation.
- `e2e/same-stage.spec.ts` ×1 — **the important one.** Its date-only proof was
  `toHaveCount(0)` on `/8 Sept? 2026, \d{2}:\d{2}/`. A twelve-hour hour is ONE
  digit, so that pattern would have stopped matching and the assertion would
  have gone on passing while proving nothing. Widened to `\d{1,2}:\d{2}`.
- `e2e/follow-up-time.spec.ts`'s `dateLabel()` helper — now per-locale.
Nothing in the WIRE was touched: every `cairoToUtc` / `utcToCairo` argument,
every `{date, time}` payload and every `<input type="time">` `.fill()` is still
`"HH:mm"`, including the two DST assertions where a posted `00:30` is stored as
`01:30`.

### The tests were written to be able to fail, and were checked that they can
- Reverting `kindOfFollowUp` to always return `"follow_up"` turns **six** tests
  red. Reverting ONLY the Done-derivation site turns exactly **one** red — the
  one that proves a Done row keeps its wording after the deal moves on — which
  is the evidence that the second emission site is genuinely covered and not
  shadowed by the first.
- The clock sweep test was mutation-checked by dropping a two-line
  `Intl.DateTimeFormat({hour})` file into `src/components/shared/` and confirming
  it is named in the failure.
- **A test from the previous commit could not fail at all.**
  `src/lib/crm/page-company-guards.test.ts` carried four literal BACKSPACE bytes
  (0x08) where it meant `\b`, so `/\brequireCompanyPage\b/` matched nothing and
  its "a shared page still narrows its roles" check skipped every file — green
  because it never ran. Fixed in its own commit and mutation-checked: renaming
  `narrowRoles` in `todo/page.tsx` now turns it red. Filed as BUG-015.
- Verdict: PASS — 778 cases green across both full suites; the twelve-hour clock
  proved at the unit level (exact strings, both languages, midnight and noon, the
  marker codepoints) AND on real screens in both languages; the storage layer
  proved unmoved by a round-trip test that includes the two hours a broken
  twelve-hour formatter would corrupt.

## Run 080 — 2026-08-29 — REVIEW GATE for the ADR-067/068 batch: five findings adjudicated, both full suites re-run, merge acceptance walked
- Scope: no new feature. This run adjudicates five reviewer findings against the
  fourteen-commit merge batch (`d31d358`…`7390a6a`), fixes the four that are
  real, and re-proves the whole tree. Every fix was folded into the commit that
  introduced the defect rather than appended as a follow-up.
- Suites/commands, all on the FINAL tree, in this order:
  - `npx tsc --noEmit` — clean, run after every edit and on the final tree.
  - `npx vitest run` (FULL) — **44 files, 682 tests: 682 passed /
    0 failed / 0 skipped**, from `D:/CRM` (capital D). Run 079's 43 files / 652 tests plus one file and **30** tests:
    27 in the new `src/lib/crm/nav.test.ts`, and 3 more in
    `src/lib/datetime.sweep.test.ts` (4 → 7) for the hardened clock sweep.
  - `npx playwright test` (FULL suite, every spec) — **126 passed / 0 failed /
    2 skipped** of 128 collected, 14.1m. The 2 skips are `e2e/audit.spec.ts`
    behind `AUDIT=1` — the standing gate since Run 074, not a regression.
    Collected stayed at 128: no spec added, none deleted; two existing
    assertions were re-premised (below).
    `test-results/.last-run.json` read directly afterwards:
    `{"status": "passed", "failedTests": []}` — the summary line AND the file.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port
    **3187**, verified free with `netstat` first, deleted afterwards and never
    committed; the checked-in config is untouched. Port 3100 was left alone
    (it was free, but another workstream may claim it mid-run).
- No schema change in the batch (`git diff c98d856..HEAD` touches no file under
  `prisma/`), so no migration proof was owed. The live `/api/health` confirms it
  independently: `schemaCurrent: true`, `pendingMigrations: []`.
- Cases: 682 vitest + 126 Playwright = **808 passed, 0 failed, 2 skipped
  (opt-in)**.

### The five findings, adjudicated against the code
Each was reproduced before it was believed, and each fix was mutation-checked.
1. **`datetime.sweep.test.ts` cannot see `toLocaleDateString` — REAL, fixed.**
   `buildsFormatter` tested for `toLocaleString(`, which is not a substring of
   `toLocaleDateString(`, so a file using the latter never set the flag and the
   `buildsFormatter && asksForHour` test could not fire on it. Confirmed by
   dropping a probe component calling
   `at.toLocaleDateString(locale, { hour: "numeric", minute: "2-digit" })` into
   `src/components/shared/` and watching the sweep stay green at 4 passed.
2. **The same sweep cannot see `timeStyle` or a bare `toLocaleString(locale)` —
   REAL, fixed with the same change.** Probes confirmed both:
   `new Intl.DateTimeFormat("en-GB", { timeZone, dateStyle: "medium", timeStyle:
   "short" })` (which renders `20 Aug 2026, 14:30` — byte-identical to the
   24-hour string the rule exists to keep out) and
   `at.toLocaleString("en-GB")` both passed the old sweep untouched.
   *The fix is not a longer blocklist.* An option-name rule can only catch the
   spellings its author thought of, and finding 3 in this same batch (BUG-015)
   was already a guard that could not fail. So the sweep is now a pattern rule
   PLUS an INVENTORY: the hour pattern is widened (`toLocaleDateString`,
   `timeStyle`) and exempts nobody, and beside it the complete set of files
   under `src/app` + `src/components` touching ANY date/time locale API must
   equal a three-entry allowlist, each with a written reason. A formatter
   written in an API nobody predicted now fails until it is routed through
   `datetime.ts` or listed deliberately.
   The allowlist also drags ADR-068 §3's "known inconsistency" into the suite:
   the B-Systems dashboard's bare-`ar-EG` weekday heading is now named in a test
   instead of only in a document. Its two `Number.prototype.toLocaleString`
   neighbours are pinned by a further assertion — they contain no `Date` at all
   — so an allowlist slot cannot quietly become a clock.
   Mutation-checked four ways: all three probes above now turn the sweep red,
   and adding a `new Date()` to `AnimatedValue.tsx` turns the number-allowlist
   assertion red. Sweep went 4 → 7 tests.
3. **`nav.ts` claims a unit test that does not exist — REAL, fixed by writing
   it.** `ls src/lib/crm/` showed no `nav.test.ts`, and nothing under `src/` or
   `e2e/` imported `crmNavFor` / `crmHomeFor` except the shell itself. The
   property was covered only by `e2e/company-switch.spec.ts`, which walks
   rendered hrefs in a browser. Correcting the comment was the cheaper option
   and the wrong one — in a repo whose method is "make the directory the
   assertion", the fast contract is the point. `src/lib/crm/nav.test.ts` (27
   cases) now reads each nav href's PAGE FILE, extracts the companies and roles
   the guard there actually admits, and asserts containment in one direction:
   every item `crmNavFor(company, role)` offers is a page that exists, whose
   guard admits that company, and whose guard admits that role. The converse is
   deliberately not asserted (a guard wider than the nav is normal — Users
   admits the four pipeline roles and bounces non-admins itself).
   Mutation-checked three ways, each turning it red: a B-Systems-only section
   added to the ByteForce nav; the ADR-051 data-entry account handed
   `/b-systems/crm`; and an href with no page behind it.
4. **BUG-015 names the wrong regexes — REAL, record corrected.**
   `git show 0b2fca8:src/lib/crm/page-company-guards.test.ts | cat -A | grep
   '\^H'` returns exactly two lines, and they are exactly the two lines commit
   `55ffe2a` changed: the filter `/\brequireCompanyPage\b/` and the assertion
   `/\bnarrowRoles\b/`, both inside "a page that only resolves the company still
   narrows its ROLES" — two regexes, two backspace bytes each, four in total.
   The entry had named `/\brequireBsAdminPage\b/` and `/\brequirePageRole\b/`,
   which live in the NEIGHBOURING check and were correct all along, and it never
   named `narrowRoles` — the half whose failure is the whole point of the bug.
   Corrected in `docs/BUGS.md` with the command that settles it.
5. **`CompanySwitch` rendered twice on a phone with the burger open — REAL,
   fixed.** `layout.tsx` passed it into `ShellNav`'s `extras` AND rendered it in
   `<main>`. `extras` renders only inside `.nav-sheet`, a fixed overlay shown at
   `≤820px`, and no CSS hid either copy — so an account holding both companies
   got two live, identically-named `role="group" aria-label="Switch company"`
   controls and two `.company-switch-current` labels on one screen.
   The house rule it was following ("every control stays reachable from the
   sheet") does not apply: it exists for controls whose HEADER twin is hidden
   below 820px (`.app-header .user > form`, `> .switcher`, `> .switcher-entity`
   each have that `display:none`), and the company switch has no header twin.
   It lives in the page body and is already on screen at 390px with the sheet
   SHUT — `module-bar.spec.ts` pins it there, below the module bar. So the sheet
   copy bought no reachability at all. Dropped from `extras`; the page copy,
   which is what ADR-067 and the `.company-switch` CSS comment describe, is
   untouched.
- **Nothing was refuted.** All five reproduced. Findings 1 and 2 are one defect
  in one file and were fixed by one change.

### Assertions RE-PREMISED, never deleted
Both follow from finding 5 and both were made STRICTER, not looser:
- `e2e/qa-sweep.spec.ts` — asserted the sheet DID carry a company switch
  (`await expect(sheetCompany.getByRole("link", {name: "ByteForce"}))
  .toBeVisible()`). It now asserts the sheet carries **none** and the screen
  carries **exactly one**, as a COUNT — because the old "is visible" assertion
  passed happily while two of them were on the page, which is how the defect
  survived the original run.
- `e2e/module-bar.spec.ts` — the sheet's `.switcher-seg` count went 7 → 5
  (3 modules + EN/عربي; the 2 company segments are gone from the sheet). This
  is the assertion that CAUGHT the fix's blast radius: the first full Playwright
  run after the layout edit came back **1 failed**, naming exactly this case and
  exactly this count. It was read from the summary line and from
  `test-results/.last-run.json` (`"status": "failed"`), not from an exit code —
  the run had exited 0 through a pipe.

### MERGE ACCEPTANCE PASS
Run explicitly, as three questions. The matrices below are computed by calling
the SHIPPED functions (`companiesFor`, `defaultCompanyFor`, `canSwitchCompany`,
`crmHomeFor`, `crmNavFor`, `mergedByteforcePath`), not restated by hand.

**1. For each role combination, which companies are reachable.**

| Roles held | Companies reachable | Default | Switch shown | Landing |
|---|---|---|---|---|
| `byteforce_staff` | byteforce | byteforce | no | `/b-systems` |
| `bsystems_admin` | bsystems | bsystems | no | `/b-systems` |
| `bsystems_sales` | bsystems | bsystems | no | `/b-systems/crm` |
| `bsystems_agent` | bsystems | bsystems | no | `/b-systems/crm` |
| `bsystems_partner` | bsystems | bsystems | no | `/b-systems/crm` |
| `bsystems_data_entry` | bsystems | bsystems | no | `/b-systems/entry` |
| `bsystems_admin` + `byteforce_staff` | bsystems, byteforce | bsystems | **YES** | `/b-systems` |
| `bsystems_sales` + `byteforce_staff` | bsystems, byteforce | bsystems | **YES** | `/b-systems/crm` |
| `bsystems_agent` + `byteforce_staff` | bsystems, byteforce | bsystems | **YES** | `/b-systems/crm` |
| `bsystems_partner` + `byteforce_staff` | bsystems, byteforce | bsystems | **YES** | `/b-systems/crm` |
| `bsystems_data_entry` + `byteforce_staff` | bsystems, byteforce | bsystems | **YES** | `/b-systems/entry` |
| none of the six | **NONE — refused** | — | no | — |

Nobody reaches a company a role does not already carry: `companiesFor` only
narrows, asserted over all 64 role subsets in `company.test.ts`, and the same
predicate is what the guards, the shell and the switch all read. The
single-company rows get NO switch rendered at all (not a disabled one) —
asserted negatively in `e2e/module-bar.spec.ts` and `e2e/company-switch.spec.ts`.
The `data_entry + byteforce_staff` row is the one worth reading twice: it holds
both companies, so it sees the switch, and it still has exactly ONE destination
in each — ADR-051's carve-out survives the merge, which is the assertion BUG-015
had silently disabled and which `nav.test.ts` now also pins at unit level.

**2. For each old `/byteforce` URL, where it lands.**
The proxy appends `?company=byteforce` to every merged path (preserving any
incoming query) except `/login`, whose search is cleared.

| Old address | Lands on |
|---|---|
| `/byteforce`, `/byteforce/` | `/b-systems?company=byteforce` |
| `/byteforce/crm` | `/b-systems/crm?company=byteforce` |
| `/byteforce/todo` | `/b-systems/todo?company=byteforce` |
| `/byteforce/leads` | `/b-systems/leads?company=byteforce` |
| `/byteforce/clients` | `/b-systems/clients?company=byteforce` |
| `/byteforce/leads/rep/<id>` | `/b-systems/leads/rep/<id>?company=byteforce` |
| `/byteforce/leads/lead/<id>` | `/b-systems/leads/lead/<id>?company=byteforce` |
| `/byteforce/leads/lead/<id>/call` | `/b-systems/leads/lead/<id>/call?company=byteforce` |
| `/byteforce/login` | `/login` (search cleared — sign-in is consolidated) |
| `/byteforce/leads/rep` (no rep) | `/b-systems?company=byteforce` (catch-all) |
| `/byteforce/anything-stale` | `/b-systems?company=byteforce` (catch-all) |
| `/byteforce/crm/deep/unknown` | `/b-systems?company=byteforce` (catch-all) |

Nothing under the prefix 404s — the catch-all is last and total. Redirects are
307 (temporary) deliberately, until the founder confirms the shell retirement.
The incoming query is merged, not replaced, so `/byteforce/crm?q=Cairo+Textiles`
arrives filtered and `/byteforce/leads/rep/x?view=archived` arrives on the
archive tab. This map is load-bearing permanently: web pushes ALREADY on the
founder's phone carry `/byteforce/leads/lead/<id>` baked into their payload.

**3. Every screen switches company correctly.** Confirmed in a browser against a
real app by `e2e/company-inventory.spec.ts` (5 cases) and
`e2e/company-switch.spec.ts` (8 cases), and at the data layer by
`company-scope.integration.test.ts` and `todo-company-scope.integration.test.ts`:

| Screen | Confirmation |
|---|---|
| CRM board | ByteForce cards present under `?company=byteforce`, B-Systems' absent (`Cairo Textiles` visible, `Delta Textiles` count 0), and the reverse. Negotiation exists on the B-Systems board alone — the two pipelines stay two. A card tally on one company's card is not on the other's. |
| To-Do | Follows the switch, and speaks each company's OWN stage vocabulary (`configForBrand`, 4 sites in `todo.ts` + 2 in `todo-done.ts`); the manual-marks query is scoped to the caller's own company rather than fetched for both and filtered after. |
| Leads list | Under ByteForce it is the REP DIRECTORY (`Laila Mostafa` link visible, zero `<table>`), not the B-Systems flat table — the screen most easily lost to a merge. Per-rep drill-down and its Archived tab both keep `?company=byteforce`. |
| Won Leads / Clients | Kept as two different screens over two different concepts. Clients is ByteForce-only (`Cairo Medical Group` visible, `Delta Medical Group` absent); Won Leads is B-Systems-only and, asked for under ByteForce, lands on ByteForce's home with a 200 — never an empty foreign screen, never a stack trace. Commission lists refuse the other company's won deal at the service layer. |
| Lead detail | Opened from the board, lands on `/b-systems/leads/lead/<id>?company=byteforce` with the right heading; the call sheet keeps the company and renders its `tel:` link. |
| Nav | Adapts per company: ByteForce renders exactly 5 links and none of the B-Systems-only sections; every rendered href returns 200, keeps `company=byteforce`, and has an `<h1>`. Now also proved at unit level against the guards themselves (`nav.test.ts`). |
| Chrome | Never changes with the company — same header, same mark, same `data-brand="bsystems"`. Recorded as a deliberate SPEC conflict in ADR-067 §2 and flagged for founder confirmation. |

Exclusive sections refuse rather than empty, in BOTH directions: the seven
B-Systems-only paths asked for under ByteForce all return 200 and land on
`/b-systems?company=byteforce`, and `/b-systems/clients` and
`/b-systems/leads/rep/unassigned` asked for under B-Systems do the same in
reverse.

### Brand audit — PASS
- Hardcoded-value grep over every file the batch touched: **empty**. The only
  hex in the changed tree is in `src/themes/design-system.css` (an EXEMPT scope)
  and is pre-existing: `#000` inside `mask-image` alpha stencils, one in a
  comment, and `#fff` inside `@media print`. `git diff c98d856..HEAD` adds no
  hex and no `font-family` line anywhere.
- Three-scope token law: the batch DEFINES no new custom property. The four it
  consumes (`--color-ink`, `--color-muted`, `--color-surface-card`,
  `--font-mono`) are each present in all three scopes — `branding/byteforce/`,
  `branding/b-systems/`, `src/themes/neutral.css` — checked one by one.
- Scope integrity: `(byteforce)` route group and `components/internal/AppNav.tsx`
  are retired from the tree; `data-brand="byteforce"` now survives only in the
  accounting module's layout, which still needs it, so `brand-tokens.test.ts`
  stays green on a fully populated ByteForce scope.
- New i18n keys all carry real Arabic (`switchModule`, `switchCrm`,
  `companyLabel`, `kindNegotiationResponse`); no existing English string moved.
- No pictographic emoji in any i18n dictionary (the single `✓` is inside a code
  comment, not a UI string). RTL: the batch adds no physical left/right CSS.

### SPEC coverage touched
No SPEC section changed in this run — the batch's amendments (§2, §4.1, §4.4,
§5.8, §6) were made in Run 079 and stand. §10's transition tables were not
touched by any fix here; the pipeline engine is unmodified. Journeys 1–5 all
re-run green, including both ByteForce journeys.

### The tests were written to be able to fail, and were checked that they can
This is the third consecutive run in which a guard that could not fail was the
finding, so every test written or changed here was mutation-checked before it
was trusted:
- The hardened clock sweep: three probe components (`toLocaleDateString` with an
  `hour`; `dateStyle`+`timeStyle`; a bare `toLocaleString(locale)`) each turn it
  red, and each was confirmed GREEN against the old sweep first. A fourth
  mutation — adding a `Date` to `AnimatedValue.tsx` — turns the number-allowlist
  assertion red. All probe files were deleted and `git status --porcelain`
  confirmed empty after each.
- `nav.test.ts`: three mutations, three reds (foreign-company section in the
  ByteForce nav; data-entry handed the board; href with no page).
- `module-bar.spec.ts`'s re-premised count is itself the mutation evidence for
  finding 5 — it went red on the first run after the layout change, which is how
  the fix's blast radius was measured rather than assumed.
- The BUG-015 backslash trap RECURRED during this run, in a throwaway helper: a
  `\n` written through a heredoc arrived in the file as a literal newline,
  breaking the file. It was caught immediately because IMPLEMENTATION's note
  said to check the bytes first. Every file written in this run was byte-scanned
  for control characters (`ord(c) < 32`) before being trusted; all clean.

### Verdict
**PASS.** 808 cases green across both full suites on the final tree, with the
Playwright verdict confirmed in `test-results/.last-run.json` and not inferred
from an exit code. Five findings adjudicated, five reproduced, four distinct
fixes; none refuted. The two access-shaped questions a merge must answer — who
can reach which company, and where every retired address lands — were walked
explicitly and are recorded above in full. No permission widened: the only
product change in this run REMOVES a duplicate control, and the only other
changes are tests and documentation.

## Run 081 — 2026-08-29 — THE ACCESS AUDIT the merge never got: the third reviewer died mid-run, so this is that review, run after the fact against live code
- Why this run exists, plainly. Three adversarial reviewers were commissioned for
  the ADR-067/068 batch. Two ran, and Run 080 adjudicated their five findings.
  The THIRD — the ACCESS lens, the one asking whether anybody gained reach they
  did not have — **died on a server error partway through and never reported**.
  The batch was already merged and pushed to production. So the single
  highest-risk property of the whole change (two apps became one shell, the
  company moved into a query parameter, and `/b-systems` started admitting
  `byteforce_staff` at the edge) shipped with no independent access review. This
  run is that review, executed against the live tree at `4239dfa`, together with
  the nine findings three replacement access lenses filed afterwards.
- Scope: `c98d856..4239dfa` (14 commits), read with `git log` / `git show`, plus
  every pre-merge file it deleted or moved, read with `git show c98d856:<path>`.
- Suites/commands, all on the FINAL tree, from `D:/CRM` (capital D):
  - `npx tsc --noEmit` — clean, run after every edit and on the final tree.
  - `npx vitest run` (FULL) — **45 files, 691 tests: 691 passed / 0 failed /
    0 skipped**. Run 080 recorded 44 files / 682 tests; this run adds one file
    (`src/lib/services/push/sw-deep-link.test.ts`, 3 cases) and 6 more cases in
    two existing files (`company.test.ts` 44 → 48, `todo-company-scope` 7 → 9).
  - `npx playwright test` (FULL suite, every spec) — ****126 passed / 0 failed / 2 skipped** of 128 collected, 14.9m. The 2 skips are `e2e/audit.spec.ts` behind `AUDIT=1` — the standing gate since Run 074, not a regression. Collected stayed at 128: no spec added, none deleted, none re-premised**.
    `test-results/.last-run.json` read directly afterwards: `{"status": "passed", "failedTests": []}` —
    the summary line AND the file, never an exit code.
  - Playwright ran from a TEMPORARY copy of `playwright.config.ts` on port
    **3137**, verified free with `netstat` first, deleted afterwards and never
    committed; the checked-in config is untouched and port 3100 was left alone
    in case another workstream claims it.
- **A correction to Run 080's numbers, which matters.** Run 080 recorded
  "44 files, 682 tests: 682 passed / 0 failed" for this commit. That is **not
  reproducible from a fresh checkout on this machine**: at `4239dfa`, on a clean
  tree, `npx vitest run src/lib/crm/page-company-guards.test.ts` gives
  `Tests 1 failed | 50 passed (51)`. The green run must have been made on an
  in-session LF worktree that had never round-tripped through a checkout — see
  BUG-017. The shipped guard suite was RED at HEAD, and nobody could see it
  because nobody re-ran it from a fresh tree.

### THE VERDICT: nobody gained access they did not have
Walked file by file, not assumed:
- **Every one of the 24 merged pages was diffed against its PRE-MERGE guard.**
  Every B-Systems page that took the four-role tuple
  (`bsystems_admin/sales/agent/partner`) now takes `BS_PIPELINE_ROLES`, which is
  those four; `entry` took five and now takes `BS_CRM_ROLES`, which is those
  five; the four `requireBsAdminPage` pages now take
  `requireBsAdminCompanyPage`, which is that guard plus a company check that runs
  FIRST. Not one role set widened.
- **The five ByteForce pages were guarded by the deleted `(byteforce)` app
  layout alone** — a single `requirePageRole("/login", "byteforce_staff")` for
  all of them. Each now carries
  `requireCompanySection("byteforce", …, ["byteforce_staff"])` in its own file:
  the same role, moved from the layout into the page, which the merge required
  because the shared shell can no longer speak for it.
- **The "no API route learned about company" claim was VERIFIED, not believed.**
  `git diff c98d856..4239dfa -- src/app/api/` touches exactly two files, both
  `todo/done`, and neither reads a company; the only change is ADR-068 adding
  `negotiation_response` to the B-Systems enum — the same `FollowUp` record, the
  same `requireLeadAccess` wall, the same unique key. A grep for `company` across
  `/api/byteforce/**` and `/api/b-systems/**` returns only `companyName`, a lead
  FIELD. The 45 route files still derive the brand from the ROUTE
  (`requireBrandStaff(brand)` / `internalCrmHandlers(brand)` / `requireBsAdmin`),
  and the proxy matcher never covered `/api` in the first place.
- **Every merged page passes the RESOLVED company into its services** —
  `listBsLeads`, `listOwnLeads`, `adminHome`, `adminWonLeads`, `closerWonLeads`,
  `todoFor` — never the raw `?company=` string. Making `brand` a required first
  positional is what made that checkable at all.
- **The edge widening is navigation hygiene, per ADR-066's own split.**
  `/b-systems` now admits `byteforce_staff` in `src/proxy.ts`, and every page
  behind it refuses per company and per role against the LIVE User row.
- **`bsystems_data_entry` is still carved out of everything** (ADR-051). It holds
  only `bsystems`, so `requireCompanySection("byteforce", …)` bounces it before
  any role check, and `narrowRoles(BS_PIPELINE_ROLES)` bounces it on all four
  shared pages. The regression the implementer caught mid-flight — an early
  `requireCompanySection` that took only the company and let this account into
  Won Leads, Statements, the board and the printable statement document — cannot
  return silently: the role list is a required non-empty tuple, and the sweep now
  actually checks it.
- **Every redirect path was walked for loops and for leaks.** A B-Systems-only
  account following `/byteforce/anything` is rewritten to
  `/b-systems?company=byteforce` by the proxy, refused by `resolveCompany`, and
  redirected once to `/b-systems?company=bsystems`, which renders. A repeated or
  junk `?company=` never redirects at all — it falls back to a company the
  account holds. There is no input that produces a company an account does not
  hold, which is the 64-subset property `company.test.ts` already asserts
  mechanically for every role combination.

### The nine findings, adjudicated against the code
Each was reproduced before it was believed, and every fix was mutation-checked.
Three of the nine are the same defect filed by three different lenses.

1. **The sweep's last assertion is dead on a CRLF checkout — REAL, fixed**
   (filed three times: the "fails-always" finding, the "permanently red" finding
   and the "known-failing, skip it" finding are one bug). Reproduced exactly:
   `Tests 1 failed | 50 passed (51)` at `4239dfa`, naming `agents/page.tsx`,
   which does pin its company. Cause confirmed byte-level — the working tree is
   CRLF (183 CRLFs in that file), the blob is LF, `core.autocrlf=true`, no
   `.gitattributes`. All ten `bsRoleOf` pages fail the literal and all ten pass
   after normalising. Fixed: BUG-017.
2. **The sweep can be satisfied by a COMMENT — REAL, fixed.** Reproduced with
   the reviewer's own probe (an unguarded `page.tsx` whose only mention of a
   guard is prose) and with a second probe of my own (a page that imports a guard
   and never awaits it). Both passed the shipped sweep; both fail the fixed one.
   The related `route.ts` gap is closed in the same change. Fixed: BUG-017.
3. **`setTodoDone` ignores `brand` on the uncheck path — REAL, fixed.** Confirmed
   in the code and then against real Postgres: a B-Systems mark deleted under
   `brand: "byteforce"`, and the mirror for a milestone. Not an escalation today
   — the routes' `requireLeadAccess` has already proved the caller may touch that
   lead, and the ByteForce route's enum has no money kinds — but the wall both
   routes' comments attribute to this service did not exist for half the
   endpoint. Fixed: BUG-016.
4. **(Duplicate of 1.)** Same file, same line, same cause, filed independently.
   Its extra evidence — that the `for` loop aborts on the first file so the other
   nine are never examined — is real and is fixed by collecting offenders.
5. **A repeated `?company=` splits the server from the chrome — REAL, fixed.**
   Confirmed: the guard was typed `string` while Next delivers `string | string[]`,
   `parseCompany` read an array as junk and fell back, and `params.get` gave the
   chrome the FIRST value. It fails CLOSED for access — the fallback is by
   construction a company the account holds — so it is company CONFUSION, not a
   hole, but it breaks the founder's "no confusion in it". Fixed: BUG-019.
6. **The push service worker compares PATHNAME only — REAL, fixed.** Confirmed
   in `public/sw.js` and in `payload.ts`: three notification targets now collide
   on the single pathname `/b-systems`, so a ByteForce mention tapped from a
   window sitting on the B-Systems home focuses that window and never navigates.
   The file was untouched by the batch, which is exactly why nothing caught it.
   Fixed: BUG-018.
7. **(Same defect as 5, filed from the client side.)** The `params.get` half.
   Fixed by the same change — both halves now go through one predicate.
8. **`withCompany` appends unconditionally — REAL, fixed.** It has no production
   call site (the only other `withCompany` in the tree is an unrelated boolean
   prop in `components/bsystems/dataEntry.tsx`), but it is exported, tested and
   documented as the way to carry the company, so it is the in-repo machine for
   manufacturing the shape finding 5 describes. Fixed: BUG-019.
9. **(Duplicate of 1.)** Adds the useful detail that the other four assertions in
   the file were separately mutation-checked and are sound — which matched my own
   probes, and is why the fix keeps all four and only changes how they read.

**Nothing was refuted.** All nine are real; six are distinct defects collapsing
into four fixes. None of them is an access hole, and none of them changes who can
reach what.

### The tests were written to be able to fail, and were checked that they can
Every test written or changed here was mutation-checked, broken and restored,
with `git status` confirmed clean after each probe:
- The guard sweep, six probes and six reds: a page with no guard; a page naming
  the guards only in a comment; a page importing a guard without awaiting it; an
  unguarded `route.ts`; `narrowRoles` removed from a real page (`todo/page.tsx`);
  the company pin repointed on a real page (`agents/page.tsx`). The last is the
  one that matters most — it proves the assertion that could never pass now
  passes on the correct code on this same CRLF tree, and fails when the code is
  wrong.
- BUG-016's two new integration cases: with the brand wall removed both go red
  against real Postgres, with it restored both go green.
- BUG-018's new file loads the REAL `public/sw.js` into a fake `self` and drives
  the real `notificationclick` handler — nothing is re-implemented. Restoring the
  pathname-only comparison turns the first case red while the other two stay
  green, which is what proves the fix did not simply make it always navigate.
- BUG-019's four new cases: reverting either half of the fix turns three of them
  red.
- Every file written in this run was byte-scanned for control characters
  (`ord(c) < 32` outside tab/CR/LF) before being trusted — the BUG-015 discipline.
  All clean.

### Brand and i18n law
- No component, token or stylesheet was touched. `git diff` adds no hex colour,
  no `font-family`, and defines no custom property, so the three-scope token law
  is untouched.
- No i18n dictionary was touched: no existing English string moved and no new key
  was added, so no Arabic was owed.

### SPEC coverage touched
None. No SPEC section changed, no `prisma/` file changed (so no migration proof
was owed), and the pipeline engine is unmodified — §10's transition tables are
byte-identical.

### Verdict
**PASS.** 691 vitest + 126 Playwright = **817** green across both full suites on the final tree, with
the Playwright verdict read from `test-results/.last-run.json` and not inferred
from an exit code. Nine findings adjudicated, nine reproduced, none refuted, four
distinct fixes. And the answer to the question the dead reviewer was hired to
ask: **no. Nobody gained access they did not have.** The merge's role sets are
byte-for-byte the pre-merge ones, the API namespaces are untouched and still the
brand wall, and every widening at the edge is narrowed again by a page guard
against the live User row. What the audit did find is a class of damage this
merge was always going to risk and nobody had looked for: the things that were
not edited but had their meaning changed underneath them — the sweep that checks
the guards, the service worker that opens the deep links, and the half of an
endpoint whose twin carried the wall.

## Run 082 — 2026-08-29 — ADR-069: the WhatsApp mark and its green — two commits, full vitest, targeted Playwright

### What was run
| Suite | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean, on BOTH commits |
| Unit + integration | `npx vitest run` (FULL) | **46 files / 706 tests — 706 passed, 0 failed** |
| E2E (new) | `npx playwright test --config <temp> e2e/whatsapp-sent.spec.ts` | **4 passed, 0 failed** |
| E2E (the six specs that touch the chip) | `call-sheet`, `partners-agents`, `byteforce-board`, `board-touch`, `data-entry`, `prospect-pipeline` | **19 passed, 0 failed** |

Both Playwright verdicts were read from `test-results/.last-run.json`
(`{"status":"passed","failedTests":[]}`) rather than inferred from an exit code
or a tailed log. Playwright ran from a TEMPORARY config copy on port **3143**
(verified free with `netstat` first, deleted afterwards); the checked-in
`playwright.config.ts` is untouched, and no other workstream's process was
signalled. The FULL Playwright suite is the phase gate's job and was not re-run
in this session.

### The migration proof (throwaway database, never `.pgdata/dev`)
A single-purpose embedded cluster on its own port and its own data dir
(`.pgdata/waproof-<pid>`, pruned afterwards):
1. `prisma migrate deploy` on a VIRGIN database → 19 migrations applied, the new
   `20260829120000_whatsapp_sent` among them.
2. `prisma migrate deploy` again → *"No pending migrations to apply."*
3. The new `migration.sql` replayed BY HAND, twice, straight at the database —
   both passes OK, and the catalogue afterwards shows the six columns once each,
   `Lead_whatsappSentById_fkey` and `PartnerProspect_whatsappSentById_fkey` once
   each, and one index per table. That is what the `IF NOT EXISTS` /
   `pg_constraint` guards are for: `scripts/start.mjs` retries `migrate deploy`
   at boot, so a half-applied deploy must be replayable.
4. `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma
   --exit-code` → **"No difference detected"**, exit 0. The shipped SQL and the
   schema cannot have drifted, so a future `migrate dev` will not manufacture a
   correction migration.

### What the 13 new integration cases actually pin (commit 1)
Real route modules, real guards, real service, real Postgres; only the session is
stubbed (the `todo-done-routes` pattern).
- **No existence oracle.** An anonymous press is 401 for a REAL lead id and a
  made-up one alike, with byte-identical error bodies, and writes nothing.
- **The wall, per role.** `bsystems_sales` marks an internal-bucket lead and is
  403 on an agent-owned one; an agent reaches only his own; the two brand
  namespaces refuse each other in BOTH directions (a B-Systems id through
  `/api/byteforce` is 404 — indistinguishable from "no such lead" — and a
  ByteForce id through `/api/b-systems` is 403); the prospect endpoint refuses
  `bsystems_sales` AND `bsystems_data_entry` and admits only admin.
- **The actor is the session's.** A body naming another user is ignored; the row
  records the presser.
- **First-press-wins.** A second press by a different admin leaves who and when
  untouched, and the response handed to the SECOND presser names the FIRST — so
  the chip cannot tell him he did the diligence. Two racing presses through the
  service produce a row whose id and label belong to the same person, with both
  presses in the ActivityLog.
- **Archived is still markable** (the message really was sent).
- **The mark is the record's.** A different account on a different role reads it
  through `getLeadDetail`, and a whole-table scan finds exactly one marked row —
  there is no per-viewer second record anywhere.
- **The sentence outlives the sender.** `deleteUser` releases the FK (SET NULL)
  and the denormalised label survives, so the chip keeps saying "sent by Leaver".
- **Backup.** A modern export → wipe → import round-trips the mark on BOTH record
  kinds; a payload with the three keys STRIPPED (the real shape of a pre-ADR-069
  export) restores as "never messaged" rather than inventing diligence.

### What the 4 new e2e cases prove (commit 2)
- A press turns the chip green **instantly, with no reload** — the optimistic
  path — and the PAINTED `background-color` / `color` are the token pair's own
  `rgb(230, 244, 236)` / `rgb(27, 122, 68)`. That measurement is the point: a
  token declared outside its `[data-brand]` block resolves to nothing and paints
  grey with a perfectly green CI, which is exactly how the accounting green
  shipped broken (ADR-054 addendum). Measured under BOTH companies.
- The server render then carries the words: the accessible name matches
  `/^WhatsApp sent by Elmur on \d{1,2} \w{3} \d{4}$/`, `title` matches too, and
  the `href`/`target` are unchanged — the chip still opens wa.me in a new tab
  (the popup's URL is asserted).
- **A DIFFERENT USER sees it green.** Omar (internal sales, who created the lead)
  opens the same board in his own browser context and gets the same green and the
  same "sent by Elmur"; no plain chip is left beside it. Omar pressing it again
  does not move the credit.
- One record, one answer: the same green on the board card, the lead detail and
  the call sheet; and on the partner/agent board card, its detail header AND the
  inline chip beside its number.
- Arabic: `أرسل Elmur رسالة WhatsApp في …`, RTL, brand name left in latin exactly
  as `dict/call` has always kept it.
- wa.me is stubbed at the browser context, so no test run ever reaches the real
  service.

### Mutation checks (a test that cannot fail is not a test — BUG-015's discipline)
- Deleting `--color-contact-made-tint` from `src/themes/neutral.css` turns the new
  three-scope test RED (and the ADR-065 full-semantic-set test with it). Restored
  → green.
- Adding a second consumer (`.probe-illegal-green { color: var(--color-contact-made) }`)
  to `design-system.css` turns the "spent by `.wa-sent` and nothing else" test
  RED. Restored → green.
- The e2e's paint assertions are themselves the mutation check for the token
  scoping: they compare against literal rgb values, so a token that fails to
  resolve produces `rgba(0, 0, 0, 0)` and fails.

### Brand and i18n law
- Two new custom properties, `--color-contact-made` and `--color-contact-made-tint`,
  declared in ALL THREE scopes (`branding/byteforce`, `branding/b-systems`,
  `src/themes/neutral.css`), identical in both brands, and spent by exactly one
  class. No component gained a hex value or a `font-family`; `.wa-sent` resolves
  everything through `var()`.
- Contrast #1B7A44 on #E6F4EC = **4.73:1**, AA for the chip's 10px text, and the
  state is never colour alone (a ✓ plus the accessible name and title).
- i18n: three NEW keys in `dict/call.ts`, each with real Arabic. **No existing
  English string was edited, moved or removed** — an unmarked chip's accessible
  name is byte-identical to what it was before, which is why the existing
  `call-sheet` and `partners-agents` specs pass unchanged.

### SPEC coverage touched
None. No SPEC section changed and the pipeline engine is unmodified — §10's
transition tables are byte-identical. The one schema change is ADR-069's six
columns, proved above.

### Verdict
**PASS.** 706 vitest + 23 Playwright green on the final tree, both verdicts read
rather than inferred, the migration proved on a throwaway cluster and idempotent
under a hand replay, and the two brand-law tests proved capable of failing before
they were trusted.

## Run 083 — 2026-08-29 — REVIEW GATE for ADR-069: six findings adjudicated, the FULL suites re-run, the migration re-proved

### Why this run exists
The two ADR-069 commits came back from review with six findings — one medium,
five low. Every one was checked against the code and the schema rather than taken
on trust: five are real and are fixed, and the sixth is the duplicate half of
another. Run 082 was the build's own gate and ran a TARGETED Playwright
selection; this one runs the FULL Playwright suite, on the tree that ships.

### What was run
| Suite | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean |
| Unit + integration | `npx vitest run` (FULL) | **46 files / 708 tests — 708 passed, 0 failed** |
| E2E | `npx playwright test` (FULL, temp config, port 3141) | **131 passed, 0 failed, 2 skipped (14.1m)** |
| Migration | virgin cluster → `migrate deploy` ×2 → the file replayed ×2 → `migrate diff` | **PASS** |
| Brand audit | the checklist over every changed UI file | **PASS** |

The Playwright verdict was read from `test-results/.last-run.json`
(`{"status":"passed","failedTests":[]}`), not inferred from an exit code or a tailed log. Port 3100 was
verified free with `netstat` and still left alone: the run went through a
TEMPORARY copy of `playwright.config.ts` on port **3141** (also verified free),
deleted afterwards — no other workstream's process was signalled.

### The six findings, adjudicated
**1. `whatsapp.ts` — the mark stamped `updatedAt` (medium). REAL, fixed.**
Prisma applies `@updatedAt` CLIENT-side, so the conditional `updateMany` bumped
`updatedAt` on a record whose pipeline state the press never touched. Reproduced
before fixing, on real Postgres, by two new integration cases: the stamp moved on
the lead (11:36:30.541Z → .569Z) and on the prospect (.625Z → .637Z). Two things
ride on that column and both broke:
- **undo's integrity FINGERPRINT.** Flag a lead "didn't answer", press WhatsApp,
  and the pending Undo 409s (`CHANGED_SINCE`) — for ever, because `performUndo`
  consumes the entry inside the transaction that then throws, so the rollback
  leaves it unconsumed and the pill keeps offering the same dead action until the
  ten-minute window expires.
- **the boards' `orderBy: { updatedAt: "desc" }`** — the first press silently
  re-sorted the card to the top of its column, for a message we sent.

Fixed with a raw conditional `UPDATE` in both service functions: the same
`WHERE … IS NULL` first-press-wins semantics, without the client-side stamp. That
is exactly why `normaliseProspectStages` in `backup.ts` is raw, and its comment
names this hazard in the repo's own words. Deliberately WITHOUT `invalidateUndo`
(the house answer for a non-undoable mutation): with `updatedAt` untouched the
pending inverse still applies, the pill names the action it will revert, and no
`undoLead` branch writes the WhatsApp columns — so undoing leaves the mark
standing. Retiring the entry would have cost the founder a working Undo as the
price of opening WhatsApp. The two new cases were RED before the fix, green
after; a third assertion pins that the raw write still stores UTC (the column is
`TIMESTAMP(3)` WITHOUT time zone, so a driver binding local time would have
drifted it by the Cairo offset and no other assertion would have noticed).

**2. `WhatsappChip.tsx` — `fireMark`'s comment overclaimed (low). REAL, fixed
(comment only).** `sendBeacon` returns true when the request is QUEUED, and the
`fetch` fallback is deliberately not awaited, so an offline press and a 500 both
paint green; only a synchronous throw returns false. That IS ADR-069 §4's
decision — "an offline press opens WhatsApp and records nothing", plus a sticky
optimistic paint — but the comment claimed a protection the code never gave. The
comment now says what the boolean means. No behaviour changed, because the
behaviour was the decided one.

**3 & 5. `CallSheet.tsx` — a marked chip lost its verb and its number (low; one
defect reported twice). REAL, fixed.** `aria-label={sentLabel ?? restLabel}` reads
correctly on eight surfaces, where `restLabel` is the bare word "WhatsApp" and the
sentence already opens with it. On the call sheet `restLabel` is "Message on
WhatsApp — 01001234567", the only place the action and the number are spoken, so
marking demoted the button to a state sentence. That surface now COMPOSES
(`restLabel — sentLabel`) instead of swapping, and the sentence is printed in
VISIBLE words under the button as well, because `title` is a hover tooltip and the
call sheet is the one screen built for a phone. Two e2e assertions cover both. No
i18n key was added or edited — the composition is a template literal over two
existing strings — so every existing English string is byte-identical, and
`call-sheet.spec.ts:51`, which asserts the UNMARKED name exactly, still passes.

**4. `WhatsappChip.tsx` — the optimistic green was per-element (low). REAL,
fixed.** The prospect detail prints the chip more than once for one record (the
header, and one beside every number), so pressing one left its siblings plain
until the next server render — §6's confusion reappearing inside §6's component.
The pressed set moved into a module-level store keyed by `markUrl`, subscribed to
with `useSyncExternalStore` (`getServerSnapshot` = `false`, or the server render
throws). A new e2e case presses the header chip and asserts the inline chip is
green with no reload in between.

**6. `design-system.css` — the `.call-cta--wa` comment contradicted the file
(low). REAL, fixed.** It said "Neutral on purpose: no WhatsApp-green in the
palette" 45 lines above the `.wa-sent` rule that paints exactly that button green.
In a repo where these comments are the normative record of a brand ruling, that is
a trap for the next reader; it now names the ADR-069 exception.

**Refuted: none.** Findings 3 and 5 are the same defect twice and are answered by
the same fix. No finding survived checking and turned out to be wrong.

### The migration RE-PROOF (throwaway database, never `.pgdata/dev`)
A single-purpose embedded cluster on port 5487 with its own data dir
(`.pgdata/migproof-<pid>`, deleted afterwards):
1. VIRGIN cluster → `prisma migrate deploy` → *"All migrations have been
   successfully applied"*; 19 migrations, `20260829120000_whatsapp_sent` last.
2. `prisma migrate deploy` again → *"No pending migrations to apply."*
3. The catalogue after two deploys: the **six** columns (every one
   `is_nullable = YES`; `timestamp without time zone`, `text`, `text` per table),
   **two** indexes (`Lead_whatsappSentById_idx`,
   `PartnerProspect_whatsappSentById_idx`) and **two** foreign keys, both with
   `confdeltype = 'n'` (ON DELETE SET NULL) — one of each per table, no duplicates.
4. The `migration.sql` replayed BY HAND twice more, straight at the database:
   still 6 columns / 2 indexes / 2 FKs. That is what the `IF NOT EXISTS` and
   `pg_constraint` guards are for — `scripts/start.mjs` retries `migrate deploy` at
   boot, so a half-applied deploy has to be replayable.
5. `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma
   --exit-code` → **"No difference detected"**, exit 0. (Prisma 7 removed
   `--from-url`; the config datasource reads the throwaway `DATABASE_URL`.)

No schema change was needed for any of this round's fixes: the raw `UPDATE`
writes the same three columns the migration already ships.

### Brand audit over the changed UI — PASS
| File | Line | Finding | Rule ref | Severity |
| --- | --- | --- | --- | --- |
| — | — | none | — | — |
- **Hardcoded values:** no hex and no `font-family` in any component of the
  ADR-069 change set (all 20 files, excluding the two brand token files and
  `src/themes/`, with the ADR-015 exemption for `brand-tokens.test.ts`).
- **The green exception, explicitly.** Unchanged by this round, and re-verified
  rather than assumed: `--color-contact-made` / `--color-contact-made-tint` are
  declared INSIDE the `[data-brand="byteforce"]`, `[data-brand="bsystems"]` and
  `[data-brand="neutral"]` blocks of all three scope files, identical values
  (#1B7A44 / #E6F4EC), spent by exactly one class — `.wa-sent`. Two guard tests
  pin both facts (the three-scope test and "spent by `.wa-sent` and nothing
  else"), and the e2e measures the PAINTED colour under both companies, which is
  the only check that catches a token declared outside its `[data-brand]` block.
  The review's fixes added no colour at all; the only green-related change is the
  `.call-cta--wa` comment that used to deny the exception (finding 6).
- **The one new visible element** — the call sheet's who/when line — reuses the
  existing `.call-line` and `.u-muted` classes, both fully token-driven.
- **RTL:** no physical `left`/`right` entered the CSS; `.wa-sent-tick` keeps
  `margin-inline-end`. The composed accessible name uses the same "—" separator
  `whatsappAria` has always used, so Arabic reads as it did.
- **Palettes:** B-Systems and ByteForce rules untouched — no pink surface, no
  gradient outside a hero, no emoji added to an App A string (the chip's ✓ is a
  dingbat in text presentation and predates this round).

### What changed in the tests
- **+2 integration cases** (`whatsapp-mark.integration.test.ts`, now 15): the mark
  leaves `updatedAt` alone on the lead and a pending Undo still APPLIES afterwards
  (a real `performUndo`, with the mark surviving it), and the same for the
  partner/agent card. Both were RED before the service fix — the mutation check
  came free.
- **+1 e2e case** (`whatsapp-sent.spec.ts`, now 5): one press greens every chip
  for the same record, before any reload.
- **+2 assertions** on the existing e2e's call-sheet leg: the composed accessible
  name, and the visible who/when line.
- **1 racy helper fixed** (`follow-up-time.spec.ts`, its own commit): `logFollowUp`
  clicked "Save record" and returned, so the caller's next `page.goto` could abort
  a save still in flight. It surfaced in this session's first full Playwright pass
  — the To-Do row showed the PREVIOUS follow-up ("29 Aug 2026", no clock) — and it
  is a race in the helper, not a fault in the app: nobody navigates in the
  milliseconds between the click and the response. The helper now waits for the
  POST and for the panel to close, which only happens on a 2xx. Nothing in the
  product changed.

### SPEC coverage touched
None. No SPEC section changed; the pipeline engine is untouched and §10's
transition tables are byte-identical. ADR-069 gains three amendments (§2 the raw
write and why no `invalidateUndo`; §4 the shared optimistic state and the honest
meaning of the dispatch boolean; §5 the composed name on the call sheet), and
IMPLEMENTATION gains traps 14–16.

### Verdict
**PASS.** Every finding is fixed — none needed refuting — and the tree that
ships is green on the FULL suites: `tsc` clean, **708 vitest tests**, **131
Playwright tests** with the verdict read from `test-results/.last-run.json`, the
migration re-proved from scratch on a throwaway cluster and idempotent under both
a second `migrate deploy` and a hand replay, and the brand audit clean with the
ADR-069 green still fenced to one class in all three scopes.

## Run 084 — 2026-08-29 — ADR-070: the Vault's Links section — two commits, targeted vitest + Playwright, migration proved

**Scope.** The founder's Links request, shipped in two commits (the model + the
server; the section + the docs). Per-commit gate: `npx tsc --noEmit` clean and
the AFFECTED specs green. The FULL suites remain the phase gate's job.

### Commit 1 — the model and the server
- `npx tsc --noEmit` — **clean**.
- `npx vitest run src/lib/services/vault src/lib/services/backup.integration.test.ts
  src/lib/services/module-access.integration.test.ts src/lib/services/undo.integration.test.ts`
  → **8 files / 110 tests, 110 passed / 0 failed**.
- The new file is `src/lib/services/vault/links.integration.test.ts`, **22 cases**,
  real Postgres and the real route modules (only `auth()` mocked, the
  `module-access.integration.test.ts` pattern):
  - **the URL rule, server-side.** `http`/`https` accepted; `javascript:`,
    `JavaScript:` (case), `data:text/html,<script>`, `//evil.example` and `ftp:`
    all refused — and the ROUTE refuses a posted `javascript:alert(1)` with 400
    and **nothing written**, which is the assertion that matters, because the
    browser's `type="url"` is not a wall.
  - **the closed Type list** — all eight accepted, `podcast` and `""` refused.
  - **the free-text Category** — a category outside the eight stored verbatim; a
    re-typed `"  content   calendar "` folded onto the `Content Calendar` already
    on file; `pORTFOLIO` adopting our suggestion's spelling; an ARCHIVED link
    still owning its spelling while leaving the offered list; an ARABIC category
    stored and listed verbatim; empty/whitespace refused.
  - **the duplicate-URL handshake** — 409 naming the clash, filed on
    acknowledgement, an archived duplicate not blocking, and an edit not
    clashing with itself.
  - **archive-not-delete** — leaves the list, the row survives, read-only while
    archived, restores intact, **undoable** (a real `performUndo`), and the
    round trip through the archive ROUTE.
  - **company scoping and the filters** — company, category, type, the two
    combining, search over name/category/notes/URL, junk params falling back
    rather than 400ing, newest-first ordering, and Links joining the vault-wide
    search and the overview counts.
  - **the ADR-066 wall** — a blocked admin gets **403 naming the Data Vault** on
    all three routes with nothing written; an allowed admin gets 201/200 on the
    same three; a non-admin 403 and an anonymous caller 401.
- **One RED that mattered on the way** (kept as IMPLEMENTATION trap 4): the first
  cut posted `vaultLinkSchema.parse(...)` OUTPUT at the route and got 400 —
  `optionalText` turns an absent `notes` into `null`, which the same
  `.optional()` then rejects.

### Commit 2 — the section and the docs
- `npx tsc --noEmit` — **clean**.
- `npx vitest run src/lib/services/vault src/lib/services/module-access.integration.test.ts
  src/lib/services/backup.integration.test.ts src/lib/services/undo.integration.test.ts
  src/lib/crm/page-company-guards.test.ts`
  → **9 files / 161 tests, 161 passed / 0 failed**. The ADR-066 directory sweeps
  cover the new page and the three new routes automatically.
- Playwright, on a COPY of the config on port **3157** (verified free; port 3100
  may belong to another workstream and was never touched — the copy was deleted
  afterwards):
  - `e2e/vault-links.spec.ts` — **9 new tests, all passed**: the section exists
    and offers the eight suggestions in a real `<datalist>`; a link with a
    SUGGESTED category reads back as his row (name, company chip, category, type
    chip, Open link, and the HOST under the name); a category he TYPES is kept in
    his words and joins both the datalist (9 now) and the filter; the filters cut
    two rows to one by company, by type, by category and by search, with the
    filtered-empty state and Clear; **opening** it — `target="_blank"`,
    `rel="noopener noreferrer"`, a real new tab, the Vault still behind it;
    editing it, with a re-typed `portfolio` folding rather than splitting;
    **archiving** it (leaves the list) and finding it in the **Archive** under a
    Links heading, restored intact; Arabic + RTL with OUR vocabulary translated
    and HIS category verbatim; and a **blocked admin** made through the real
    Add-user form reaching neither `/vault/links` (redirected to
    `/no-access?module=vault`) nor any of the three endpoints (403 naming the
    Data Vault).
  - `e2e/vault.spec.ts` (6) + `e2e/module-access.spec.ts` (7) +
    `e2e/nav-slider.spec.ts` (2) → **15 passed**; the vault 403 matrix now
    carries the three Links routes and the nav strip still slides with the extra
    section.
  - `e2e/qa-sweep.spec.ts -g "vault screens"` → **1 passed** — eight vault
    screens now, clean at all five widths with no console error.
  - Every verdict read from the summary line **and** from
    `test-results/.last-run.json` (`{"status":"passed","failedTests":[]}`).
- **Two REDs on the way, both in the spec and both kept as traps** (5 and 6): a
  field hint containing the word "type" made `getByLabel("Type")` ambiguous, and
  an `aria-label` on the Open anchor means the visible words are not the
  accessible name.

### The migration
`prisma/migrations/20260829150000_vault_links` — one `CREATE TABLE IF NOT EXISTS`
plus three `CREATE INDEX IF NOT EXISTS`. Proved on a **throwaway** cluster
(`.pgdata/throwaway-adr070`, created fresh and deleted after — never
`.pgdata/dev`, never the vitest or e2e instances):
1. virgin `prisma migrate deploy` on an empty cluster — all 20 migrations applied;
2. `migrate deploy` **again** — *No pending migrations to apply*;
3. the migration file replayed **by hand twice** against the same cluster — no
   error either time;
4. catalogue read back: exactly **one** `VaultLink` table, eleven columns with
   `archived DEFAULT false` and `createdAt DEFAULT CURRENT_TIMESTAMP`, and
   exactly the three indexes plus the primary key — no duplicates from the
   replays;
5. a real INSERT with an **Arabic** category round-tripped (the UTF8 cluster rule,
   ADR-044);
6. `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma`
   → **No difference detected**.

### Brand
No hex, no `rgb()/hsl()`, no `font-family` entered any file this round — scanned
across the new page, the modal and the dictionary. The section is composed
entirely from existing design-system classes (`card`, `card--flush0`, `table`,
`field`, `chip-outline`, `td-mono`, `u-ltr`, `btn-ghost`, `btn-primary`,
`count-pill`, `empty`) and reuses `ArchiveButton` and the vault `VaultModal`
verbatim, so no token was added and none needed to exist in three scopes. RTL:
the host and the date keep `.u-ltr` + `dir="ltr"`; no physical `left`/`right`
anywhere.

### i18n
Every EXISTING English string is byte-identical — only new keys were added
(`tabLinks`, `liveLinks`, `entityLink`, `linksTitle`, `linksSub`, `editLink`,
`noLinks`, `noLinksFiltered`, `category`, `categoryHint`, `openLink`,
`openLinkNamed`) plus the eight Type labels and the eight category SUGGESTIONS,
all with authored Arabic. `addLink` is deliberately REUSED from the task result
panel rather than duplicated. A stored category is **never** translated, in
either direction — asserted in both the integration suite and the Arabic e2e.

### Verdict
**PASS** for both commits at the stated scope. Not yet run at this scope: the
FULL vitest and Playwright suites (the phase gate's job).

## Run 085 — 2026-08-29 — ADR-070 review round: six findings fixed, then the FULL gate on the final tree

**Scope.** Eight reviewer findings against the two Links commits (`4f85015`,
`b4f080b`), each verified against the code and the database before it was
believed; then the whole gate on the finished tree — not the affected specs Run
084 ran, the **full** suites, plus a migration re-proof from scratch. The
fixes were folded back into the two commits; no new commit was added for them.

### The findings, adjudicated
Eight reported, **six distinct** — two pairs were duplicates (the EN/AR category
split, reported twice; the stale filter select, reported twice). All six real,
none refuted, all fixed.

| # | Sev | Claim | Verdict |
|---|-----|-------|---------|
| 1 | med | a category's spelling is frozen for ever; an edit that re-spells it is silently discarded | **CONFIRMED** — `canonicalise()` scanned every row including the one being edited, so an update folded the row onto **its own** old spelling. Fixed: `exceptId` on the update path **and** a deliberate re-spelling renames the whole fold group (archived rows included, or a restore splits the category later). |
| 2/5 | med | our own eight split into two categories per concept in a bilingual app | **CONFIRMED** — `fold("Portfolio") !== fold("بورتفوليو")`, so picking the Arabic half of a pair whose English half was on file opened a second, disjoint category. Fixed: match the suggestion **pair**, adopt whichever half is on file; the datalist folds the same way (8 concepts, 8 options, not 9). |
| 3/6 | low | the category select reads "All" while a category filter is still applied | **CONFIRMED** — options came from live rows, `defaultValue` from the query; the browser silently picks index 0. Fixed: the applied value is rendered as an option of its own. |
| 4 | low | the http/https rule holds on the three routes but not on every write path into `VaultLink`, and the anchor has no render guard | **CONFIRMED** — `importVault()`/`importBackup()` `createMany` rows verbatim without re-running the schema. Fixed at the render: an address that is not `http:`/`https:` shows as **not openable** instead of becoming an `href`. The import gap is module-wide (Forms and Sheets too) and is recorded as a trap, not silently widened here. |
| 7 | low | the category filter's `mode: "insensitive"` is ILIKE, so `%` and `_` are wildcards | **CONFIRMED BY MEASUREMENT** — see below. Run 084 and IMPLEMENTATION trap 2 had both accepted this as "a filter matching one row too many"; it is not. Fixed by escaping the pattern. |
| 8 | low | the Open anchor's accessible name does not contain its visible label (WCAG 2.5.3, Level A) | **CONFIRMED** — visible *"Open link"*, accessible name *"Open {name} in a new tab"*, so "click Open link" activates nothing by voice. Fixed: the name now **begins** with the visible words. |

### Finding 7, measured rather than argued
A throwaway cluster, four seeded rows, Prisma query logging on. The emitted SQL
is `WHERE "public"."VaultLink"."category" ILIKE $1`, and:

```
equals+insensitive "Q4_2026"     -> Q4_2026, Q4x2026            (2 of 4)
equals+insensitive "%"           -> ALL FOUR ROWS
after escaping   "Q4_2026"       -> Q4_2026                     (1 of 4)
after escaping   "%"             -> (none)
after escaping   "100% Organic"  -> 100% Organic
after escaping   "portfolio"     -> Portfolio   (case-insensitivity intact)
```

### `npx tsc --noEmit`
**Clean** on the final tree.

### FULL vitest
`npx vitest run` → **47 files / 735 tests, 735 passed / 0 failed** (150.0s).
`src/lib/services/vault/links.integration.test.ts` is **27 cases** (22 from Run
084 + **5 new**):
- our own eight are ONE category in two languages — `بورتفوليو` after `Portfolio`
  stores `Portfolio` and the list holds one entry; and the reverse, so an
  Arabic-first vault stays Arabic;
- he can RE-SPELL his own category by editing it (`investor deck q4` →
  `Investor Deck Q4`), which the old code discarded;
- a re-spelling renames the WHOLE category — two live rows and one **archived**
  row all take the new spelling, so a later restore cannot split it;
- re-typing one of OUR eight is still normalised to ours, not treated as a
  re-spelling (`portfolio` over `Portfolio` stays `Portfolio`);
- the category filter matches EXACTLY — `Q4_2026` finds only itself, `100% Organic`
  finds only itself, `%` finds **nothing**, and `q4_2026` still finds `Q4_2026`.

One existing case was corrected rather than added to: *"a category typed in Arabic
is stored verbatim"* used `خطة المحتوى`, which is the Arabic half of **our own**
Content Calendar suggestion — it now uses `عرض المستثمرين`, genuinely his words,
so it proves what its name claims.

### FULL Playwright
`npx playwright test` on a COPY of the config on port **3147** (verified free
first; **port 3100 was never touched** — it may belong to another workstream —
and the copy was deleted afterwards) →
**142 tests: 140 passed, 2 skipped, 0 failed** (14.6m).
The 2 skipped are `e2e/audit.spec.ts`, opt-in behind `AUDIT=1`, unchanged.
Verdict read from the summary line **and** from `test-results/.last-run.json`:
`{"status":"passed","failedTests":[]}`.

`e2e/vault-links.spec.ts` is still **9 cases**, two of them amended:
- the Arabic case now asserts the corrected accessible name
  `/^فتح الرابط — .+ \(تبويب جديد\)$/` — it begins with the visible `فتح الرابط`;
- the filters case gained two assertions: `?category=Retired+Category` keeps the
  select **showing** that category (not "All") over the filtered-empty state, and
  `?category=%` matches nothing rather than the whole vault.

### The migration, re-proved from scratch
`prisma/migrations/20260829150000_vault_links`, unchanged this round, re-proved on
a **throwaway** cluster (`.pgdata/throwaway-adr070-reproof`, port 5878, created
fresh and deleted after — never `.pgdata/dev`, never the vitest or e2e instances):
1. virgin `prisma migrate deploy` on an empty cluster → **20 migrations applied**,
   *All migrations have been successfully applied.*;
2. `prisma migrate deploy` **again** → *No pending migrations to apply.*;
3. the migration file replayed **by hand twice** → no error either pass;
4. catalogue: exactly **one** `VaultLink` table, **11 columns** (`archived`
   DEFAULT false, `createdAt` DEFAULT CURRENT_TIMESTAMP, `notes`/`archivedAt`
   nullable), and exactly **four** indexes — `VaultLink_pkey`,
   `VaultLink_company_archived_idx`, `VaultLink_url_idx`,
   `VaultLink_category_idx` — no duplicates from the two replays;
5. a real INSERT with an **Arabic** name and category round-tripped intact on a
   `server_encoding: UTF8` cluster (ADR-044);
6. `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma`
   → **No difference detected.**

### Brand
Re-audited over the changed UI (the page, the modal, the dictionary): **no hex,
no `rgb()`/`hsl()`, no `font-family`** — the only two hex hits in `src/` are
`src/app/manifest.ts` (the PWA manifest, which must carry literals) and
`src/app/api/files/[id]/route.ts` (a standalone download page outside the app
shell), both pre-existing and untouched. **No token was added**, so the
three-scope rule has nothing new to satisfy: the one new element reuses `.empty`,
already token-driven (`--color-border`, `--font-body`, `--color-muted`). Scope
integrity intact — `(vault)/layout.tsx` stamps `data-brand="neutral"` and
`ModuleBrandScope` re-stamps per `?company=`; the page declares no scope of its
own. RTL: no physical `left`/`right`, the host and date keep `.u-ltr` +
`dir="ltr"`. **PASS.**

### i18n
Every EXISTING English string is byte-identical. One key **added**
(`linkNotOpenable`, with authored Arabic) and one key **changed** —
`openLinkNamed`, from *"Open {name} in a new tab"* to *"Open link — {name} (new
tab)"* / *"فتح الرابط — {name} (تبويب جديد)"*. That key was introduced by
`b4f080b` in this same unshipped pair of commits and has never left this machine,
so no shipped string moved; its only assertion (the Arabic e2e) was updated with
it.

### Verdict
**PASS** on the final tree: tsc clean, full vitest 735/735, full Playwright
140 passed / 2 skipped / 0 failed with `.last-run.json` agreeing, brand PASS, and
the migration re-proved from a virgin cluster twice over.

## Run 086 — 2026-08-31 — ADR-071: the CALENDAR — full vitest on the final tree, a new e2e spec, migration proved

**Scope.** One feature in one working tree: the calendar page, the two new
tables, the three endpoints, the "Also blocks" picker on the B-Systems meeting
form, and one refactor (`startOfCairoDay` moved into `lib/datetime`). The gate
is the FULL vitest suite, a production `next build`, a new Playwright spec, and
the migration proved against a live catalogue.

### The session opened with a false alarm, worth recording
The first `npx tsc --noEmit` of the session printed a page of errors —
`whatsappSentAt` missing from a dozen component prop types, `implicitly has an
'any' type` across two vault pages. **None was real and none was mine.** The
working copy had just been pulled 20 commits forward and the generated Prisma
client was still the pre-pull one; `prisma generate` cleared every one of them.

Worth writing down because the failure mode is indistinguishable from a genuine
breakage at a glance, and the reflex — start "fixing" the reported files — would
have corrupted eight healthy files. **After a pull that carries migrations,
regenerate before believing the typechecker.**

### Unit + integration — the FULL suite on the final tree

```
npx tsc --noEmit          clean (source)
npx vitest run            49 files / 767 tests — 767 passed, 0 failed
npx next build            compiled successfully; 4 new routes registered
```

The `.next/**` type errors that survived `tsc` were **stale build artifacts**
naming `src/app/(byteforce)/…`, a route group the pulled ADR-067 merge deleted.
Removing `.next/dev` and `.next/types` cleared them and the build regenerated
both.

**New coverage — 30 cases in two files:**

| File | Cases | What it pins |
|---|---|---|
| `calendar-grid.test.ts` | 12 | whole weeks Sunday-first across all twelve months; in-month marking; leap and common February; the half-open `[from, to)` window; no gap and no repeat across Egypt's DST month; month/year rollover in both directions; `parseMonth` refusing junk, out-of-range values, a repeated `?y=` parameter and a fuzzed `99999999` |
| `calendar.integration.test.ts` | 18 | the privacy wall, from the negative side |

**Every case in the integration file seeds somebody ELSE's record first.** A
test that seeded only the viewer's own rows would pass just as happily against a
service with no scope predicate at all — which is the bug worth catching, so the
assertions that matter are about what is ABSENT:

```
expectTellsNothing(entry):
  detail === "busy"
  title  === null      href    === null      note === null
  leadId === null      mode    === null      outcome === null
  shared === null      mine    === false
  people.length > 0        ← what it DOES carry: whose time it is
```

Proved through it: an agent reads another agent's meeting as busy and their own
in full; the admin reads both in full while internal sales reads an agent-owned
lead as busy; an unarranged meeting, an archived lead's meeting, the other
company's meetings and an out-of-scope meeting occupying nobody all project
nothing; a colleague's private entry withholds its title, a shared one gives its
title but never its note and never how the owner set the toggle; an all-day
entry's half-open end covers the 9th and not the 10th; a person outside the
company's roster is invisible; "Also blocks" puts a meeting on a non-owner's
calendar without ever widening what a stranger can read; owner + attendee never
double-list; editing or deleting somebody else's entry answers **404**, and a
backwards window answers 400.

### One real failure, caught by the suite rather than by reading
`nav.test.ts` reads each nav href's page file and requires a literal
`company === "byteforce"` branch. The first draft of the calendar page branched
on `"bsystems"` instead — functionally identical, and the test's reasoning is
sound: without the explicit branch a shared page would fall through to the
B-Systems role narrowing and bounce every ByteForce teammate off the nav item he
was just handed. The page now handles ByteForce explicitly. **767/767 after.**

### Four bugs caught before any of them could ship — three by re-reading, one by the e2e

1. **The edit form would have silently un-shared an entry.** The service did not
   return `shared`, so re-saving an entry to fix a typo posted the form's default
   (`false`) and quietly made a shared entry private again. Fixed: `shared` comes
   back as `boolean` for an entry the viewer OWNS and `null` for everybody
   else's — a round trip that also refuses to tell anyone how a colleague set
   their own toggle. Pinned by two integration cases.
2. **Paging months would have stranded the day panel.** `selected` was
   `useState`-initialised, and moving to another month is a server navigation
   with the *same* component — so React keeps the state and the initial value is
   never re-applied. September's grid would have sat above a panel reading
   "Nothing on this day" over an August date. Fixed with React's documented
   adjust-state-during-render reset, keyed on a `monthKey` prop; deliberately not
   a component `key`, which would remount and throw away the person filter too.
3. **The title named the wrong month.** `monthGrid` pads to whole weeks, so
   `grid.from` is the first CELL, not the first of the month — August 2026 opens
   on a Saturday, so its grid starts on 26 July and the page printed **"July
   2026"** over an August calendar. Found by re-reading; the month-navigation
   e2e could not have caught it, because it compared labels *changing*, which
   they did, correctly, while both were wrong. Now taken from the first of the
   month and pinned by a case naming two months whose grids start in the
   previous one.
4. **The end time did not follow the start** — the only one the e2e found, and
   it found it by doing what a person does. The dialog opens 09:00–10:00;
   setting the start to 11:30 left the end at 10:00, so the entry ended ninety
   minutes before it began and the server refused it (`400 — It has to end after
   it starts`). The refusal was correct; the form had made the mistake. The end
   now carries with the start, keeping the duration already chosen, floored at
   fifteen minutes. The arithmetic is on the WALL CLOCK — `Date.UTC` over the
   typed digits, never an instant — so the Cairo conversion stays in
   `eventWindow` and no component holds a second timezone opinion.

**One more, of a different kind: the busy contract leaked through the DOM.** The
first draft honoured "a time and a name" in every rendered string, then wrote
`data-kind="meeting"` on the chip and put a **Meeting / Personal** chip on the
day-panel row. *"Y is in a client meeting"* and *"Y has a personal
appointment"* are two different facts and the contract promises neither. The
service's own test passed throughout, because `kind` is structural there. Busy
chips now carry `data-kind="busy"` and busy rows carry no kind chip, asserted in
the e2e. **A privacy rule enforced only over rendered text is enforced only
against people who do not open the inspector.**

### The migration, proved rather than assumed
`20260831120000_calendar` applied to dev with `migrate deploy` (alongside the two
that arrived with the pull and had never been applied), then read back from the
live catalogue column by column:

```
CalendarEvent    id userId title note startsAt endsAt allDay shared createdAt updatedAt
MeetingAttendee  meetingId userId createdAt
```

It is additionally deployed from **zero** into a virgin embedded Postgres on
every integration run, which is what proves it re-runnable rather than merely
applied once. Every statement is `IF NOT EXISTS` / `EXCEPTION WHEN
duplicate_object`, the house rule since ADR-064, so `scripts/start.mjs` may retry
it at boot.

### Brand
Tokens only: no hex, no `rgb(`, no `font-family` in any new component; the 175
new lines of `design-system.css` are `var(--color-*)` and `color-mix()` over
them, with **no physical left/right** — `margin-inline-start`, `border-inline-end`
and `padding-block-start` throughout, so the grid mirrors in Arabic. Signal Pink
appears once, as the today marker: a cue, never a surface and never body text
(B-Systems R1). One dead rule (`a.cal-chip:hover`, left over from a draft where
chips were links) was removed rather than left to mislead.

### E2E
**The suite could not run at all at first, and it did not say so.** Two full
Playwright runs reported `1 passed, 2 skipped, 14 did not run` with **exit code
0** while `.last-run.json` listed ~135 failed ids. The cause was not the app:
`browserType.launch: Executable doesn't exist at
…/chromium_headless_shell-1234` — Playwright's browser binary was not installed
on this machine. The tell was that the one passing test was `health.spec.ts`,
which uses the `request` fixture and never opens a browser. `npx playwright
install chromium` fixed it. (Recorded as IMPLEMENTATION trap 9, together with
the reason it took two runs to see: the output had been piped through
`tail -70`, which keeps the summary and throws away the error section.)

**New spec — `e2e/calendar.spec.ts`, 8 cases, all green:** the nav item and a
grid of whole weeks with exactly one today marker; prev/next/Today moving in
both directions with the month on the URL; the title naming the MONTH rather
than the grid's first cell; the day panel following a month change; add → grid
→ day panel → edit (pre-filled from what is stored) → delete; **the privacy wall
through a real browser** — a second account reads `Busy · Elmur`, the private
title is absent from the entire DOM, the shared entry is readable by name and
still carries no Delete for the person who does not own it; the data-entry
account bounced to its one destination; and Arabic with `dir="rtl"` and a
translated weekday strip.

**Two failures in the first green-browser full run, both real, both fixed:**

1. `company-switch.spec.ts` asserted the ByteForce nav has **exactly five**
   links. It has six now — the calendar is a section both companies carry. The
   count is updated and the case additionally names the Calendar link, so the
   assertion says what it means rather than only how many.
2. `qa-sweep.spec.ts`'s eleven-section sweep timed out at 1.1m. **Not an
   assertion — a budget.** That case had always run on the DEFAULT 60s while
   its two siblings carry explicit 240s and 210s for strictly less work; it
   passed only because those pages are quicker, and one more header nav item
   tipped it. Its budget is now stated like theirs (`test.setTimeout(300_000)`),
   and the ByteForce sweep got one too.

The calendar was **added to both sweeps** rather than merely fixed around: a
seven-column grid is the likeliest page in the product to push the body
sideways, and it now proves clean console + zero horizontal overflow at
1440/1024/768/601/560/390 for both companies.

```
FULL npx playwright test   →  146 passed, 2 failed, 2 skipped
   both failures fixed; the 3 affected specs re-run  →  25 passed, 0 failed
FULL npx playwright test   →  148 passed, 0 failed, 2 skipped
   (audit.spec.ts, opt-in, is the pair that skips)
```

## Run 087 — 2026-08-31 — ADR-072: the Postpone / Not answering column — full vitest, a new e2e spec, migration proved

**Scope.** One feature in one working tree: a new stage on both internal
pipelines, its field group and table, the shared popup, the colour bindings, and
one carve-out in an existing rule (the didn't-answer reset). The gate is the FULL
vitest suite, the FULL Playwright suite, a production `next build`, and the
migration read back from a live catalogue.

### Unit + integration

```
npx tsc --noEmit          clean (source)
npx vitest run            50 files / 786 tests — 786 passed, 0 failed
npx next build            compiled successfully
```

**New coverage — 19 cases across three files:**

| File | Cases | What it pins |
|---|---|---|
| `transition.test.ts` (+8) | 8 | reachable from every active stage on both internal CRMs and always opening the popup; **NOT terminal** — a parked lead leaves to every active stage, with `initial` follow-up context; a no-show landing there straight from the cancelled outcome; an ATTENDED meeting never landing there; the partners funnel never gaining it, in both directions; and the ORDERING property (`postponed` precedes every terminal stage) asserted as a property rather than an index; and a DRAG into the column being the same move as the action, in and back out — on boards where dragging is the usual gesture, a drop the engine did not validate identically would be a silent park with no reason |
| `postpone.integration.test.ts` (new) | 10 | the reason row written and read back; all three named reasons plus Other with its words; a bare move REFUSED and nothing written; Other rejected empty and whitespace-only; a bad reason rejected; the round trip out to Following Up with the reason surviving as history; **accumulation** — parked twice keeps both, in order; and the didn't-answer counter surviving the park |
| `brand-tokens.test.ts` (+1) | 1 | `postponed` has its OWN stage key, tint and accent — never Lost's |

### The bug the tests found, which no reading would have
`stageKey`'s default branch returns **`"lost"`**. A new stage with no case in it
does not fail, does not warn, and does not render untinted — it renders in the
**Lost ramp**, painting a lead that is merely paused in the colour of a lead that
is gone. That is the precise confusion the column was built to end, and it would
have shipped looking plausible.

Three switches needed the case (`stageKey`, `stageTint`, `stageAccent`) and they
fail **differently**: the first paints the wrong colour while the other two fall
through to `bg-brand-surface-tint` / `bg-brand-border`, so a stage can be
half-bound and look almost right. `brand-tokens.test.ts` caught all three at
once. A named per-stage guard now exists for `postponed`, matching the one
ADR-059 added for `waiting` — the generic "resolves to a real key" assertion is
satisfied by aliasing and cannot protect anything on its own.

The same file also caught the **third brand scope**: `src/themes/neutral.css`,
alongside the two `branding/*` files. Two files' worth of tokens fails
"identical stage token set across ALL THREE scopes", which is exactly what that
assertion is for.

### The regression net moved, on purpose, and says so
Two existing cases in `transition.test.ts` asserted arrays this change widens:

- `cancelled-meeting destinations are still Following Up or Lost` — now
  `[following_up, postponed, lost]` on both internal configs, because a no-show
  is recorded as a cancelled meeting and "no show in the meeting" is one of the
  founder's three reasons. Renamed to say so, with the original pair still
  first.
- `their next actions … are the exact arrays they were` — `postponed` inserted
  between the funnel and the terminal pair, in the board's own column order.

Both were **updated rather than deleted**: a regression net that is edited with a
reason recorded is still a net; one that is removed is not.

### The migration, proved rather than assumed
`20260831160000_postpone_stage` applied to dev with `migrate deploy`, then read
back from the live catalogue:

```
PostponeInfo.id                 (nullable=NO)
PostponeInfo.leadId             (nullable=YES)
PostponeInfo.partnerProspectId  (nullable=YES)
PostponeInfo.reason             (nullable=NO)
PostponeInfo.note               (nullable=YES)   ← conditional in Zod, not here
PostponeInfo.createdAt          (nullable=NO)
indexes: PostponeInfo_leadId_idx, PostponeInfo_pkey
```

`note` is nullable in the database on purpose: "required when the reason is
`other`" is a conditional a column cannot express, so it lives in the Zod
`.refine` where every caller meets it. The STAGE itself needed no migration at
all — `Lead.stage` has always been plain TEXT held by a union and Zod (ADR-002).

Every statement is `IF NOT EXISTS` / `EXCEPTION WHEN duplicate_object`, and the
integration suite deploys the file from zero into a virgin embedded Postgres on
every run — which is what proves it re-runnable rather than merely applied once.

### Brand
Tokens only. The stage's four values are built on the **functional amber** both
brands already share for "on hold" (`--color-warning`), not on either palette —
the meaning is brand-neutral in the same way the functional red is (SPEC §4 R2).
All three scopes carry them. No hex, no `rgb(`, no `font-family` in any new
component; the popup uses the existing `.field-*` classes and logical properties
throughout.

### E2E
**New spec — `e2e/postpone.spec.ts`, 6 cases, all green:** the column carrying
his own name on BOTH internal boards; its own colour key rather than Lost's; the
popup showing his three options plus Other, and saying out loud that this is not
Lost; **Other required, the three named reasons not** — asserted on the live
`required` attribute as the radio changes, then saved and read back; the card
landing in the column, coming back OUT to Following Up, and the reason surviving
as history; and Arabic, with the column and all four options in Arabic under
`dir="rtl"`.

### Two board-width regressions the new column caused, and what they actually were
Adding a column made the B-Systems board **eight** wide and ByteForce **seven**.
Two drag-driven journeys failed, and neither was the feature:

- `company-inventory.spec.ts` asserted the board column COUNTS (7 / 6). Updated
  to 8 / 7 — and given an extra assertion that `postponed` is present on BOTH,
  because the case's real subject is that Negotiation is what tells the two
  boards apart, and the new column must never be mistaken for that.
- `journey4` and `journey5` drag a card to **Won**, which the new column pushed
  further right — past the fold. `page.mouse` speaks VIEWPORT coordinates, so an
  aim at an off-screen column is clamped at the edge and the card is dropped on
  whatever sits there. **The drop succeeds, on the wrong column**, which is why
  the failures surfaced as "the win form never opened" rather than as a drag
  error.

`prospect-pipeline.spec.ts` had already solved this when ADR-059 widened ITS
board — *"seven columns are taller and wider than six: scroll BOTH ends into
view before measuring, or page.mouse grabs air"* — so the fix is the repo's own
precedent, applied to the three helpers that lacked it (`journey4`,
`journey5`, `byteforce-board`). There are **five copies of `dragTo` and all five
differ**; that duplication is pre-existing and is now the thing most likely to
bite the next person who adds a column.

**Two wrong turns worth recording**, because between them they cost three runs:

1. prospect-pipeline also compensates the aim for the grab offset, because ITS
   board scores collisions on the dragged card's rect. Copying that here
   overshot by a whole column and dropped a win into **Lost** — this board
   follows the POINTER. The aim had always been right; only the scrolling was
   missing. `journey5`'s comment now says which board does which.
2. `scrollIntoViewIfNeeded` scrolls the MINIMUM distance, which parks the target
   against the viewport edge — **exactly where dnd-kit's auto-scroll keeps
   firing**. The board therefore went on moving between the last pointer move
   and the mouse-up, and the card was released over the next column. It passed
   in isolation and failed in the suite, which is the signature of this class of
   bug: with the shared seeded database the board is busier and starts scrolled
   differently. Fixed by CENTRING the column
   (`scrollIntoView({ inline: "center" })`) so auto-scroll never engages, and by
   **converging** — re-aiming at the column's live box until it stops moving
   between two readings, bounded so a stuck board times out rather than loops.

The five journeys were then run **in sequence** rather than individually, since
that is the state the suite actually creates, before the full run was trusted.

### And one failure that was not ours at all: the calendar turned over
The run after the drag fixes came back with **two new failures in
`whatsapp-sent.spec.ts`**, a spec that had passed in every previous run and that
this change does not touch. The clock had rolled past midnight into **1
September**, and the spec anchors on

```
/^WhatsApp sent by Elmur on \d{1,2} \w{3} \d{4}$/
```

en-GB abbreviates September as **"Sept"** — four letters — so the anchored
three-letter month cannot match. Confirmed directly:

```
Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", day:"numeric",
  month:"short", year:"numeric" }).format(new Date())   →  "1 Sept 2026"
```

**This would have failed on `main` today with no change at all** — a
date-dependent test that passes eleven months of the year. `same-stage.spec.ts`
had already met the same ICU hazard and writes it `Sept?` with a comment; both
regexes here are now `\w{3,4}` with the reason recorded. A sweep found no other
three-letter month pattern left in the e2e suite.

Worth separating carefully, because the timing invited the wrong conclusion: two
fresh failures immediately after a change look like the change. They were not.

```
FULL npx playwright test   →  152 passed, 2 failed, 2 skipped   (both drag)
   3 drag helpers fixed; journeys re-run IN SEQUENCE            →  6/6 green
FULL npx playwright test   →  152 passed, 2 failed, 2 skipped   (both the
   September regex, pre-existing and unrelated)
   regexes widened; whatsapp-sent re-run                        →  5/5 green
FULL npx playwright test   →  153 passed, 1 failed, 2 skipped   (ECONNRESET —
   self-inflicted: the unit suite was run CONCURRENTLY and starved the box)
FULL npx playwright test, nothing else running
                           →  154 passed, 0 failed, 2 skipped
   verdict read from the summary AND test-results/.last-run.json
   ({"status":"passed","failedTests":[]}); audit.spec.ts, opt-in, is the pair
   that skips
```

## Run 088 — 2026-09-01 — ADR-073: MINDOO, the third company — full vitest, a new e2e spec, and six bugs the suites found

**Scope.** A third company across the CRM: a role, a brand literal, a pipeline
config, an API namespace, six nav items, four ternaries turned into exhaustive
tables, and two contract tests widened. **No migration** — `Lead.brand` has
always been plain TEXT held by a union and Zod (ADR-002), so a third company
needs no schema change at all.

### Unit + integration

```
npx tsc --noEmit          clean (source)
npx vitest run            50 files / 792 tests — 792 passed, 0 failed
npx next build            compiled successfully; 11 new /api/mindoo routes
```

**Two contract tests were EXTENDED, never weakened:**

- `company.test.ts` — the property sweep went from **64 subsets to 128**
  (`mindoo_staff` joins the role set) and now asks for `"mindoo"` alongside the
  other values. A proof that ran over the OLD roles only would have gone on
  passing while saying nothing about the new company. Added: the all-three
  account, the Mindoo-only account, and the case that a dual account is
  **refused** the third company — the previous version iterated
  `CRM_COMPANIES` and would have quietly asserted the opposite the moment a
  company was added.
- `nav.test.ts` — the shared pages' role set is now resolved by **calling
  `crmRolesFor`**, the same function the pages call, instead of parsing a branch
  out of source. Strictly stronger than the hand-written ByteForce special case
  it replaces, which also assumed exactly one `narrowRoles` call per file — an
  assumption a per-company branch broke immediately.

### The bug class this feature is really about
Four ternaries (`configForBrand`, `staffRolesForBrand`, the calendar roster,
lead-chat mentions) were **total with two values and trapdoors with three**.
Every one compiled, warned about nothing, and would have handed Mindoo
B-Systems' answer. The worst was `configForBrand`, because falling through was
*nearly* right — Mindoo really does copy that pipeline — and the single thing it
got wrong was the role gate, so the board would have rendered perfectly with **no
way to close a deal**. All four are `Record<Brand, …>` now, which fails to
compile when the union grows.

### Six bugs the suites found, in the order they surfaced

1. **`rolesFrom` misread a union.** `[...BS_PIPELINE_ROLES, ...MINDOO_ROLES]`
   read as "only Mindoo's role", so the nav contract declared Won Leads shut to
   every B-Systems role that has always had it. It accumulates now: a spread
   means "and", and a first-match parser reads it as "or".
2. **The engine role round-tripped through a lossy summary.** `BsFormRole` can
   only name four B-Systems roles, so `Role → BsFormRole → Role` necessarily
   landed on `bsystems_admin` for Mindoo — in neither of Mindoo's lists, so the
   Won option vanished. The panel derives the engine role from the **company**
   now.
3. **A deep link into a shared screen dropped the company.** The board pushed
   `/b-systems/crm/lead/<id>` with no `?company=`; the page fell back to the
   reader's default and `getLeadDetail` threw `404 Lead not found` **outside the
   try/catch**, so a Mindoo lead rendered *"This page couldn't load"*. Four links
   were affected. ByteForce never exposed it because its leads live on a
   different route.
4. **Three surviving `"bsystems"` literals** on now-shared pages, found by
   grepping the widened pages for the old tenant's name: `getLeadDetail`,
   `listCalendarPeople` (twice — the "Also blocks" roster would have offered the
   wrong company's people), and the Won Deal's brand check (every Mindoo won deal
   would have 404'd).
5. **A third switch segment overflowed the page by 43px** at the narrow end —
   caught by `module-bar.spec.ts`'s page-level "never scrolls sideways"
   assertion, not by anything about the switch itself. Fixed with the equal-`1fr`
   grid ADR-060 already used for the module bar, which cannot overflow any
   viewport however many companies exist.
6. **A cross-company hole that adding a company OPENED.** `checkMilestone` looked
   a milestone up by id alone — safe while one company had milestones. Both
   functions take a required `brand` now and answer **404**, not 403, so neither
   company can enumerate the other's ids. See ADR-073 §3.

### One self-inflicted detour, recorded because it cost three rounds
A JS regex written through a **non-raw Python string** turned `\b` into a literal
**backspace** (`\x08`) on disk. The branch silently never fired, and a correct
guard reported an empty role list — invisible in an editor, found only by
dumping the line with `repr`. A `grep -P "\x08"` sweep of the tree found nothing
else. IMPLEMENTATION trap 1.

### E2E
**New spec — `e2e/mindoo.spec.ts`, 6 cases, all green:** the switch offering
three segments and Mindoo landing on its own leads; the B-SYSTEMS pipeline with
eight columns including Negotiation (and ByteForce still having none); **Mindoo's
own staff able to win a Mindoo deal**; a Mindoo-only teammate with no switch at
all and refused both other companies; the nav carrying the lead sections and not
the partner subsystem, with every rendered href a real 200; and Arabic.

### The links, which is where a shared route actually bites
Adding Mindoo made the lead detail, the call sheet and Won Leads **shared**
addresses. Seven links into them carried no `?company=`, which was correct while
each served one company and silently wrong the moment it served two — the page
falls back to the reader's DEFAULT company and `getLeadDetail` throws
`404 Lead not found` **outside the page's try/catch**, so a lead the reader owns
renders *"This page couldn't load"*.

ByteForce never exposed any of it, because ByteForce leads live on a different
route. Found by grepping the route string rather than by reading diffs: the board
card's title, its Call chip, its click handler, the Leads table row, the lead
header's Call button, and both Won Leads links.

### Three test fixtures broke on the same change, and each was the test's fault
- `href.split("/").pop()` returned `"<id>?company=bsystems"`, so every URL built
  from it swallowed its own path — `/leads/<id>?company=…/event` is a POST to the
  COLLECTION route, which answers **405** where the test expected 403. Two specs;
  both take the id from `new URL(href).pathname` now.
- `call-sheet.spec.ts` waited on a URL with no query. Rewritten as a **predicate**
  rather than a regex, because escaping `?` inside a template literal is its own
  trap: `\?` there collapses to a bare `?`, which quietly makes the preceding
  character optional instead of matching a query string.
- `journey5` asserted a post-sign-in landing with a 5-second `toHaveURL` where
  every other sign-in in the suite uses `waitForURL`. Same assertion, correct
  clock.

```
FULL npx playwright test  →  155 passed, 5 failed, 2 skipped
   (1 product bug — the header's Call link; 3 test fixtures; 1 overflow)
   the 5 affected specs re-run                        →  green
FULL npx playwright test  →  160 passed, 0 failed, 2 skipped
   verdict from the summary AND test-results/.last-run.json
   ({"status":"passed","failedTests":[]})
```

### Two more the gate turned up on the way, both fixed
- `postpone.spec.ts` navigated to the board IMMEDIATELY after clicking
  "Save & move", racing the write it was about to assert. It had passed before
  only because the app was quicker; the fix waits for the follow-up record to
  appear in the lead's own history — the first thing that can only be true once
  the server has committed.
- `impersonation.spec.ts` failed three full runs at exactly its 60s budget while
  passing alone, in a 3-spec batch and in a 5-spec batch. Pairing it with the
  spec before it reproduced the failure ONCE and then passed on an identical
  re-run, which is what ruled state out — an ordering dependency does not come
  and go. It is the only case doing three server-side auth round trips in one
  test; its budget is now stated. Checked FIRST, and cheaply, that this change
  had not moved the landing it waits for: a four-line script calling
  `landingFor` with the old and new role sets proved it had not, which is what
  makes "flake" an honest conclusion rather than a convenient one.

---

## Run 089 — 2026-09-02 — ADR-074: MINDOO as its own system — full vitest, a rewritten e2e spec, and the read-only bug ADR-073 shipped

- Scope: the whole ADR-074 tree — the `(mindoo)` route group, the six extracted
  page bodies, the `CrmSurface` seam, the `CrmCompany`/`Brand` decoupling, the
  module tenancy in Accounting and the Data Vault, the brand scope, the seed,
  the proxy and the two new API routes.

### Commands and results

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **54 files, 908 tests, all passing** (after the review round below; 53/886 before it) |
| `npx next build` | clean; all nine `/mindoo/**` routes registered |
| `npx playwright test e2e/mindoo.spec.ts` | **17 passed** (14, plus 3 added for the review findings) |
| `npx playwright test` (full) | first run 170: **166 passed, 2 failed** (both mine, in `leads-filters.spec.ts`), 2 skipped. Final run after every fix: **171 passed, 0 failed**, 2 skipped — and the two skips are `audit.spec.ts`, which is opt-in (`AUDIT=1`) and was skipping before this change |

### What is new in the suite

- **`src/lib/crm/mindoo-app.test.ts` (63 cases)** — the separation as a property
  of the SOURCE TREE, the sibling of `page-company-guards.test.ts`. Every Mindoo
  page awaits `requireMindooPage`; no file under `(mindoo)` contains a
  `/b-systems` address; no file under `(bsystems)` names Mindoo at all; every
  nav href resolves to a real page under Mindoo's own group; sign-in lands on
  one; the proxy admits `mindoo_staff` at /mindoo and nowhere else and no longer
  admits it at /b-systems. Comments are stripped and line endings normalised
  before every check — the two ways this kind of sweep has lied before (ACCESS
  AUDIT, Run 081).
- **`src/lib/module-companies.test.ts` (20 cases)** — the module tenancy
  predicate, `canUseModule`'s widened floor, `acctView`'s per-account default,
  and the vault's two `where` clauses. Includes the 128-subset sweep that no
  role combination can produce a company outside the platform's brands, and the
  case that matters most in practice: **a B-Systems admin's companies are
  exactly the two he has always had**.
- **`src/lib/services/mindoo-separation.integration.test.ts` (14 cases)** — the
  same claims against a database holding BOTH companies, because a wall that is
  computed correctly and then not passed to the `where` is no wall at all (the
  ADR-067 `closerWonLeads` shape). Every case seeds a TWIN in the other company
  first, and the assertion that matters is always the one about what is ABSENT.
- **`e2e/mindoo.spec.ts` rewritten, 6 cases → 14.** It follows the founder's own
  sentences in his order: the sign-in page never says Mindoo; `admin@mindoo.com`
  opens /mindoo wearing `data-brand="mindoo"`; the nav is the six lead sections
  and no partner subsystem; there is no company switch anywhere in the app; the
  eight-column B-Systems pipeline with Negotiation; Won is offered; **the writes
  land**; the switch in B-Systems is back to two; the wall refuses in BOTH
  directions; Accounting and the Vault open for Mindoo with one company tab
  each; and the B-Systems admin's own modules still show exactly two.

### The two findings the suites caught

1. **Mindoo was read-only (ADR-073, shipped).** Every write on the shared
   screens posted to a hardcoded `/api/b-systems`, so the board rendered
   perfectly and every action on it was refused by the brand wall. Nothing about
   it is visible on screen — the failure is on the far side of a fetch — and the
   ADR-073 e2e proved the board's SHAPE without ever pressing anything. The new
   e2e asserts the request URL and its response status:

   ```
   ok 7 › and its WRITES land — the action posts to Mindoo's own namespace
   ```

2. **The accounting module opened Mindoo's books under ByteForce's colours.**
   `moduleBrand` was `company === "bsystems" ? "bsystems" : "byteforce"`, so with
   no `?company=` on the URL a Mindoo administrator's dashboard wore another
   company's brand — the module telling him he is looking at somebody else's
   money. Caught by e2e case 11, which failed on the first run and passes on the
   second. `moduleBrand` is now a table plus a server-supplied fallback.

### Regression check on the existing suites

`vitest` needed no weakening anywhere. Three files changed and every change made
them STRONGER or kept them exactly as strong:

- `company.test.ts` — the Mindoo cases now assert **absence** (`companiesFor` on
  `mindoo_staff` returns `[]`; `parseCompany("mindoo")` is null; a company that
  is junk falls back rather than being refused, because this shell must not say
  "that company exists and is not yours" about an app it has nothing to do
  with). The 128-subset property sweep keeps `mindoo_staff` in it precisely
  because the role now grants nothing here.
- `nav.test.ts` — back to six (company, role) cases. Mindoo's nav is swept by
  its own file against its own guard.
- `datetime.sweep.test.ts` — one new allowlist entry, with its reason, for
  Mindoo's Home date heading. Listed separately from the B-Systems one rather
  than folded in, so removing the heading from one screen cannot silently
  license it on the other.

The accounting and vault integration suites gained an explicit "the whole
platform" argument where the signatures changed, with a comment saying why: they
exercise the SERVICES, and the wall itself is proved in the two new files.

### The adversarial review round, and the eighteen defects it found

After the suites were green I ran a six-dimension review over the whole diff —
72 agents, each finding refuted by two independent lenses before it counted.
**28 findings survived; deduplicated, eighteen distinct defects, and every one
of them reproduced in the source when I checked it myself.** They are grouped
here by the SHAPE of the mistake, because the shapes repeat and the list is the
useful artefact:

**A ternary that fell through (4 defects).** ADR-073 recorded four of these and
ADR-074 found four more, all in code that is not a page and therefore could not
take a surface: `calendar.ts` and `todo.ts` built lead links as `brand ===
"bsystems" ? … : …`, so every MINDOO meeting and every Mindoo To-Do row pointed
at a B-Systems address — which `proxy.ts` now refuses for `mindoo_staff`.
**Clicking your own To-Do logged you out.** `deepLinkFor` did the same for
pushes. `moduleBrand` did it for the module chrome. Fixed with one table,
`leadHref` in `lib/crm/surface.ts`, total over `Brand`; pinned by
`lead-address.test.ts`, which walks `BRANDS` and checks each address resolves to
a page that exists.

**A wall on the list and not on the thing beside it (7 defects).** The vault's
lists were scoped and its **Recent Activity feed** was not — the loudest thing
on the landing, and the one that leaks a sentence rather than a number
("Mona archived Q4 Contract"). Employee CARDS were scoped and their open/overdue
COUNTS were not. Link ROWS were scoped and the category LIST built from them was
not. The duplicate-URL handshake on both Forms and Links was an existence oracle
that returned another company's record NAME in its 409. `/api/files/[id]` sorted
vault bytes by the `bsystems_admin` role, so Mindoo could not read a document it
had just uploaded and a B-Systems admin could read Mindoo's.

**A read that was scoped and a WRITE that was not (2 defects).** Re-spelling a
link category ran an `updateMany` over every row folding to the same key — across
companies: one tenant typing "Portfolio" silently edited another tenant's
records. `createVaultTask` / `updateVaultTask` resolved the assignee by id
alone, so a task could be handed to a person its own company cannot see.

**A control with no endpoint behind it (2 defects).** `/api/mindoo/leads/[id]`
had no DELETE, and Delete is rendered on two Mindoo screens: it confirmed, then
answered 405. Mindoo's board offered B-SYSTEMS' sales reps in the assign-a-rep
select, and the lead detail rendered an Assign button whose roster is
deliberately empty on Mindoo and whose endpoint does not exist there.

**A broadcast with the wrong audience (1 defect).** `notifyAdmins` writes
`userId: null`, and only `/api/b-systems/notifications` reads that feed. So
"Ready to close: <Mindoo lead>" went into every B-Systems admin's bell **and
phone**, with the lead's name in it, and no Mindoo account could see it at all.
`brand` is now a required argument and a non-B-Systems brand writes nothing.

**Two smaller ones.** The call sheet hid negotiation notes on Mindoo because it
asked `brand === "bsystems"` rather than asking the PIPELINE whether it has a
negotiation stage — so notes Mindoo's own staff had just written were invisible
to them. And the vault header pinned the B-Systems mark for every reader, which
was the founder's instruction about HIS vault and became wrong the moment the
module admitted a second company's administrator.

**And one the SEED could not do.** `upsertUser` only ever ADDED roles, so
removing `mindoo_staff` from `admin@byteforce.com` was a no-op on any database
that already existed — leaving a `bsystems_admin` who could still open /mindoo.
It now revokes any role it does not grant, which is what its own doc comment
("seeded accounts are always in the documented state") had been promising.

**What this says about the suites.** All 886 tests were green when the review
started, and the review found eighteen real defects. Nine of them are *absences*
— a query with no clause, a route that does not exist, a broadcast with no
reader — and a test suite grown alongside the code tends not to assert absences.
Six new integration cases and three new e2e cases now do, gathered under a
heading that says so in
`mindoo-separation.integration.test.ts`: "the holes an adversarial review found,
each closed and each pinned".

### The regression I introduced, and the test that caught it

Extracting the Leads and board bodies, I made **Clear filters** carry the
surface's query — `/b-systems/leads?company=bsystems` where it had always been
`/b-systems/leads`. It looked like a small consistency improvement and it was an
unrequested change to a shipped URL. `leads-filters.spec.ts` waits on
`/\/b-systems\/leads$/` and failed on both of its cases.

The link is back to the bare address, which is right on BOTH surfaces and for
the same reason each time: under Mindoo there is no company parameter at all,
and under B-Systems the bare address resolves to B-Systems because it is the
default of every account that holds it (`companiesFor`'s order). ByteForce's own
body DOES carry it — it is nobody's default — and that asymmetry is now written
down beside both links rather than left to be re-discovered.

**The lesson worth keeping: an extraction is a refactor, and a refactor that
changes a URL is not a refactor.** The two failures were the only ones in 168
e2e cases, and they were entirely mine.


---

## Run 090 — 2026-09-03 — ADR-075: separate users, and one named window in the wall

- Scope: `user-tenancy.ts` and the four walls it puts on the user service;
  Mindoo's Users page and API namespace; the shared `UsersBody`; Mindoo's leads
  on the B-Systems board (label, colour, inert card, read-only route); the
  cross-brand marker token; and the label-completeness test.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **56 files, 957 tests, all passing** |
| `npx next build` | clean; `/mindoo/users`, `/api/mindoo/users`, `/api/mindoo/users/[id]` and `/b-systems/crm/company-lead/[leadId]` all registered |
| `npx playwright test e2e/mindoo.spec.ts` | **21 passed** (17 → 21) |
| `npx playwright test` (full) | first run 177: 174 passed, 2 skipped (the opt-in audit spec), **1 failed — journey 5**, diagnosed below. Final run after the fix: **175 passed, 0 failed**, 2 skipped |

### New coverage

- **`src/lib/i18n/admin-labels.test.ts` (23 cases)** — the one that matters
  most, because it closes the class of bug the founder found by hand. The three
  role-label maps are `Record<string, Msg>` keyed by a string the compiler
  cannot check, and `tFor` has no fallback, so a role in a list without a label
  is `undefined[locale]` — a TypeError that takes the whole screen down. It
  walks both administrators' `grantableRoles` and every value of `ROLES`, and
  fails naming the role AND the map.
- **`users-create.integration.test.ts` grew to 14** — every role the form
  offers actually creates an account, plus the two directions of the new wall
  (a B-Systems admin cannot mint a Mindoo account; a Mindoo admin cannot mint a
  B-Systems one) and the two lists never containing each other's people.
- **Four new e2e cases** — Mindoo administers its own people and sees only its
  own role in the checkboxes; B-Systems' list holds none of Mindoo's; the
  foreign card is labelled, purple, has no grip and no actions, and opens the
  read-only view; and a non-admin sees no foreign card and 404s on the route.

### The three failures on the first run, all mine, all honest

1. **`nav is the lead sections only`** asserted `Users` was ABSENT from Mindoo's
   nav — true under ADR-074 and deliberately false under ADR-075. Updated to
   assert it is PRESENT, with the partner subsystem still absent.
2. **`the switch is back to two`** asserted no Mindoo card appears at
   `/b-systems/crm?company=mindoo`. The founder has now asked for exactly that
   card. Re-aimed at what the case was really protecting: `?company=mindoo` must
   not SWITCH you into Mindoo — the switch still reads B-Systems, and any Mindoo
   lead on that board is a FOREIGN card, never a native one.
3. **`Mindoo administers its OWN people`** could not find the "Mindoo staff"
   checkbox — because the label was in the wrong map. That was not a stale
   assertion; it was **the founder's bug reproducing in CI**, and the reason it
   is worth writing down: the e2e found in one run what I had talked myself out
   of twice.

### The one full-suite failure, and why it was worth an hour

`journey5-portal-admin-cycle` drags a lead to Won and got **Postpone** — the
column immediately before it. The board's own live region said so in the
saved page snapshot, which is the whole reason it took minutes rather than
guesswork: *"Draggable item … was dropped over droppable area postponed."*

It is a TEST fault, not a product one, and the distinction matters. `BsBoard`
gives `DndContext` no `collisionDetection`, so dnd-kit uses its default
`rectIntersection` — which scores **the dragged card's rect** against each
droppable and ignores the pointer entirely. The helper grabs a card at its
middle-right (deliberately, to clear the name link and the buttons), so the card
hangs almost a full width to the LEFT of the cursor; aiming the cursor at the
Won column therefore put the CARD over Postpone. A person never hits this: they
drag with the target column highlighted and let go when it looks right.

It had been latent for as long as the helper existed, and ADR-075 is what tipped
it — the admin's board now also carries Mindoo's leads, so the columns are
busier and the balance that used to fall the right way stopped doing so. The
helper's own comment recorded an earlier round of the same fight ("shifting the
aim by half a card width… dropped a win into Lost"), which is the tell: half a
card width was a GUESS, and a guess drifts every time the board changes.

The fix is a formula, not a nudge. The grab offset is measurable, so the aim
places the card's left edge at `columnCentre − cardWidth/2` and puts the cursor
back at the same point inside the card that it grabbed. It is now correct for
any card width, any column width and any board.

**The lesson: when a test fights coordinates, find the thing the code actually
measures.** Two prior rounds tuned pixels against a collision strategy nobody
had looked up.

### The wall test learned a distinction

`mindoo-app.test.ts` asserted the merged shell never says "mindoo". ADR-075
opens one deliberate window, so blanket-forbidding the word would have meant
either weakening the test or refusing the founder's instruction. It now asserts
the two things separately: the ADDRESS wall stays absolute (nothing links to
`/mindoo` or posts to `/api/mindoo` — those log a B-Systems reader out), and the
BRAND is allow-listed to the single file ADR-075 names, with its reason, so a
third file cannot join quietly.



## Run 091 — 2026-09-03 — ADR-076: trimmed modules, and the window moved to ByteForce

- Scope: `module-sections.ts`; both module navs; the eight removed section pages;
  the foreign-card path moving from `BsCrmBoardBody` to `CrmBoardBody`;
  `InternalBoard` gaining the inert purple card; the read-only route re-aimed.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **56 files, 957 tests, all passing** |
| `npx next build` | clean |
| `npx playwright test e2e/mindoo.spec.ts` | **26 passed** (21 → 26) |
| `npx playwright test` (full) | **180 passed, 0 failed**, 2 skipped (the opt-in audit spec) |

### New coverage

Five cases, and two of them exist to catch the failure modes of a MOVE and a
SUBTRACTION rather than of a feature:

- the cards are on the ByteForce board, labelled, purple, with no grip and no
  actions, opening the read-only view;
- **and NOT on the B-Systems board** — the half of "move it" that rots quietly
  if nobody asserts it;
- a Negotiation lead sits in Sending Proposals **and says "Negotiation" on the
  card**;
- Mindoo's Accounting nav holds his seven and refuses the five removed ones by
  URL; the Vault the same;
- **B-Systems' own modules keep every section** — the trim is "for mindoo and
  only mindoo", and a subtraction table is exactly the shape that over-applies.

### The two failures, both my own locators

`getByRole("link", { name: "Roster" })` and `"P&L"` found nothing: the real
labels are **"Payroll Roster"** and **"Monthly P&L"**, and `Import` is
`"Import / Export"`. Guessed from the section paths instead of read from
`dict/accounting.ts`, which was two seconds away. Worth noting only because it
is the third time this session a label has been assumed rather than looked up —
the same root as the `assignableRoleLabels` crash, in a much cheaper place.

### One caveat, closed rather than hand-waved

The full run started BEFORE the last change of the session — swapping a literal
`#FFFFFF` in `.bcard-company` for `--color-company-mindoo-on`, added to all four
scopes. Same computed value in every scope, and `brand-tokens.test.ts` enforces
that the four declare the identical set, so the risk was nil. `mindoo.spec.ts`
was re-run against it anyway (26 passed): "nil" and "checked" are different
words, and the card's own colour is what that change touched.

### And one environment note

The first run died on `Timed out waiting 300000ms from config.webServer` — the
cold-`.next` trap already in IMPLEMENTATION. `npx next build` first, then
Playwright. It costs a minute and saves five.


## Run 092 — 2026-09-06 — ADR-077: riyals for Mindoo, and the ByteForce sub-service

- Scope: `CURRENCY_FOR`/`formatMoney` and the ~100 call sites moved onto it; the
  Mindoo-reachable sweep; two columns + migration; the sub-service service,
  endpoint and form; the pipeline-value change; the seed's missing proposals.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **58 files, 975 tests, all passing** |
| `npx next build` | clean; `/api/b-systems/company-leads/[leadId]/sub-service` registered |
| `npx playwright test e2e/mindoo.spec.ts` | **29 passed** (26 → 29) |
| `npx playwright test` (full) | **183 passed, 0 failed**, 2 skipped (the opt-in audit spec) |

### New coverage

- **`money-currency.test.ts` (10)** — the currency values, the fact that the
  same stored integer formats identically in both currencies (which is *why*
  there is no migration), and the SWEEP: no file a Mindoo account can reach may
  call `formatEGP`.
- **`foreign-sub-service.integration.test.ts` (8)** — the write, the 404 for a
  non-Mindoo proposal in both directions, replace-not-accumulate, clearing being
  distinct from zero, and four cases on what counts toward the owed figure
  (won/lost/archived excluded, newest proposal only, other brands ignored).
- **Three e2e** — Mindoo shows riyals and no pounds on three screens while the
  other two still show pounds; the admin attaches a sub-service and both halves
  read back in their own currencies on the page AND the card; Mindoo's own staff
  never see the ByteForce line and the endpoint refuses them.

### The one failure, and the two real gaps behind it

The sub-service e2e failed at the save. Neither cause was test noise:

1. **`Cairo Tech Park` is in Meeting Setting**, not Sending Proposals — I picked
   the wrong seeded lead from memory instead of reading the array.
2. **The Mindoo seed created no `Proposal` rows at all.** Its Sending Proposals
   and Negotiation leads had no proposal, so the board's estimated-value line
   was empty and there was genuinely nothing to annotate. That is a seed gap
   ADR-073 shipped and nothing had exercised until a feature needed to read one.

Fixing (2) surfaced a third thing worth more than either: with no proposal, the
form still offered an **Add** button whose endpoint answers *"this lead has no
proposal yet"*. That is the always-fails control this project shipped in ADR-073
and has now removed three times. It says so instead.

### A near miss the compiler could not catch

`getLeadDetail` orders every group `createdAt asc`, because the detail reads as
a HISTORY. I wrote `lead.proposals.at(0)` for "the latest proposal" — which is
the OLDEST. The admin would have annotated the lead's original quote while the
board showed its latest, with nothing on either screen saying they disagreed.
Caught by reading the service rather than by a test, and now `.at(-1)` with the
reason written beside it.



## Run 093 — 2026-09-06 — ADR-078: proposal edit, and the sub-price on both sides

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **58 files, 975 tests, all passing** |
| `npx next build` | clean; five new routes registered |
| `npx playwright test e2e/mindoo.spec.ts` | **32 passed** (29 → 32) |
| `npx playwright test` (full) | **186 passed, 0 failed**, 2 skipped (the opt-in audit spec) |

### Four new e2e cases

The sub-price set from Mindoo's side; that it is NOT offered on a B-Systems
lead; the admin editing a proposal and seeing the corrected figure in Mindoo's
own currency; and a non-admin getting **no editor at all** plus an API that
refuses one.

### Three failures, and all three were the test's fault in an instructive way

1. **An order dependency I created.** The Mindoo-side case asserted an "Add
   ByteForce service" button on Horizon Clinics — but the ByteForce-side case
   earlier in the same file had already annotated that lead, so the button read
   "Edit". These specs share one seeded database in file order, so a test that
   depends on an earlier test's writes **passes alone and lies in a suite**. Now
   on Red Sea Resorts, which nothing else touches.

2. **A locator that matched more than I meant.** `.card` filtered by the text
   `"Proposal"` also matches the lead's identity card, whose heading reads
   "Sending **Proposal**s". `getByRole("button", { name: "Edit", exact: true })`
   is unambiguous — and it has to be exact, because "Edit lead" and "Edit
   ByteForce service" are different buttons on the same page.

3. **An unnamed `.first()` card.** Clicking `[data-deal-card]`.first() on the
   B-Systems board did not navigate — whichever card the board happened to order
   first was not the one I imagined. Every other card click in this suite names
   its lead; this one now does too.

None of these was a product bug, and that is worth saying plainly: three
failures, three test defects. The pattern in all three is **assuming state
instead of establishing it** — which is the same root as the label guesses
earlier in this session, one layer up.

## Run 094 — 2026-09-26 — ADR-079: the ByteForce board's Add lead button

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **58 files, 975 tests, all passing** (unchanged — this is a UI door, not a rule) |
| `npx playwright test e2e/byteforce-board.spec.ts` | **3 passed** (2 → 3) |

### The one new case, and why it asserts twice

`ByteForce board: the head's Add lead form creates a lead that lands on the board`
fills the form from the board's own `page-head .page-actions` and then asserts
the card in the **New** column — twice, once with a named rep and once with the
picker left at Unassigned. Two assertions because they fail differently: a
missing rep option would pass the first and not the second, and a board query
that filtered on a rep (it does not) would pass the second and not the first.

It cleans up by ARCHIVING, reading the lead id off the card's own `a.bcard-name`
href, because ByteForce deliberately has no lead delete (ADR-043) and the id
appears nowhere else on the card.

### A local-environment note that cost a build

`@fontsource/montserrat` was in `package.json` and missing from `node_modules`,
so `next build` failed on four unresolved CSS imports in `src/app/(mindoo)/layout.tsx`
before a line of this work was touched. `npm install` fixed it, and the package
left the manifest entirely in Run 095 — it was Mindoo's text face and nothing
else used it. Worth recording because the failure named the Mindoo layout and
looked, for a minute, like something this session had broken.

---

## Run 095 — 2026-09-26 — ADR-080: Mindoo removed, code and data

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean at each of the three commits |
| `npx vitest run` | **54 files, 857 tests, all passing** (58/975 → 54/857) |
| `npx next build` | clean; **no `/mindoo` or `/api/mindoo` route in the manifest** |
| `npx playwright test` (full) | **160 passed, 0 failed**, 2 skipped (the opt-in audit spec) — `test-results/.last-run.json`: `"status": "passed"`, `failedTests: []` |

### Where the 118 vitest tests went

Four test FILES were deleted with the features they guarded, and the arithmetic
is worth writing down so a shrinking count never has to be explained twice:

| File | Tests | Why it cannot survive |
| --- | --- | --- |
| `src/lib/crm/mindoo-app.test.ts` | 27 | it read the `(mindoo)` route tree — every page's guard, every href, the proxy's admission. There is no tree. |
| `src/lib/services/mindoo-separation.integration.test.ts` | 41 | the two-way wall between two companies, one of which is gone. |
| `src/lib/money-currency.test.ts` | 12 | it failed if a Mindoo-reachable file called the EGP-only formatter. With one currency that is a contradiction, not a guard. |
| `src/lib/services/foreign-sub-service.integration.test.ts` | 18 | the ByteForce sub-price's three walls. |

The remaining 20 are cases inside surviving files that asserted Mindoo behaviour
(`company.test.ts`, `module-companies.test.ts`, `lead-address.test.ts`,
`bootstrap.integration.test.ts`, `brand-tokens.test.ts`, `users-create.integration.test.ts`).
**Several were not deleted but REPOINTED**, which is the interesting half: the
role `mindoo_staff` is now cast in as `"mindoo_staff" as Role` and asserted to
resolve to NOTHING — no company, no switch, `resolveCompany → none`,
`moduleCompaniesFor → []`, `canUseModule → false` — because a JWT minted before
this deploy still carries it. It also stays in the 128-subset property sweep, so
the "never returns a company the roles do not carry" property is still proved
against a role the build does not know. That is the shape of every stale session
after a role is removed, and it is a stronger test than the one it replaced.

### The new e2e, written entirely in negatives

`e2e/mindoo-removed.spec.ts` — 5 cases, and every assertion is an absence, which
is the only shape that can prove a removal:

1. **no `/mindoo` address serves an app** — five pages and three API routes, all
   404.
2. **the retired administrator cannot sign in, and nothing heals it back** — the
   credential refused on TWO consecutive attempts, because
   `ensureAdminExists()` runs on every attempt and would have recreated the
   account from the bootstrap table; plus `/api/health` no longer NAMING it,
   which is the only way to ask a deployment which administrators its build
   believes in.
3. **no purple cards, and one currency** — `[data-foreign-company]` and
   `.bcard-company` at count 0, no `SAR` anywhere in the body, `EGP` present,
   and ByteForce's own cards still visible (a board rendering nothing would pass
   the first three).
4. **nothing survives a search** — the seeded Mindoo lead names on both boards,
   the retired accounts in the Users table, and the word "Mindoo" anywhere in
   Accounting or the Vault; each paired with a positive control so an empty page
   cannot pass.
5. **the ADR-078 half that stays** — a proposal edited in place, the field
   labelled `(EGP)`, the saved figure shown, and "ByteForce share of this deal"
   at count 0. This is the case that keeps the two halves of ADR-078 separated.

### THE PURGE, proved on a throwaway database

Never `.pgdata/dev` and never the e2e instance: a fresh embedded Postgres on its
own port with its own data dir, deleted afterwards. Migrated to the **PRE-purge**
schema, seeded with the real ByteForce + B-Systems demo data, then loaded with a
Mindoo dataset built to hit every hazard the migration is ordered for — a won
chain down to a statement and both of its attachments, a cross-company
notification (a Mindoo lead in the B-Systems admin's bell), an untagged vault
employee and task, a `bfValue` annotation, and **a To-Do mark a Mindoo account
left on a B-SYSTEMS follow-up**.

| Assertion | Result |
| --- | --- |
| Mindoo rows identified before, across 41 distinct identifiers | **90** |
| …reaching zero after | **41 of 41** |
| by-company tables whose loss exceeded their own Mindoo count | **0** |
| the B-Systems follow-up a Mindoo account had ticked | **survived** |
| the untagged vault employee + task (`company IS NULL`) | **survived** |
| `Proposal.bfService` / `bfValue` columns remaining | **0** |
| orphan probes (dangling FK / bare-id, 11 of them) | **none worse than before** |
| whole migration re-run on a fresh connection | **succeeded, changed nothing** |

The arithmetic on the suite total is worth recording, because a SHRINKING pass
count is the one number a removal makes look like a regression: 186 before, minus
`e2e/mindoo.spec.ts`'s 32, plus 1 new ByteForce-board case and 5 new removal
cases = **160**, exactly what ran.

The exact per-table before/after table is the harness's own output; the shape is
`Lead 25 → 17`, `SalesRep 5 → 4`, `VaultEmployee 2 → 1`, `VaultTask 2 → 1`, each
loss exactly equal to that table's Mindoo count, and `PartnerProspect 15 → 15`,
`Partner 1 → 1`, `PortalRep 2 → 2` untouched.

### The one real defect the proof found, and it was in the harness

The harness held the purge migration back by renaming its folder to
`…_purge_mindoo.hold` **inside `prisma/migrations`** — and Prisma reads every
subdirectory there as a migration, so it applied anyway. The first run therefore
purged BEFORE inserting the fixture, and announced itself only as
`column "bfService" of relation "Proposal" does not exist` four steps later. A
migration held aside must be moved OUT of the tree. IMPLEMENTATION §11.

Worth naming because the same mistake in the other direction is much worse: a
folder left in `prisma/migrations` with a `migration.sql` in it **will run on
production**, whatever it is called. There is no such thing as an unapplied
migration file sitting in that directory.

## Run 096 — 2026-09-26 — ADR-081: the daily report, its index, and the plan that was not a Seq Scan

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean at each of the three commits |
| `npx vitest run` | **57 files, 951 tests, all passing** (54/857 → 57/951) |
| `npx next build` | clean; `/b-systems/daily-report` in the manifest |
| `npx playwright test` (FULL) | **172 passed, 0 failed**, 2 skipped (the opt-in audit spec) — `test-results/.last-run.json`: `"status": "passed"`, `failedTests: []` |

Playwright ran on a **temporary copy of the config** on a verified-free port
(3277 — 3100 may be another workstream's, and nothing of anyone else's was
touched); the copy was deleted afterwards.

- Cases: 951 vitest + 172 e2e passed / 0 failed / 2 skipped.
- Failures: one test defect, found and fixed inside this round — see "the failure
  a tailed run hid" below; it was a defect in a test written this session, never in
  shipped behaviour, so it carries no BUG id. One SHIPPED defect was found by the
  work and fixed with it: **BUG-020** — the company switch bounced you from the
  Calendar to the dashboard, because `SHARED_PATHS` lived inside a client component
  and had never been given the Calendar.
- SPEC coverage touched: §5.6 (the activity log read by ACTOR for the first
  time), §10 rows T-0…T-9 / B-1 / B-4 / B-6 / B-7 / B-9 and the same-stage
  records FU-AGAIN / NEG-DUE / MTG-RESCHEDULE (each phrased and asserted), §3
  (the scope wall re-proved through a new read path), §2 (Cairo days, twelve-hour
  display).
- Verdict: **PASS.**

### The 94 new vitest tests

| File | Tests | What it pins |
| --- | --- | --- |
| `src/lib/services/daily-report.integration.test.ts` | 31 | the projection: the three-day shape, the count, the inventory, both walls, cross-company, the two DST days, impersonation |
| `src/lib/i18n/daily-report-phrases.test.ts` | 45 | every trigger the product can stamp on a lead resolves to a SPECIFIC phrase in EN **and** AR; an unknown one still yields a countable phrase rather than a crash |
| `src/lib/crm/switch-target.test.ts` | 5 | the company switch's shared-path list, which had never had a test |
| `src/lib/datetime.test.ts` (existing file) | +11 | `nextCairoDate`, `cairoDayWindowFor`, `cairoDatesBack`, and that three windows TILE across both transitions |
| `src/lib/crm/page-company-guards.test.ts` (existing file) | +2 | the ADR-067 directory sweep, which parameterises over the route directory TWICE — so the new `daily-report/page.tsx` adds two cases to it for free |

**The three rows above were RECOUNTED in Run 097** from vitest's own per-file
reporter rather than from the diff: switch-target was logged as 6 and is 5,
datetime as +12 and is +11 (32 → 43), and the directory-sweep row was missing
altogether. 31 + 45 + 5 + 11 + 2 = **94**, so the round's headline and the 951
total were right and only the attribution was wrong — which is worth correcting in
a log whose whole method is that the numbers are measured.

Four properties are worth naming because they are the ones that would have
shipped a wrong number:

1. **`leadCount === new Set(rows.map(r => r.entityId)).size`, per day**, asserted
   against the database rows rather than against the service's own output — so
   the test cannot agree with the bug.
2. **Every scope case seeds a COLLEAGUE's action on the SAME lead in the SAME
   window FIRST.** A suite that seeded only the viewer's rows would pass against
   a service with no actor predicate at all.
3. **A stage move off a no-answer-flagged card** writes TWO log rows in one
   transaction with the identical instant. Asserted as ONE lead with TWO lines.
4. **A database whose only history is seeded** (`actorId: null`, `"Seed"`) returns
   three zero days for every account — which is what proves the actor predicate
   is real, and is also the state the demo database is genuinely in.

### The 12 new e2e cases

Distinct-leads-not-actions (as a delta, plus `headline === the rows beneath it`),
the link into each company's own lead screen, the cross-company span and the
switch keeping the path, "it is HIS report" in both directions across two browser
contexts, **a lead DELETED after being worked on** — still counted, no link, its
name nowhere on the page, both interactions still listed — exactly three days and
no control to a fourth, the empty day, the never-acted account, the data-entry
bounce, the ByteForce-only account being refused `?company=bsystems`, the Arabic
pass (day headings translated, an interaction pill translated, ص/م with Latin
digits, no `AM`/`PM` anywhere, and direction measured from bounding boxes rather
than trusted), and four widths from 320px in both languages and both companies.

The deleted-lead case earns its place because it is the only one that exercises
the REDACTION branch through the real page rather than through the service: a
deleted lead always leaves its history behind (no FK on `entityId`), so that
branch is what stands between the founder and a 404 on his own report.

`/b-systems/daily-report` was also added to both role lists in
`e2e/qa-sweep.spec.ts` (six widths, zero console errors, ≤1px horizontal overflow)
and their timeout budgets raised with the path count. `e2e/company-switch.spec.ts`
moved from 6 ByteForce nav links to 7.

### THE FAILURE A TAILED RUN HID — the reason the rule exists

The new spec **passed alone and failed in the full suite**, and the tail of that
run looked green because the failure scrolled past above it. Only
`test-results/.last-run.json` said `"status": "failed"`.

The assertion was `await expect(tileValues(page).first()).toHaveText("2")`. In the
full suite the founder has already acted on other leads today — the whole suite
shares one seeded database and TEN specs sign in as him before this
one — so the headline read **7**. The test was an assertion about test ORDER
dressed up as an assertion about the feature.

Rewritten to read the headline FIRST and assert the **delta**: six actions on two
new leads must move it by exactly two, and the headline must equal the number of
lead rows beneath it. Both are order-independent, and the second is the actual
invariant ("a lead touched five times is one lead").

Worth writing down twice: **a suite piped through `tail` is not a result.** This
is the second time in two sessions that reading `.last-run.json` was the only
thing that told the truth.

### AND A SECOND THING THE FULL SUITE FOUND — a real ordering defect

The deleted-lead case then failed on a property nothing in the unit suite was
looking at: it expected the just-deleted lead to be the FIRST row of today (it was
the most recent thing that happened), and got a different lead.

Cause: rows sort "the company you are switched to first, then most recent first",
and a REDACTED row has no company. The comparator compared brands directly, so an
unknown company ranked LAST — pushing every deleted or reassigned lead to the
bottom of the day however recently it had been worked, which reads as though the
report had lost track of it.

Fixed by ranking a null brand **as if it were the company being looked at**, so
redaction changes what a row says and never where it sits. Pinned by a new
integration case that asserts it under BOTH company labels. (The tempting
alternative — "only reorder when both brands are known" — would make the
comparator intransitive; see IMPLEMENTATION §ADR-081.)

Both of this round's defects were found by running the suite the founder's way:
everything, in order, in one database. Neither was reachable by the new spec alone,
and the second one was caught by an e2e asserting a POSITION ("the thing you just
did is the first row") — a property no unit test in the suite was looking at.

### THE INDEX, PROVED ON A THROWAWAY DATABASE

Never `.pgdata/dev`, never the vitest instance (5434) and never the e2e one: a
fresh embedded PostgreSQL 18.4 cluster on port 5777 with its own data dir, stopped
and **deleted** at the end. Migrated with `prisma migrate deploy`, seeded with
BOTH companies' demo data, then loaded to **200,078** `ActivityLog` rows — 40
other actors, one in a thousand of the bulk rows this actor's, plus 60 rows that
are genuinely his inside the window — and `ANALYZE`d.

| Assertion | Result |
| --- | --- |
| `prisma migrate deploy` (first run) | applied `20260926170000_activity_log_actor_index` |
| `prisma migrate deploy` (second run) | **"No pending migrations to apply."** |
| the migration's single statement, run twice by hand (the boot retry) | **1 copy of the index**, no error |
| `ActivityLog` index set identical across both deploys | **true** |
| `ActivityLog` columns byte-identical across both deploys | **true** (id, entityType, entityId, actorId, actorLabel, action, fromStage, toStage, trigger, createdAt) |
| indexes on the table afterwards | `ActivityLog_pkey`, `ActivityLog_entityType_entityId_createdAt_idx`, `ActivityLog_actorId_createdAt_idx` — three, no duplicates |

### BOTH QUERY PLANS, and the estimate they corrected

The query is the report's own: `actorId = $1 AND entityType = 'lead' AND createdAt
∈ [3 days)`, ordered by `createdAt DESC`.

**WITH the index (as shipped):**

```
Sort  (cost=31.80..31.81 rows=6) (actual time=0.178..0.183 rows=64)
  Sort Key: "createdAt" DESC
  Buffers: shared hit=12
  ->  Bitmap Heap Scan on "ActivityLog"  (cost=4.52..31.72 rows=6) (actual rows=64)
        Recheck Cond: (("actorId" = $1) AND ("createdAt" >= …) AND ("createdAt" < …))
        Filter: ("entityType" = 'lead'::text)
        Heap Blocks: exact=6
        ->  Bitmap Index Scan on "ActivityLog_actorId_createdAt_idx"  (cost=0.00..4.52)
              Index Cond: (("actorId" = $1) AND ("createdAt" >= …) AND ("createdAt" < …))
Execution Time: 0.226 ms
```

**WITHOUT it** (the same query with the index dropped):

```
Sort  (cost=3683.87..3683.89 rows=5) (actual time=2.453..2.460 rows=64)
  Buffers: shared hit=180
  ->  Bitmap Heap Scan on "ActivityLog"  (cost=269.92..3683.82 rows=5) (actual rows=64)
        Recheck Cond: (("entityType" = 'lead') AND ("createdAt" >= …) AND ("createdAt" < …))
        Filter: ("actorId" = $1)
        Rows Removed by Filter: 3709
        Heap Blocks: exact=69
        ->  Bitmap Index Scan on "ActivityLog_entityType_entityId_createdAt_idx"  (cost=0.00..269.92)
              Index Cond: (("entityType" = 'lead') AND ("createdAt" >= …) AND ("createdAt" < …))
              Index Searches: 18
Execution Time: 2.502 ms
```

**117× the planner cost, 15× the buffers, 11× the measured time** — and the
estimate this work began from was wrong in an interesting way. It predicted a
`Seq Scan`; PostgreSQL 18 instead **skip-scans the leading column of the existing
composite index**, so the pre-index plan reads every lead row the WHOLE COMPANY
wrote in the window (3,773) and discards 3,709 of them to return 64.

That is the worse of the two failure modes, because its cost grows with everybody
ELSE's activity rather than with the reader's own day, and it looks perfectly fine
on a small table. `ActivityLog` is the busiest write table in the product — every
stage move, comment, WhatsApp press and didn't-answer tap in both companies writes
a row — so this is exactly the query that would have got slower for the life of
the system. The migration header now quotes the plan that was MEASURED rather than
the one that was expected.

Rejected alternative, recorded: `(actorId, entityType, createdAt)`. It would make
`entityType` an index condition rather than a free filter, which buys nothing at
this cardinality, and it cannot answer "everything this person did".

## Run 097 — 2026-09-26 — ADR-081 under review, and the WHOLE-SYSTEM gate before the push

Founder: *"finish everything up and make sure that there is nothing broken — it is
the entire system — and then push for production."* So this round is not the new
screen's round: it is the product's. Sixteen review findings (several the same
defect reported more than once) were each checked against the code before being
accepted or refused, and then every gate was run from scratch.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean (before and after the fixes) |
| `npx vitest run` (FULL) | **57 files, 956 tests, all passing** (57/951 → 57/956) |
| `npm run build` | clean; **156 source routes, all 156 in the manifest**, `/b-systems/daily-report` among them |
| `npx playwright test` (FULL) | **173 passed, 0 failed**, 2 skipped (the opt-in audit spec) — `test-results/.last-run.json`: `"status": "passed"`, `failedTests: []` |
| migration re-proof, throwaway cluster | 25 migrations from VIRGIN → *"All migrations have been successfully applied"*; second `deploy` → *"No pending migrations to apply."*; statement replayed twice; `migrate status` up to date; `migrate diff --exit-code` → **"No difference detected"** |
| `/brand-audit` over the change set | **PASS** |

- Cases: 956 vitest + 173 e2e passed / 0 failed / 2 skipped.
- Failures: none in the final run. Two test defects were found and fixed inside
  this round, both in tests written last session (no BUG id — nothing shipped was
  wrong): the autumn-fold case never crossed the fold, and the phrase inventory
  carried T-6 as a row shape the product never writes. One SHIPPED-code wording
  defect and four UI defects were found by the review and fixed here, all in the
  daily report, **none of which had ever deployed** — so none carries a BUG id,
  following Run 096's own precedent for the redaction-sort defect it caught the same
  way ("caught before it ever deployed"). BUG-020 has an id because it had been live
  for a month.
- SPEC coverage touched: §10 (the attended-meeting rows T-6 / B-7 / B-9 re-read
  through the report's phrasing), §2 (Cairo days — the real repeated hour), §15
  Global DoD (no horizontal overflow, 44px targets).
- Verdict: **PASS.**

### The route list, checked rather than glanced at

`npm run build` prints the manifest; a manifest that silently LOST a route is the
failure this step exists for, so the list was cross-checked against the source
tree instead of read: every `page.tsx` / `route.ts` under `src/app`, with route
groups stripped, is **156 distinct routes, and all 156 are in the build**. The
seven extras the build reports are Next's own (`/_not-found`,
`/manifest.webmanifest`, `apple-icon.png` and four generated `icon-*.svg`).

### THE REVIEW, finding by finding

**Accepted and fixed — shipped code (5).**

1. **"Moved automatically" was claiming the engine did HIS work.** The attended
   branch of `meeting_outcome` returns `auto: true` (the card moves with no
   next-action click), so `applyLeadEvent` writes `action: "auto_transfer"` — but
   the DESTINATION comes out of the outcome form the user filled in. The report
   therefore read "Moved automatically to Sending Proposals" for a move he made,
   and for T-6 the honest wording was **unreachable**, since `triggerForAction`
   never returns T-6 and the attended branch is its only source; an attended-meeting
   win read "Moved automatically to Won" while the same win by the next-action path
   read "Moved to Won". The three user-chosen triggers (T-6, B-7, B-9) now read as
   plain moves; T-5 / B-6 keep the automatic wording, because nobody chose their
   destination. The inventory had T-6 as a `stage_change`, which is why 45 passing
   completeness cases never saw it — it now carries the real `auto_transfer`
   shapes, B-9's included, plus a case that asserts both wordings.
2. **The impersonation marker was claimed for the whole product and exists in one
   writer.** `(via …)` is built only by `addLeadComment`; every other lead writer
   stamps `label: user.name`, which under impersonation is the impersonated
   person's own name. Worse, the screen decided whether to print the label by
   comparing it to the reader's CURRENT name — and `actorLabel` is history while a
   rename is allowed, so one rename would have printed a person's OWN old name on
   every row of his last three days, in the slot reserved for somebody else's work.
   The label is now shown only when it really is an impersonation label
   (`isViaLabel`), ADR-081 and IMPLEMENTATION §5 say exactly what that covers, and
   "mark impersonated work everywhere" is founder item 6.
3. **One long unbroken lead name pushed the page sideways at 390px.** A lead name
   is free text to 200 characters, and the name was a flex item with no `min-w-0`,
   so it could not shrink below its min-content width: measured at **110px of
   horizontal overflow** for a 64-character token, against the Global DoD property
   this screen's own width sweep exists to hold. Both guards were blind to it
   because every seeded name has spaces in it. Fixed with `min-w-0 wrap-anywhere`
   (what `.bcard-name` already does), and the 390px case now measures a 64-char and
   a 200-char token as well as the seeded names.
4. **The fold broke the timeline it borrowed.** `.tl-*`'s rail and live dot are
   POSITIONAL rules over an `<ol>`, and a busy lead's day is split across two — so
   line three lost its rail (a gap in the middle of the day) and line four wore a
   second "this is the newest" dot. Two scoped rules (`.tl-list--head` /
   `.tl-list--tail`) put both facts back, and a new e2e reads the computed rail and
   dot of all five lines rather than trusting them.
5. **The "+N more" control was not a thumb target, and its triangle was still
   drawn.** `[&::-webkit-details-marker]:hidden` is a no-op in Chromium (which draws
   the marker through `::marker` on `display: list-item`) and in Firefox (which never
   supported it); `list-none` is what removes it, and the WebKit selector stays as
   the Safari fallback. The control measured **34.75px** against the house 44px rule
   — under a comment that cited the rule while the assertion said 24. Now `min-h-11`,
   and the e2e asserts 44 and that the marker box is gone.

**Accepted and fixed — the record, not the code (3).**

6. **Two lead-scoped writes keep no log row, and ADR-081's inventory called itself
   complete.** `setTodoDone` (ticking a To-Do task Done) and `setMeetingAttendees`
   (a meeting's "also blocks" set) both sit behind `requireLeadAccess` and write no
   `ActivityLog` row, so neither can reach a projection over that table. Verified by
   sweeping every file that calls `requireLeadAccess`: those two are the only
   mutators in the product without a log write (`calendar.ts` and `todo.ts` are
   read-only). Both are now named in ADR-081 §4 as **deliberate exclusions with
   their reasons** — the tick is keyed to the RECORD rather than a lead (ADR-062),
   it is what the To-Do's own Done section already shows, and **unchecking DELETES
   it**, so it is rewritable state that a report about what happened must not be
   built on; the attendee set is a statement about whose TIME a meeting occupies
   (ADR-071). The consequence is written down rather than hidden, in the ADR, in
   `daily-report.ts` and in `todo-done.ts`'s own header: **a rep who ticks his due
   follow-ups and records nothing else reads "Leads touched: 0".** Whether that
   should count is a product question about what "an action on a lead" means, so it
   is founder item 5 beside the post-win money admin, and the change if he says yes
   is a real log row (a new `LOG_ACTIONS` verb, and new lines on every lead's
   History timeline) rather than a second source on the report's side.
7. **The autumn-fold case never crossed the fold.** Egypt leaves DST at 21:00Z, so
   2026-10-29 23:30 Cairo happens twice — at 20:30Z (EEST) and 21:30Z (EET). The
   case seeded 19:30Z and 20:30Z, which are 22:30 and 23:30 and both EEST: it was
   re-asserting the late-evening case above it, under a title and a comment that
   named the wrong wall-clock times. Now the genuinely repeated pair. (The
   helper-level case in `datetime.test.ts` always had it right, using
   `fold.end - 90min` / `fold.end - 30min`, which is why the property was covered
   and the projection's own path was not.)
8. **Run 096's per-file table had two wrong rows and omitted a third.** Recounted
   from vitest's per-file reporter rather than from the diff: switch-target is 5
   (logged 6), `datetime.test.ts` is +11 (logged +12; 32 → 43 measured by running
   the pre-change file), and the ADR-067 directory sweep in
   `page-company-guards.test.ts` gains +2 for free, which the table never named.
   Corrected in place, with the recount noted there.

**Refused, with the reason (1).**

9. *"`daily-report-phrases.test.ts` is 46 cases, so the round's 94 and 951 are each
   one high."* **No — it is 45, and the miscount is in the finding.** It counted the
   inventory with `grep -c "{ why:"`, which also matches the array's own TYPE
   ANNOTATION (`Array<{ why: string; row: InteractionRow }>`, line 48): 37 entries,
   not 38, plus 8 plain `it` blocks = 45, which is what vitest's verbose reporter
   lists. So 31 + 45 + 5 + 11 + 2 = **94** and the suite total of **951** were both
   exactly right. The two per-file rows in the same finding WERE wrong and are fixed
   above; the totals were not. (The same grep is why this table is now written from
   the reporter rather than from a pattern.)

### The counts, per file, measured not derived

| File | Run 096 | Run 097 | Why it moved |
| --- | --- | --- | --- |
| `src/lib/services/daily-report.integration.test.ts` | 31 | **33** | +1 a stage move under impersonation carries the impersonated name ALONE, +1 `isViaLabel` refuses a bare mismatch (the rename case) |
| `src/lib/i18n/daily-report-phrases.test.ts` | 45 | **48** | +2 inventory rows (B-7 and B-9 attended, the real `auto_transfer` shapes), +1 "a move HE chose the destination for is not claimed as the engine's" |
| `e2e/daily-report.spec.ts` | 12 | **13** | +1 "a busy lead's timeline survives the fold as ONE timeline" |
| Playwright suite | 172 passed / 2 skipped | **173 passed / 2 skipped** | the same +1 |
| suite | 57 files / 951 | **57 files / 956** | |

### Brand audit over the change set — PASS
| File | Line | Finding | Rule ref | Severity |
| --- | --- | --- | --- | --- |
| — | — | none | — | — |
- **Hardcoded values:** no hex and no `font-family` in any changed file. The two
  standing out-of-scope hits are untouched and unchanged
  (`app/api/files/[id]/route.ts`'s standalone download page,
  `app/manifest.ts`'s PWA colours).
- **Tokens:** no new token. The two new CSS rules spend `--color-border` only,
  which the rules above them already spend — declared in
  `branding/byteforce/tokens.css`, `branding/b-systems/tokens.css` and
  `src/themes/neutral.css`, so nothing can be missing from a scope. The new Tailwind
  utilities (`wrap-anywhere`, `min-h-11`, `list-none`, `min-w-0`) were confirmed
  present in the built CSS rather than assumed.
- **i18n:** **not one existing English string changed** (the dict diff touches
  comments, a `Set` and a ternary — no `en:` or `ar:` value), and no key was added,
  so no new Arabic was owed. The two `→` characters in the change set are both in a
  comment and a test label, never in a `Msg`.
- **RTL:** no physical left/right property added; the new classes are logical or
  axis-free.
- **Emoji:** none (swept by code point, not by eye).

### The deploy, verified — not assumed

The chunk names on `https://crm.byteforceinc.com/login` were recorded BEFORE the
push (9 of them, `0p49ned6xijhl.js` among them) and then polled every 25s. On the
17th poll they had changed — `0p49ned6xijhl.js` out, `3imoe4cmqx5t3.js` in, the
other eight identical, which is exactly the shape of a rebuild of the same app —
and `GET /api/health` answered:

```
ok: true | schemaCurrent: true | pendingMigrations: []
db: { reachable: true, error: null }
```

**The empty list IS the migration proof.** `unappliedMigrations()` reads the
DEPLOYED container's own `prisma/migrations` directory and subtracts
`_prisma_migrations` (ADR-057's fix, after a data-only migration once hid behind a
column probe). The deployed bundle is these three commits and nothing else, so its
migrations directory now contains `20260926170000_activity_log_actor_index`, and an
empty pending list means **that index exists in the production database**.

Unauthenticated smoke, all from a cold client:

| URL | Result |
| --- | --- |
| `/login` | 200, `<title>Sign in — ByteForce × B-Systems Sales Platform</title>`, the real form (Email or phone / Password / Sign in) |
| `/` | 307 → `/login` |
| `/portal` | 200, `<title>B-Systems Partnership Programme</title>` |
| `/b-systems/daily-report?company=bsystems` | 307 → `/login` |
| `/b-systems/todo`, `/b-systems/calendar` | 307 → `/login` |
| `/api/health` | 200, `ok: true` |

**Stated honestly rather than dressed up: the NEW TAB cannot be clicked from
outside.** The middleware redirects every unauthenticated CRM address to `/login`,
including one that does not exist, so a 307 proves the address is guarded and does
NOT by itself prove the page shipped. What does: the bundle changed after a push
containing only these commits, nothing 500s, the schema is current, and the suite
that clicked the tab 13 different ways ran against this exact tree. Signing in on
production would need the founder's own password, which was not guessed.

**The uploads section of `/api/health`, verbatim** (a STANDING issue, unchanged by
this deploy and unrelated to it — recorded here so it is not read as new):

```json
{
  "dir": "/app/uploads",
  "persistentDirConfigured": false,
  "writable": true,
  "attachments": 9,
  "missingFiles": 9,
  "missingSample": [
    "5b32ff484b8d40618fc9deefa49e4c5d.pdf",
    "c46f4394c8504e7ba1162423d1e09365.pdf",
    "0a854cb47a0e48d59cfdd481e50b66fe.pdf",
    "80005c0872554124ae49e3553d5aeb38.pdf",
    "77e604868be44f2cae7e83ac916bb196.pdf"
  ]
}
```

and the two hints it prints beside them, also verbatim:

- 9 uploaded file(s) referenced in the database are MISSING from /app/uploads — they were lost when the container was redeployed. Attach a persistent volume, set UPLOADS_DIR to its path, then re-upload the files (statements have a Re-upload proof button) or import a backup that contains them.
- UPLOADS_DIR is not set — uploads live INSIDE the container and every redeploy deletes them. Attach a persistent volume (e.g. mount it at /data/uploads) and set UPLOADS_DIR to that path.

Nine attachments referenced by the database have no file behind them and **every
redeploy — including this one — deletes whatever was uploaded since the last one**,
because the container has no persistent volume. It is a hosting change (mount a
volume, set `UPLOADS_DIR`), not a code change, and it is the one thing on this
health check that is not green.

## Run 098 — 2026-10-05 — ADR-082: the follow-up flow, five ways

Five founder changes in one batch (ADR-082). Four came in one message about the
follow-up flow; the fifth was a bug report with his own fix attached. Every gate
run on the FINAL tree, after the brand audit and after the eleven e2e corrections
— not on the tree each commit was written against.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean at each of the seven commits, and on the final tree |
| `npx vitest run` (FULL) | **59 files, 1006 tests, all passing** (57/956 → 59/1006) |
| `npm run build` | **clean** — "Compiled successfully", 48/48 static pages generated; the 6 Turbopack warnings are the pre-existing `storage` regex ones, unchanged by this batch |
| `npx playwright test` (FULL) | **191 passed, 0 failed**, 2 skipped (the opt-in `audit` spec) in 19.4m — `test-results/.last-run.json`: `"status": "passed"`, `failedTests: []` |
| `/brand-audit` over the change set | **PASS**, with two findings fixed in the batch (see below) |
| three-scope token sweep (scripted, scope-first) | **PASS** — 52 stage tokens, identical in all three `[data-brand]` scopes; the 4-token fallen-behind family present in each; 100 semantic tokens identical between the two brands; `[data-stage-key="fallen-behind"]` bound; the `@theme` bridge complete; no raw hex outside `branding/` + `src/themes/` |

Playwright ran on a **temporary copy of the config** on a verified-free port
(3187 — 3100 may be another workstream's, and nothing of anyone else's was
touched); the copy was deleted afterwards. No migration re-proof row in this
table, and that is the point: **this batch ships no schema change at all** —
`prisma/schema.prisma` is untouched, so there is nothing to replay.

- Cases: 1006 vitest + 191 e2e passed / 0 failed / 2 skipped.
- Failures: **none in the final run.** Eleven e2e specs failed in the first full
  run and all eleven were TEST defects, not shipped behaviour — see "the eleven"
  below. None carries a BUG id: nine were in tests written or touched this
  session, and the two that were not (the daily report's interaction count) were
  right about the old behaviour and had to be raised to the new, which is a test
  following a deliberate change rather than a bug.
- SPEC coverage touched: **§10.1 gains T-11 (postpone carries no fields) and
  T-12 (the auto-logged next follow-up)** — both normative, both implemented and
  tested. §10.1 T-1/T-5 (the follow-up group and its contexts, now inherited by
  the auto-log), §5.6/T-10 (a record creation writes its own log row — the new
  `FU-AUTO` trigger), §5.2 (`PostponeInfo` accumulates — it now simply stops),
  §2 (Cairo days and the DST transitions), §4 (the three-scope token law), §6.2
  (the follow-up field group loses its Owner input and renames one label).
- Verdict: **PASS.**

### The 50 new vitest tests (57/956 → 59/1006)

| File | Tests | What it pins |
| --- | --- | --- |
| `src/lib/services/auto-follow-up.integration.test.ts` | **26** (new) | the gate's one positive and three negatives, what the row inherits, the repeat across days, that it cannot pile up, five racing presses, the log row, the four undo properties, the To-Do/daily-report projections, and all four 2026 Egypt DST transition days plus a 23:30-Cairo press |
| `src/lib/crm/fallen-behind.test.ts` | **16** (new) | the day boundary (today is NOT behind, at every hour of it), Cairo-vs-UTC, a null and an unparseable instant, that only the follow-up stage splits, the column order, the funnel getting nothing, that the id is not a stage in any pipeline, and that `stageKey` does not fall through to Lost |
| `src/lib/services/postpone.integration.test.ts` | 12 (10 → 12, **+2**) | rewritten to the new truth: the formless park by action AND by drag, the old payload accepted-and-ignored, a legacy reason still read back, the schema that survives, and the formless park still being undoable |
| `src/lib/services/follow-up-time.integration.test.ts` | 11 (9 → 11, **+2**) | the owner columns: still accepted on the wire and stored, and `null` on a follow-up recorded the way the product records it now |
| `src/lib/i18n/daily-report-phrases.test.ts` | 50 (48 → 50, **+2**) | `FU-AUTO` in the inventory, and that its phrase is NOT the one for a follow-up he logged himself |
| `src/lib/pipeline-engine/transition.test.ts` | 53 (52 → 53, **+1**) | every postpone case inverted to `requiredGroup === null`, plus the new dead-end sweep: every destination of every non-terminal stage on both internal pipelines must open a group some board form renders |
| `src/lib/brand-tokens.test.ts` | 15 (14 → 15, **+1**) | the fallen-behind family in all three scopes, identically valued |

26 + 16 + 2 + 2 + 2 + 1 + 1 = **50**, and 956 + 50 = 1006 — the headline the
reporter printed. The five per-file baselines were taken with
`git show <baseline>:<path>` and counted declaration-by-declaration (the
`it.each` inventories by their array rows), because the attribution is the part
this log has got wrong before (Run 096, corrected in Run 097).

### The eleven e2e failures, and what each one actually was

None was shipped behaviour. They are grouped by cause, because the grouping is
the finding.

**FOUR were the drag, and they are the real consequence of inserting a column.**
`board-touch` (grip drag on touch), `fallen-behind` (dragged OUT), `postpone` (the
B-Systems board drop). Inserting "Fallen behind" before Following Up moves every
column to its right, and three different mechanisms broke:

1. dnd-kit scores a drop on the **dragged card's rect**, not the pointer; the grip
   sits at the card's inline-start edge, so aiming the POINTER at a column centre
   leaves the CARD straddling the previous column. Survivable while the left
   neighbour was New (formless, commits); not survivable once it became a column
   that REFUSES drops — the symptom is "no modal and a toast", which reads as the
   feature being broken. Fixed by compensating for the grip-to-card-centre offset,
   which `prospect-pipeline.spec.ts` had already solved for seven columns.
2. Nine 218px columns is ~2100px, past the default 1280 viewport, and
   `scrollIntoViewIfNeeded` cannot rescue it: scrolling the COLUMN in scrolls the
   CARD out. The two whole-board cases now run at 2300px wide.
3. The TOUCH helper relied on one hover at the screen edge auto-scrolling the
   target in. One more column means one hover is not far enough, and the clamped
   drop landed on the new neighbour. It now holds at the edge in a loop until the
   target's aim point is inside the visible strip.

**THREE asked to see the postpone REASON** (`postpone`: the lead page, the round
trip, the legacy row). That reason is exactly what no longer exists, so the
assertions were inverted: the lead really is parked (its stage chip) and NO reason
row was written. The legacy-row render moved to the integration test, because no
API writes `PostponeInfo` any more — which is the point, and is stated in the spec
rather than worked around.

**TWO were the daily report, and this pair is the most valuable of the eleven.**
Lead A's follow-up is dated TODAY and the spec then presses "didn't answer", so
the press now writes a second log row: six interactions on one lead where there
were five. **The headline — DISTINCT LEADS — did not move**, which is precisely
the property ADR-082 claims and the one the founder asked for twice. So the
assertion was RAISED to six with the new line named ("Next follow-up logged
automatically"), not relaxed; and the sibling fold case had its `5` turned into a
named `LINES` constant so the two can never disagree again.

**TWO were my own slips.** A follow-up date made relative without updating the day
the assertion names, and a ByteForce lead opened at the B-Systems address
(ADR-074's `LEAD_ADDRESS` table puts the two companies' lead screens at different
paths).

**And one spec was rewritten rather than trimmed.** `follow-up-today` proved the
Today chip by creating an OVERDUE card and asserting the chip hid it — a card that
is not in that column any more. Deleting it would have been quicker and would have
removed the only coverage of the thing the ADR is about. It now proves the filter
with a LATER card (the card the chip really hides) and the overdue card keeps an
assertion of its own, in the column it now belongs to.

### Four properties worth naming, because each one would have shipped wrong

1. **UNDO AND THE PHANTOM FOLLOW-UP.** The press was already undoable and its
   payload already restored the flag and the tally; it now also carries the
   created row's id, and the inverse runs the same `deleteCreated` the stage-event
   inverse uses. Three cases pin what the obvious implementation gets wrong:
   undoing the FOURTH of four presses deletes ITS row and no earlier one (which is
   why the payload carries ids and not a date predicate); an entry written BEFORE
   this deploy still undoes (the field is optional, `deleteCreated` defaults to
   `[]`, proved by rewriting a live entry into the old shape); and the FINGERPRINT
   still matches, because creating a child row does not touch the lead row — if it
   had not, every one of these presses would have become quietly un-undoable.
2. **THE ORDER OF WRITES IS THE CONCURRENCY ANSWER.** The auto-log sits AFTER the
   tally update, which takes the lead's row lock, so a racing press blocks,
   resumes, re-reads the committed follow-up and declines to add a second. Written
   the other way round both presses would write a row for tomorrow. The code looks
   identical either way, so it is pinned with five genuinely overlapping
   transactions against the real Postgres.
3. **THE GATE IS AN EQUALITY, NOT A `<=`.** `<=` would have chased fallen-behind
   leads too — the behaviour he ruled out in as many words — and the two changes in
   this batch would then have fought each other, the auto-relog walking every late
   lead forward one day per press and quietly emptying the column he asked for in
   the same message. Pinned by a yesterday case and a nine-days-behind case.
4. **TOMORROW IS A CALENDAR DAY.** `utcToCairo(now).date` + `nextCairoDate`, never
   `now + 86_400_000`. Egypt has a 23-hour and a 25-hour day every year; the fixed
   addition is wrong on both and right the other 363. Proved on all four 2026
   transition days, plus a 23:30-Cairo press that is already the next UTC day.

### The brand audit's two findings, both fixed in this batch

- **`.col-locked-note`'s BOX, not just its ink.** Its background and dashed border
  were wired to `--color-accent`, which was unremarkable while the Won column was
  its only consumer — Won's own accent IS `--color-accent` in both brands — and
  painted a SIGNAL PINK box under functional-red text on the new column: pink as a
  surface outside the Won cue, which the B-Systems rules forbid. Both halves now
  ride the column's own `--stage-bar` / `--stage-chip-ink`, and the Won note is
  **byte-identical**, which is the check that the diagnosis was right rather than
  merely different.
- **`stageTint()` / `stageAccent()` lagged `stageKey()`.** Only the one with a live
  call site had learned the new column. Nothing was wrong on screen, because both
  are handed real stage sets — but a trio of switches where one knows a key and two
  do not is a latent paint bug for the next caller. Caught by the audit, not by a
  test, and recorded as such: nothing in the product hands those two a column id,
  so no test exercises them over one.

### One process note

A `git stash push` of paths that had no local changes is a no-op that still exits
0, and the `git stash pop` after it popped **another workstream's** pre-existing
"calendar WIP" entry into this tree. The pop CONFLICTED, so git kept the entry and
nothing of theirs was lost; the five injected files were restored to HEAD and
verified byte-identical to it, and `git stash list` still shows their entry.
**`git stash pop` must not be run in this repo** — it is shared, and the stash is
not ours. The baseline test counts that stash was meant to measure were taken with
`git show <baseline>:<path>` into a scratch directory instead, which is what
should have been done first.

## Run 099 — 2026-10-05 — ADR-082 UNDER ADVERSARIAL REVIEW, and the whole-product gate before the push

Two reviewers went at the eight unpushed ADR-082 commits. **Ten findings, every
one adjudicated against the code rather than taken on trust: nine real and
fixed, one correct-as-it-stands and recorded instead.** Every fix carries a
regression test, and **every test was MUTATION-CHECKED** — the fix broken, the
test watched go red, the fix restored, the suite re-run clean. The
finding-by-finding account is ADR-082 §8; the traps are IMPLEMENTATION §§11-14.

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | **clean** on the final tree (and at every step of the review) |
| `npx vitest run` (FULL) | **59 files, 1022 tests, all passing** (1006 -> 1022, +16) |
| `npx playwright test` (FULL) | **199 passed, 0 failed**, 2 skipped (the opt-in `audit` spec) in 18.3m — `test-results/.last-run.json`: `"status": "passed"`, `failedTests: []` |
| mutation check, e2e (6 fixes) | **6 of 6 went RED**, one test per fix, then all restored |
| mutation check, unit (3 guards) | **3 of 3 went RED**, then restored |
| `npm run build` | **clean** — route list checked: 170 routes, 48/48 static pages generated, and NOT ONE route added or removed by the review (the five changes added none either) — the 6 Turbopack warnings are the standing `storage` glob ones, byte-for-byte the same six as Run 098 |
| `/brand-audit` over the change set | **PASS** — zero rule breaches in any changed file; two LOW findings of its own, both fixed in this batch (below) |

Playwright ran on a **temporary copy of the config on a verified-free port
(3187)**, because the shared 3100 may be another workstream's and killing
someone else's server is never an option; the copy was deleted before the
commit. **No migration re-proof row again, and for the same reason: this batch
still ships no schema change** — `prisma/schema.prisma` is untouched by the
review as it was by the five changes.

- Cases: 1022 vitest + 199 e2e passed / 0 failed / 2 skipped.
- Failures: **none in the final run.** The first full run of the review tree had
  **two red, and both were MY OWN new assertions over-reaching** — test defects,
  not product defects, and worth recording because each was a wrong belief about
  the product rather than a typo:
  1. the first-paint case closed with "and with JS the board DOES still say it",
     reached through `?q=NoSuchLeadAnywhere` — but a filter that matches NOTHING
     renders "No cards match these filters" INSTEAD of the board, so there was no
     column to read. It now uses a filter that keeps one live card and no overdue
     one, which is the state that actually exercises the restored line.
  2. the midnight case closed with `Today · 0` on the chip — an absolute count
     over a seeded board, which is exactly the kind of assertion that is right by
     luck. It now plants a SECOND lead due tomorrow, presses the chip and leaves
     it pressed across midnight, and asserts the chip shows the card that has
     BECOME today's. That proves the chip re-sampled off the same hook, which the
     zero never did.
  Neither carries a BUG id: both were written in this session and both were wrong
  about the test, not about the system.
- SPEC coverage touched: §10.1 T-12 (the auto-logged follow-up — its gate now
  reads the LOCKED row, and it refuses to double-book a day), §2 (Cairo days: a
  new `msUntilNextCairoDay` derived from the same day-window the To-Do and the
  daily report tile with, asserted at 23 and 25 hours on Egypt's two transition
  days), §5.6/T-10 (a press that logs nothing writes no `FU-AUTO` row either),
  §6.2 (the follow-up field group keeps no `min` — a deliberate non-change), §4
  (the three-scope token law, guard tightened from three values to four).
- Verdict: **PASS.**

### The per-finding adjudication, with its mutation result

| # | Finding | Verdict | Regression test | Mutation |
| --- | --- | --- | --- | --- |
| M1 | the auto-log gate reads a STALE lead (`leads.ts`) | **REAL — fixed** (`fresh.stage`, the locked row) | `auto-follow-up.integration.test.ts` — "THE GATE READS THE LOCKED ROW", two real overlapping Postgres transactions, deterministic | reverted to `lead.stage` -> RED (that test alone), restored -> green |
| M2 | the press can book tomorrow TWICE | **REAL — fixed** (skip when `cairoDayWindowFor(tomorrow)` already holds a row; still flags, still counts) | same file — "TOMORROW IS NEVER DOUBLE-BOOKED" + the To-Do consequence case | guard neutered -> RED (both those tests), restored -> green |
| M3 | the split never RE-SAMPLES the Cairo day; two comments claim it does | **REAL — fixed** (one `useCairoToday` hook: midnight re-arm + `visibilitychange`; both comments corrected) | `datetime.test.ts` — 5 cases on `msUntilNextCairoDay`; `fallen-behind.spec.ts` — "A TAB LEFT OPEN ACROSS CAIRO MIDNIGHT RE-SPLITS BY ITSELF", with a real fake clock | re-arm + visibility handler removed -> RED, restored -> green |
| M4 | the split uses the LATEST follow-up, not the LIVE one | **REAL — fixed** (`lib/crm/live-record.ts`, shared with the To-Do and its marks; the key datum gated too) | `fallen-behind.spec.ts` — "a SUPERSEDED follow-up does not file the card", through the real B-6 light-role path as an agent | gate reverted on the B-Systems feed -> RED, restored -> green |
| M5 | a backdated drop lands in Fallen behind SILENTLY | **REAL — fixed** (toast naming lead/column/reason/way out; `setLanded` on the column the card ACTUALLY went to). **No `min` added** — refusing a backdated entry is a product decision nobody asked for | `fallen-behind.test.ts` — 11 cases on `landingColumn` / `followUpDateOfDrop`, incl. agreement with `isFallenBehind` on the boundary; `fallen-behind.spec.ts` — the backdated drop AND a plain drop that must stay silent | toast removed -> RED, restored -> green |
| L1 | `PartnersBoard` emits `data-stage` but not `data-column` | **REAL — fixed** | `fallen-behind.spec.ts` — the partners-board case now asserts `[data-column]` equals `[data-stage]` and counts 7 | attribute removed -> RED, restored -> green |
| L2 | the first paint prints "Nothing has fallen behind" over a 0 count | **REAL — fixed** (suppressed until the day is known; the permanent locked note stays) | `fallen-behind.spec.ts` — "THE FIRST PAINT SAYS NOTHING", held open with a **JavaScript-disabled** second context, plus the half that proves the line is only DEFERRED | unconditional text restored -> RED, restored -> green |
| L3 | two comments claim "no product path can create a `following_up` lead with no follow-up" | **REAL (the COMMENTS) — both corrected**; the behaviour is sound and unchanged | n/a — a comment is not testable; the behaviour it describes is pinned in `fallen-behind.test.ts` and the B-6 path is now exercised by M4's e2e | n/a |
| L4 | coverage: no 390px case for the new column; no ByteForce-panel postpone case | **REAL — both closed** (two phone-width cases; one ByteForce `LeadEventPanel` case, which is the very function whose staleness caused this ADR's bug) | `fallen-behind.spec.ts` (x2 at 390px), `postpone.spec.ts` (ByteForce panel, there and back) | the `postponed` case deleted from `LeadEventPanel.fieldsForTarget` -> RED, restored -> green |
| L5 | the `FU-AUTO` activity row survives an undo that deleted its follow-up | **REFUTED as a defect — left alone and RECORDED.** `performUndo` deletes no `ActivityLog` row for ANY kind: it restores state and then WRITES an `undo` row. A `lead_event` undo leaves its `group_added` line in exactly the same way. The log is an account of what happened, and the press, the auto-log and the undo all happened | the existing undo cases already assert the follow-up row is deleted and the log is not | n/a |

### The 16 new vitest tests

| File | Tests | What it pins |
| --- | --- | --- |
| `src/lib/services/auto-follow-up.integration.test.ts` | 29 (26 -> 29, **+3**) | the locked-row gate under two real overlapping transactions; the double-booked day (no row, no `FU-AUTO`, flag and tally intact); and the To-Do consequence — the lead appearing ONCE across tomorrow's two lists |
| `src/lib/datetime.test.ts` | 48 (43 -> 48, **+5**) | `msUntilNextCairoDay`: lands on the next Cairo midnight rather than 24h on, the whole day from its first instant, **23 and 25 hours** on Egypt's two transition days, never 0 or negative, and inside `setTimeout`'s 32-bit range |
| `src/lib/crm/fallen-behind.test.ts` | 24 (16 -> 24, **+8**) | `landingColumn` (today/later land where aimed, backdated lands behind, agreement with `isFallenBehind` on the boundary, no other stage re-filed, and the first paint answering the TARGET) and `followUpDateOfDrop` (the follow-up group's date, null for every other drop, null for a malformed one rather than a guess) |
| `src/lib/brand-tokens.test.ts` | 15 (unchanged) | the fallen-behind guard **tightened from 3 of 4 values to 4 of 4**, and the neutral scope from 2 of 4 names to all four, each asserted to carry a `var()` rather than merely to be declared |

### The 8 new e2e cases

| Spec | Case | What it proves |
| --- | --- | --- |
| `fallen-behind` | a SUPERSEDED follow-up does not file the card | the real B-6 path, AS AN AGENT: lead behind -> Sending Proposals -> "Sent" with no form -> the card is in Following Up reading "No follow-up set", not in the red column |
| `fallen-behind` | a BACKDATED drop says where the card went and why | the toast names the lead, the column and the way out; the placement is still the correct one |
| `fallen-behind` | a drop that lands where it was AIMED says nothing | the toast is a signal, not noise — the case that stops the fix becoming a nag |
| `fallen-behind` | THE FIRST PAINT SAYS NOTHING | a JS-disabled context holds the un-split paint open: 0 count, no claim, locked note present — and the line returns once the day is known |
| `fallen-behind` | A TAB LEFT OPEN ACROSS CAIRO MIDNIGHT RE-SPLITS BY ITSELF | a fake clock five minutes to midnight, rolled ten minutes with no reload: the card moves itself AND the pressed chip starts showing the card that has become today's |
| `fallen-behind` (390px) | the column, its cards and its locked note all read at 390px | the phone case the 2300px describe could never have; plus no horizontal PAGE scroll |
| `fallen-behind` (390px) | the card opens from the column by TAP | the grip scrolls, the body opens, and the lead page still says Following Up |
| `postpone` | THE BYTEFORCE LEAD PANEL asks for nothing either | the second panel, with its own `fieldsForTarget` — the function whose staleness was this ADR's bug. There and back, through the UI |

### The brand audit's own two, fixed here

- **A token comment stated a false property.** The fallen-behind well's comment
  claimed it is "a shade off `--color-danger-tint` on purpose, so the blocked
  drag-over state is still visible against it". Measured: `#FCF2F0` against
  `#FBEDEB` is (1, 5, 5)/255 — indistinguishable, and therefore NOT what keeps
  that state legible; `.col--over-blocked`'s own strong border is. Corrected in
  both brand files, in the same spirit as M3's two comments: **a comment that
  states a false property is a defect in this repo.** No value changed, so no
  pixel changed.
- **The three-scope guard was checking three of four values.** `-chip` was
  DECLARED everywhere (the set-equality test covers every name in every scope)
  but its VALUE was unpinned — so the one token a brand could have quietly
  re-tinted was the one nobody was watching, and a guard that checks most of a
  family teaches the next reader that most is enough. All four values in both
  branded scopes now, and all four names in `neutral.css` asserted to resolve
  through a `var()`. Mutation-checked in both directions at once.
- The audit also measured the new column's contrast, since it is the product's
  first red column: title 4.94:1, chip ink 6.17:1, locked note ~6.5:1, empty
  state 7.5:1 — all AA.

### The deploy, verified — not assumed

The chunk names on `https://crm.byteforceinc.com/login` were recorded BEFORE the
push (11 of them) and then polled every 25s. **On the 16th poll they changed**,
and the shape of the change is exactly a rebuild of the same app: eight of the
eleven identical, `0ld51jle4fft3.js` out and `12e5fky3vp7e9.js` in, and BOTH
stylesheets replaced (`2dnzbg9_savyx.css` / `2w-58gkaa7-tf.css` out,
`1xjdc_-2o6573.css` / `2lisf1bxin9qh.css` in). Two new stylesheets is the signal
to look at here: this batch is the first deploy to carry the new stage-token
family, and the CSS had to change for that reason alone. `GET /api/health`
answered, on every poll including the first (no 502 window was observed this
time):

```
ok: true | schemaCurrent: true | pendingMigrations: []
db: { reachable: true, error: null }
```

**The empty list IS the migration proof**, as in Run 097: `unappliedMigrations()`
reads the DEPLOYED container's own `prisma/migrations` directory and subtracts
`_prisma_migrations`. This batch adds no migration, so an empty list is also the
assertion that it needed none.

Unauthenticated smoke, from a cold client:

| URL | Result |
| --- | --- |
| `/login` | 200, `<title>Sign in — ByteForce x B-Systems Sales Platform</title>`, the real form (Email or phone / Password / Sign in) |
| `/` | 307 -> `/login` |
| `/portal` | 200 |
| `/b-systems/crm?company=bsystems` | 307 -> `/login` |
| `/b-systems/leads?company=byteforce` | 307 -> `/login` |
| `/b-systems/todo` | 307 -> `/login` |
| `/api/health` | 200, `ok: true` |

**AND THE NEW COLUMN IS IN THE DEPLOYED ARTEFACT, which is the part a 307 cannot
tell you.** Every stylesheet the live `/login` and `/portal` reference was
fetched and read: all FOUR of
`--color-stage-fallen-behind{,-accent,-chip,-chip-ink}` are declared **7 times
each** (the three `[data-brand]` scopes plus the `@theme` bridge and its
companions), the `[data-stage-key=fallen-behind]` binding is present, and so is
`.col-locked-note`, the rule the brand audit re-pointed at the column's own
stage vars. 48 hits on the token family, 54 on `fallen-behind`, in production
CSS. `--color-stage-postponed` sits beside it at the same count, which is the
control: a family that was already live, counted the same way.

**What this does NOT prove, stated plainly rather than dressed up:** nobody
clicked the column on production. The middleware redirects every unauthenticated
CRM address to `/login`, so the BOARD cannot be reached from outside and the
board's own JS chunk is not referenced by any page a cold client can load.
Signing in would need the founder's own password, which was not guessed. What
stands in its place: the bundle changed after a push containing only these
fourteen commits, the stylesheets that paint the column are in production and
carry all four of its tokens, nothing 500s, the schema is current, and the suite
that drove that column 16 different ways — including across a faked Cairo
midnight and with JavaScript switched off — ran green against this exact tree.

The `uploads` section of `/api/health` is unchanged and still not green
(`persistentDirConfigured: false`, 9 referenced attachments missing). It is a
STANDING hosting issue, recorded in full in Run 097, untouched by this deploy and
unrelated to it — repeated here only so it is not read as new.

## Run 100 — 2026-10-06 — ADR-083: the leads export, and the file read back

The whole-product gate before the push, plus the feature's own suites. The
interesting part of this run is that **the tests open the artefact**: for an
export, "the handler returned 200" proves nothing a founder cares about, so every
claim about the file is made by generating the real bytes and parsing them back.

### The gate

| check | result |
| --- | --- |
| `npx tsc --noEmit` | **clean** — and run separately against EACH commit's own tree (see "per-commit isolation" below) |
| `npx vitest run` (full) | **1081 passed / 0 failed, 62 files**, 181 s |
| `npx playwright test` (full) | **208 passed / 0 failed / 2 skipped**, 19.1m — the gate run, after the flake fix below |
| `test-results/.last-run.json` | `{ "status": "passed", "failedTests": [] }` — the verdict, read from the file, not from a tailed tail |
| `npm run build` | **clean**, 165 route entries, 50/50 static pages |
| `/brand-audit` | **PASS**, two bilingual findings folded in before the gate |

**The vitest delta is exactly the new work:** the baseline at `a517595` was
**1022 passed in 59 files** (Run 099). This run is **1081 in 62** — +59 tests in
+3 files, and not one existing case changed:

| new file | cases | what it is for |
| --- | --- | --- |
| `src/lib/crm/leads-export.test.ts` | 14 | the WALL, pure — the 64-subset equivalence, the href table, the Status overlap, the filename |
| `src/lib/services/leads-export.integration.test.ts` | 27 | THE FILE — generated and read back |
| `src/lib/services/leads-export-wall.integration.test.ts` | 18 | the ROUTE — every role, both companies, cross-company, impersonation, the log row |

**The Playwright delta is exactly the new spec:** the baseline was **199 passed /
2 skipped**; this run is 208 / 2 skipped — +9, all in
`e2e/leads-export.spec.ts`. **No existing spec needed an edit for the feature** —
the two anchors added to the Leads page head did not disturb one locator in 199
existing cases, and `qa-sweep`'s "B-Systems admin: all twelve sections clean at
every width" passed unchanged, which is the case that would have caught a new
control overflowing at 320px. One existing spec WAS edited, for a flake it
exposed rather than caused — see "the one red, and what it was" below.

### What "read it back" actually means here

Three readers, on purpose, because each one can prove something the others
cannot:

1. **`read-excel-file` (dev dependency)** — a *different* library from the writer,
   with its own XML parser. It returns the grid with real JavaScript types, which
   is how "dates are dates, money is a number, the phone is a string" is checked
   without the library grading its own homework. `readSheet` for the rows,
   `readXlsxFile` for the **tab name** (the only way to assert that an Arabic
   export names its sheet العملاء المحتملون).
2. **`fflate`'s `unzipSync`** — the raw archive, read the way Excel will, for the
   two structural claims a semantic reader cannot make:
   - the phone is `<si><t>01012345678</t></si>` in `sharedStrings.xml` and the
     cell pointing at it is typed `t="s"` — **and `<v>1012345678</v>` appears
     nowhere in the sheet**;
   - `rightToLeft="1"` is in `sheetView` for an Arabic export and **absent** for
     an English one;
   - `formatCode="dd/mm/yyyy"` and `formatCode="#,##0.00"` are in `styles.xml`;
   - `ySplit="1"` / `state="frozen"` — the header really is pinned.
3. **The first two bytes.** `PK`. If this were a CSV with an `.xlsx` extension
   Excel would still open it and still eat the leading zeros, which is the bug —
   so the test says out loud that it is a zip.

### The founder's claims, and the case that pins each one

| claim | how it is pinned |
| --- | --- |
| the leading zero survives | `"01012345678"` in, `"01012345678"` out as a `string` of length 11, `t="s"`, and explicitly **not** `1012345678`. Plus a 12-lead sweep where every phone comes back a zero-prefixed string. |
| Arabic round-trips | `محمد عبد الرحمن` / `شركة النيل للتجارة` / `مدير المشتريات` / `الإنشاءات` in and out, byte-for-byte |
| headers follow the viewer | `Name` / `Status` in EN, `الاسم` / `الحالة` / `الرقم` in AR, and the two header rows asserted **unequal**; the translated stage (`تفاوض`) and type (`اتصال مباشر`) are the screens' own labels |
| dates are dates, not strings | `instanceof Date`, `typeof !== "string"`, and the **Cairo day**: `23:30 UTC` on 2026-10-05 reads back as `02:30` on the 6th (Egypt on DST in October — a `+2` shortcut fails this) |
| ADR-063's rule holds in the file | an unset `dueTimeSet` → midnight Cairo + `dd/mm/yyyy`; a chosen one → `16:45` kept |
| money is numeric | `150_050` piasters in → the **number** `1500.5` out, and asserted not `150050` and not `"EGP 1,500.50"`; a won lead with no proposal still carries `80_000` |
| counts are numeric | `3` for a chased lead, and the honest **`0`** for an untried one (not a blank) |
| live / won / lost / archived all appear with the right status | four leads, four statuses, `rows === 4`, grid length 5 |
| the archived-won overlap | Status `Archived`, Stage `Won`, in the same row |
| the row count matches the database | 7 active + 5 archived seeded, `db.lead.count() === 12`, `rows === 12`, 12 data rows, and the 3 foreign leads absent |
| no cross-company leak | asserted in BOTH directions, each file holding exactly its own company's one lead |
| the filename | `b-systems-leads-<cairo today>.xlsx` vs `byteforce-leads-<cairo today>.xlsx`, asserted unequal |
| 21 columns, all bilingual | unique keys, every header non-empty in both languages, and **`header.ar !== header.en` for every one** — so no Arabic column can fall back to English |

### The wall, at the route

18 integration cases with a mocked **session only** — real route modules, real
guards, real Postgres, real spreadsheet:

- **every role × every company**, driven off `canExportLeads` so the expectation
  cannot drift from the predicate: `byteforce_staff` → ByteForce 200 / B-Systems
  403; `bsystems_admin` → the reverse; the other four roles 403 everywhere, with
  the house message `"You do not have access to this area"`.
- **a hand-typed cross-company request, both ways**, and the refusal body
  asserted **not** to contain the other company's seeded lead name.
- **`?company=byteforce` on the B-Systems endpoint** → 200, `X-Lead-Rows: 1`, and
  a `b-systems-leads-` filename. The parameter is inert because nothing reads it.
- **anonymous → 401** on both, before a row is read; **deactivated admin → 403**
  on a still-valid session; **a revoked role → 403 on the very next request**,
  then 200 again when granted back (ADR-017, no re-login).
- **impersonation** honours the impersonated account's roles: a founder acting as
  an agent is refused, and his own session is untouched.
- **the response**: the OOXML content type, an `attachment` disposition matching
  `b-systems-leads-\d{4}-\d{2}-\d{2}\.xlsx`, `X-Lead-Rows: 3` with one of the
  three archived, `Cache-Control: no-store`, and `PK` at the front.
- **the log row**: one `lead_export` entry, `entityId` the company, `action`
  `export`, carrying the actor's id and label — and **zero** rows after a refused
  request.
- **the directory sweep**: both `route.ts` files call `leadsExportRoute(...)` and
  nothing else — no second guard, no `searchParams`, no `db.`; the shared handler
  contains no `searchParams` and no `new URL(`. A third export endpoint cannot
  skip the wall without turning this red.

### The 64-subset equivalence

`leads-export.test.ts` does not compare the role table to a hand-written
expectation — that test passes the day somebody widens both sides. It rebuilds
the Leads page's guard chain from the functions the page itself calls
(`resolveCompany` → `crmRolesFor` → `crmEngineRole`, in that order) and asserts
**`canExportLeads(roles, c) === pageReaches(roles, c)` for all 64 role subsets ×
2 companies**. It also asserts the narrowing law — `leadsExportCompanies` never
reports a company outside `companiesFor(roles)`, for every subset — and that
`LEADS_EXPORT_ROLES.bsystems` does **not** contain `bsystems_sales`, which is the
mistake the house idiom invites.

### FOUR MUTATIONS, 15 cases red, all restored

Every load-bearing claim was broken on purpose and the test watched fail:

| mutation | red |
| --- | --- |
| the phone written as a `Number` instead of text | **3** — the string round trip, the `t="s"` / sharedStrings read, and the 12-lead sweep |
| `cairoCell` returning the instant unchanged (no Cairo shift) | **3** — the created-date day, the chosen follow-up clock, the latest meeting |
| `rightToLeft` forced to `false` | **1** — the Arabic RTL case |
| `bsystems_sales` added to `LEADS_EXPORT_ROLES` | **4** — the 64-subset sweep (naming the role in its message), the four-role refusal, the "both companies is not both exports" case, and the table assertion |
| the route's `canExportLeads` guard deleted | **8** — every role, the four refusals, both cross-company directions, the revoked role, impersonation, and "a refused request writes no log row" |
| `GREEN_TINT` moved one unit off `#E6F4EC` (the flake fix, below) | **1** — naming both values, so the normalisation did not blunt the assertion |

### Scale, measured

Not a test (a 100,000-row case would add half a minute to the suite), but measured
rather than guessed, on a synthetic 21-column sheet with Arabic in a third of the
names and every optional record present:

| rows | file | wall clock | heap used | RSS |
| --- | --- | --- | --- | --- |
| 10,000 | 0.85 MB | 2.8 s | 75 MB | 227 MB |
| 50,000 | 4.2 MB | 13 s | 251 MB | 558 MB |
| 100,000 | 8.4 MB | 28 s | 462 MB | 983 MB |

Both halves buffer; the route does not stream. Ten thousand rows is fine; the
first thing to break above ~50,000 is a request **timeout**, not a crash. ADR-083
§5 has the threshold and the fix (`toStream` + cursor-paged reads).

### Build, and the client bundle

`npm run build` clean. **165 route entries, 50/50 static pages.** The route list
was diffed against the set derivable from the previous commit's own tree
(`git ls-tree a517595`): **nothing lost**, and the only additions beyond Next's
generated metadata routes are `/api/b-systems/leads/export` and
`/api/byteforce/leads/export`.

**The spreadsheet library does not reach the browser, and that is checked rather
than asserted.** Grepping the built output for the library's own markers
(`stickyRowsCount`, `rightToLeft`, `sharedStrings`):

- **0 hits in `.next/static/` across all 49 client chunks**;
- **1 hit in `.next/server/chunks/`** — exactly where it belongs.

The six Turbopack build warnings are the pre-existing `src/lib/storage/index.ts`
dynamic-filesystem ones, unchanged and unrelated.

### Per-commit isolation

Each of the four commits was typechecked against **its own tree**, not just
against the finished one: the later commits' files were moved out of the working
tree (new files deleted, modified files restored with `git checkout --`), `npx tsc
--noEmit` run, the commit made, then the next commit's files restored from copies
held in the scratchpad. All four clean. **The other workstream's `git stash` entry
was never touched** — no `stash pop`, no `stash apply`; the files were held as
plain copies outside the repo for exactly that reason.

### The one red, and what it was

The first full run on the final tree came back **207 passed / 1 failed**, and the
red was `whatsapp-sent.spec.ts:75` — a test this batch does not touch, in a file
this batch does not touch, which had passed on the **same tree** forty minutes
earlier. The message is the tell:

```
Expected: "rgb(230, 244, 236)"
Received: "rgba(230, 244, 236, 1)"
```

**The same colour, spelled two ways.** `.card-dial` and its siblings carry
`transition: background-color .15s ease` (design-system.css, the shared button
transition), so when `.wa-sent` is applied client-side after the press the paint
**animates** — and while a transition is in flight Chromium serialises the
interpolated colour as `rgba(r, g, b, 1)` rather than `rgb(r, g, b)`. The test
sampled `getComputedStyle` **once**, at whatever millisecond it got, so on a
loaded machine (this run took 21.1m against the previous 19.3m on the same box)
it failed against the very colour it was looking for.

**Checked against the batch before being called a flake**, because "not mine" is
the easiest wrong answer: `git diff a517595..HEAD` touches **no CSS file, no
theme, no token, no chip component and no board**; the only file in the diff that
spec could even read is `dict/crm.ts`, where the change is purely additive (zero
deletion lines across the whole batch) and `hWhatsapp` only *reads*
`callSheet.whatsappSentJustNow` — a read cannot change paint. And the failing test
is on `/b-systems/crm`, where this feature renders nothing.

**Fixed rather than re-run until it behaved.** The read now retries until the
paint settles (`expectPaint`, a `toPass` around the sample) and `settled()` drops
a **fully opaque** alpha and nothing else. That is lossless for what the file
asserts: `GREEN_TINT` moved one unit to `rgb(231, 244, 236)` still fails, naming
both values — so the strict equality the ADR-054 addendum earned (a token
declared outside its brand scope fails here rather than in production) is intact,
and a genuinely translucent chip keeps its `rgba(…, 0.x)` and fails too. The five
single-sample reads in that file all became settled reads, not just the one that
went red, because the other four are the same hazard waiting for a slower
machine. `whatsapp-sent.spec.ts` alone: **5 passed**.

### Two things that are NOT failures, said plainly

- **Port.** 3100 was verified free, but the suite was still run against a **copy
  of `playwright.config.ts` on port 3147** so a parallel workstream could not be
  disturbed by a 20-minute `next start`. The copy was deleted afterwards.
- **`[WebServer] ⨯ Error: The destination stream closed early.`** appears in the
  Playwright log — **once in the first run and twice in the second**, and in
  different places each time (after `journey4`, after `postpone`, and in the first
  run after `whatsapp-sent`, which finished before this feature's spec even
  started). It is a Next log line for a client that went away mid-response during
  test teardown, it predates this batch, it is not adjacent to the export cases,
  and **no test failed**. Recorded so it is not read as new or as the download
  route's.

### The deploy, verified

Chunk names recorded off the live `/login` **before** the push, then polled until
they moved. Exactly **one** of the eleven referenced assets changed —
`1md7z1m2mj4sr.js` -> `3bldibp_fvdr-.js` — and the **two CSS chunks did not**,
which is itself the check: a content-hashed stylesheet whose name is unchanged is
a stylesheet whose bytes are unchanged, and this batch claims not one line of new
CSS.

`/api/health`, live, after the restart:

```
ok: true | schemaCurrent: true | pendingMigrations: []
db: { reachable: true, error: null }
admin roles: ["bsystems_admin","byteforce_staff"]
```

**The empty list IS the migration proof**: `unappliedMigrations()` reads the
DEPLOYED container's own `prisma/migrations` directory and subtracts
`_prisma_migrations`. This batch adds no migration, so an empty list is also the
assertion that it needed none.

Unauthenticated smoke, from a cold client:

| URL | Result |
| --- | --- |
| `/login` | 200, `<title>Sign in — ByteForce × B-Systems Sales Platform</title>`, the real form (Email or phone / Password / Sign in) |
| `/` | 307 -> `/login` |
| `/portal` | 200 |
| `/b-systems/leads?company=bsystems` | 307 -> `/login` |
| `/b-systems/leads?company=byteforce` | 307 -> `/login` |
| `/api/health` | 200, `ok: true` |
| **`/api/b-systems/leads/export`** | **401**, body `{"error":"Not signed in"}` |
| **`/api/byteforce/leads/export`** | **401**, body `{"error":"Not signed in"}` |
| **`/api/b-systems/leads/export?company=byteforce`** | **401** — the hand-typed parameter changes nothing, in production as in the suite |

**401 and not 404 is the useful half**: the two endpoints really are in the
deployed artefact, and they refuse an anonymous caller with a clean JSON error
and not one row of data. The `/api/**` paths are outside the edge proxy's
matcher, so that refusal is the ROUTE's own guard answering on production —
which is exactly the wall this feature's risk lives behind.

**What this does NOT prove, stated plainly rather than dressed up:** nobody
pressed the button on production. Every CRM address redirects an unauthenticated
client to `/login`, so the Leads page cannot be reached from outside and no
signed-in download was taken. Signing in would need the founder's own password,
which was not guessed. What stands in its place: the bundle changed after a push
containing only these six commits, the schema is current, the two new endpoints
answer from production with the right refusal, nothing 500s, and the suite that
generated and re-read the real file 27 ways — plus 18 more on the wall and 9 in a
browser — ran green against this exact tree.

The `uploads` section of `/api/health` is unchanged and still not green
(`persistentDirConfigured: false`, 9 referenced attachments missing). It is a
STANDING hosting issue, recorded in full in Run 097, untouched by this deploy and
unrelated to it — repeated here only so it is not read as new.

## Run 101 — 2026-10-08 — ADR-084: the per-lead log in the backup, and the two tables the backup had stopped carrying

**Tree:** clean working tree on `main`, ADR-084's four files (`backup-log.ts`,
`backup.ts`, the backup route, and two new test files).
**Command set:** `npx tsc --noEmit`, `npx vitest run`, `npm run build`,
`npx playwright test` (port 3100 verified free before the run — the other
workstream was not holding it, so the real config was used and no copy was made).

### Unit + integration

```
 Test Files  64 passed (64)
      Tests  1099 passed (1099)
```

Exit code 0. Up from 1077 by the 22 ADR-084 adds: 5 in
`src/lib/services/backup-models.test.ts` and 17 in
`src/lib/services/backup-lead-log.integration.test.ts`.

`npx tsc --noEmit` clean. `npm run build` clean, route list unchanged — ADR-084
adds no route and no page; `GET /api/b-systems/backup` already existed and only
grew a query parameter.

### What the 17 integration tests actually assert

The fixture drags ONE B-Systems lead through its whole life using the REAL
services — created, chased (a follow-up with a chosen time), not answering twice,
commented on, WhatsApp'd, met (with a colleague's calendar blocked), quoted, sent
(which returns it to Following Up and so produces a second, deliberately
DATE-ONLY follow-up), won with a milestone, the milestone completed, a statement
raised and paid, a payment proof attached, a task ticked, postponed, and a
negotiation note added. Then:

- **completeness** — 14 entry kinds must all be present, named one by one, so a
  source silently dropped from the builder fails the suite rather than quietly
  shrinking the file;
- **every entry carries the hour, twice** — `at` matched against a full ISO-8601
  instant and `atCairo` against `/\d{1,2}:\d{2}\s(AM|PM)$/`, on EVERY entry of
  the fixture rather than on a sample;
- **oldest first** — the stamp list equals its own sort;
- **the product's own words** — "Added the lead", "Flagged didn't answer",
  "Commented", "Sent WhatsApp" read out of `interactionPhrase`, and the
  didn't-answer press appears TWICE, which is the founder's "how many times we
  tried" surviving into the file;
- **ADR-063 honesty** — the follow-up nobody timed reads `"5 Sept 2026"` with no
  AM/PM, while its own logged-at stamp still carries a clock;
- **ADR-071** — the meeting entry names the colleague whose calendar it blocks;
- **the chain** — a statement and a milestone completion resolve back to the
  lead through Statement → Milestone → WonDeal → Lead, and the payment proof
  through the statement;
- **the actor, or honest silence** — the comment names its author and carries the
  user id; every history row has a stored label; and `follow_up`, `meeting`,
  `proposal`, `won_deal` and `postponed` are asserted to carry `by: null`,
  because this schema records no author for a field group and borrowing one would
  be fabricating attribution;
- **the other won shape** — a ByteForce lead's `WonInfo` figures, which are a
  different table from B-Systems' `WonDeal` and cannot coexist on one lead;
- **isolation** — no entry of one lead reaches another's log;
- **a deleted lead** — an `ActivityLog` row naming a lead that does not exist
  (ActivityLog has no FK) neither throws nor attaches itself to somebody else;
- **determinism** — `buildLeadLogs(backup.tables)` re-run over the same tables
  stringifies byte-identically, so two exports can be diffed;
- **an empty system** — `{}` and `{ lead: [] }` return `[]` rather than failing.

### The restore, which matters more than the log

Four tests, because a one-directional check is how this breaks later:

1. a NEW export (log included) wipes and restores the system exactly — ids,
   relations, owner, stage, both follow-ups, the meeting, the statement. The
   didn't-answer tally is asserted against the value read from the database
   BEFORE the wipe rather than a literal, which also pins that ADR-064's
   backfill does not fire on a modern payload;
2. an OLD export — the two keys `delete`d, exactly what a file downloaded
   yesterday looks like — restores unchanged;
3. a file whose `leadLogs` has been replaced with nonsense and whose
   `leadLogVersion` is 999 restores **correctly anyway**, proving the restore
   path really does not read the section;
4. `?log=0` produces a file with both keys ABSENT (not empty), whose `tables`
   are identical, and which restores the same system.

Plus the version decision pinned: `BACKUP_VERSION` is still 1, and
`backup.version > 1` is asserted false — the simulation of an older build
validating the file and accepting it.

### MUTATION-CHECKED, because this repo has shipped guards that could not fail

Both new suites were run against deliberately broken code and had to go red:

| mutation | result |
|---|---|
| log sort reversed to newest-first | FAIL — the ordering assertion caught it |
| comment author dropped to `null` | FAIL — `expected null to be 'Elmur'` |
| `"calendarEvent"` removed from `MODELS` | FAIL ×2, naming `calendarEvent` in both the schema diff and the reset-list diff |

The third is the important one: it is the exact bug this work found, re-injected,
and the guard reports it by name.

### The bug found, and what it cost

`meetingAttendee` and `calendarEvent` were in `src/tests/db-reset.ts` and absent
from `MODELS`. A new test asserts they are now exported AND restored, attached to
the same accounts and the same meeting, with ADR-071's default-private `shared`
intact. Before this commit the export omitted them and a restore DELETED them by
cascading off `user` and `meeting` — so any restore performed before today
silently destroyed the calendar data that existed at that moment. That is
unrecoverable; what is in the database now is safe from here on.

### Size and time, measured rather than assumed

A throwaway scale test (seeded 2,000 leads / 20,000 `ActivityLog` rows / 24,000
log entries, then deleted — it is not part of the suite):

| measurement | value |
|---|---|
| whole file | 15.74 MB |
| the log section | 8.68 MB — **55.1%** of the file |
| full `exportBackup` | 898 ms |
| the log build alone | 517 ms |
| per entry | ~379 bytes |

The log roughly DOUBLES the file. No extra database queries — it is built from
the tables already in memory, bucketed by lead id in one pass. Extrapolated,
~10k leads is ~43 MB of log and ~80 MB of file; the ceiling is the route's single
`JSON.stringify` into one `Response`, and that ceiling now arrives twice as
early. Hence `?log=0`, and hence the streaming remedy recorded in ADR-084 §7 with
a measured threshold instead of a shrug.

### Playwright

Recorded below with the deploy. The e2e suite exercises no backup screen — the
endpoint is admin-only and its file is a download — so the browser round is a
regression check on everything ADR-084 touched incidentally, which is nothing on
any page.

## Run 102 — 2026-10-08 — ADR-085: the cross-company search hop, and the bounce it must not do

**Tree:** `main`, one commit past ADR-084. Files: `src/lib/crm/search-hop.ts`
(new), its two test files (new), `e2e/search-cross-company.spec.ts` (new), plus
the board page, both board bodies, `bsystems-admin.ts` (two predicates
extracted), `api/bsystems.ts` (three parameter types widened), the CRM
dictionary and one new style block.
**Command set:** `npx tsc --noEmit`, `npx vitest run`, `npm run build`,
`npx playwright test` (port 3100 verified free — the real config, no copy made).

### Unit + integration — the new 23

```
 Test Files  1 passed (1)      src/lib/crm/search-hop.test.ts
      Tests  11 passed (11)

 Test Files  1 passed (1)      src/lib/crm/search-hop.integration.test.ts
      Tests  12 passed (12)
```

Whole-suite figure recorded below. `npx tsc --noEmit` clean. `npm run build`
clean — "✓ Compiled successfully in 2.9min", route list unchanged (the hop is a
redirect from an existing page, not a new address).

### What the 11 pure tests pin

Whether to hop, and where to, with no database in the way: it hops in **both**
directions; never on an empty or whitespace search; never when the current
company found anything; never for an account holding one company (B-Systems
only, ByteForce only, no roles at all, and `bsystems_data_entry`, which holds
B-Systems and no pipeline screen); and **never twice** — including the case that
makes *Back* work at all, `switched` naming the company being landed on.

Junk on the wire is asserted to read as ABSENT, not as a marker: a repeated
parameter (BUG-019's shape), a dead company name, `""`, `null`, `undefined`. The
point is that junk must not silently disable the feature.

The URL: `q` and `type` survive; `owner`, `stage` and `sort` are dropped
(ADR-067's CompanySwitch rule); `company` and `switched` are each asserted to
appear EXACTLY once via `getAll`, so the hop cannot emit the
`?company=a&company=b` shape the app discards; a search containing `&` and `=`
round-trips intact.

### What the 12 integration tests pin — the wall

This is the half that could leak, so each case is a row somebody must not be
moved for:

- the admin finds his own company's lead and the other's, and **neither
  company's count reaches the other's rows**;
- the probe matches company name, a spaced phone number and mixed case, exactly
  as the search box does;
- **a `bsystems_sales` rep gets 0 for an agent-owned lead** and 1 for an
  internal one;
- **one agent gets 0 for another agent's lead** and 1 for his own;
- `bsystems_data_entry` and an account with no B-Systems role get **0**, not a
  wider fallback — fail closed;
- an archived lead counts 1 before archiving and **0 after**, as the boards do;
- the whole decision, end to end: moved when only the other company has it
  (URL carrying `company`, `q` and `switched`); not moved when this company has
  it; not moved when nobody has it; **not moved when the other company's match
  is somebody else's lead**, then moved once it is his; refused on a second hop;
  and never moved for a locked account.

### Playwright — 4 new, run with their neighbours

```
  14 passed (2.4m)
```

`e2e/search-cross-company.spec.ts` + `e2e/company-switch.spec.ts` +
`e2e/leads-filters.spec.ts`, exit 0. The new file does what no unit test can:
creates a ByteForce lead through the UI, searches for it from the **B-Systems**
board, and follows the real redirect — asserting the URL's three parameters, the
card visible on the ByteForce board, the notice naming both companies and the
search, and `.company-switch-current` reading "ByteForce" so the chrome agrees
with the URL.

**Then it presses Back and asserts the bounce does not happen** — his search
still in the box, the card absent, the switch reading "B-Systems", no notice.
Without the loop guard's second case that click would ping-pong him straight
back to ByteForce for ever, and it is the only test that could see it.

Plus: a search that matches HERE never moves him; a search nobody matches leaves
him put with nothing announced; and a ByteForce-locked teammate
(`sara@byteforce.example`) is never moved and is told nothing about the other
company.

### MUTATION-CHECKED

| mutation | result |
|---|---|
| the loop guard (`if (parseCompany(opts.switched)) return null`) removed | **2 tests fail** |
| the empty-result gate (`countMatchesIn(current) > 0`) removed | **1 test fails** — `expected { to: 'byteforce', …(1) } to be null` |

Both are the bugs that would actually matter — an infinite bounce, and being
moved off a screen that was already answering him. Restored and re-verified
`tsc` clean afterwards.

### Whole-product gate

```
 Test Files  66 passed (66)
      Tests  1122 passed (1122)
```

Exit code 0 — up from 1099 by ADR-085's 23. Playwright re-run after the final
reorder (the hop moved to AFTER each branch's guards) across the hop spec, the
company switch, `data-entry.spec.ts` and `security-rbac.spec.ts` — the two that
would notice a feature pre-empting a guard:

```
  16 passed (2.9m)
  test-results/.last-run.json → { "status": "passed", "failedTests": [] }
```

### The deploy, verified (ADR-084 + ADR-085, pushed together)

Chunk and stylesheet names recorded off the live `/login` **before** the push,
then polled. The check this time is stronger than a changed name, because this
batch adds real CSS: the deployed stylesheet is asserted to **contain the new
class**.

```
POLL 13: DEPLOYED — alert-switched present in /_next/static/chunks/2o0ynp067ofgr.css
```

`2o0ynp067ofgr.css` is **the same content hash the local `npm run build`
produced**, so the bytes serving from production are the bytes this tree
compiles to — a stronger statement than "a name moved". The two stylesheets live
before the push (`1xjdc_-2o6573.css`, `2lisf1bxin9qh.css`) are gone, which is
what a content-hashed stylesheet does when its content changes.

Worth recording as a method note: the FIRST poll of this deploy watched only the
alphabetically first eight JS chunk names and reported "unchanged" for 28 polls.
Those names really were unchanged — chunk names here are mostly stable, as Run
101's own entry observed ("the two CSS chunks did not") — so the window was the
flaw, not the deploy. Asserting a KNOWN NEW STRING is in the deployed asset is
the check that cannot give that false negative.

`/api/health`, live, after the restart:

```
ok: true | schemaCurrent: true | pendingMigrations: []
db: { reachable: true, error: null }
```

**The empty list IS the migration proof** — `unappliedMigrations()` reads the
deployed container's own `prisma/migrations` and subtracts `_prisma_migrations`.
Neither ADR adds a migration, so empty is also the assertion that none was
needed.

Unauthenticated smoke, cold client:

| URL | Result |
| --- | --- |
| `/login` | 200, `<title>Sign in — ByteForce × B-Systems Sales Platform</title>` |
| `/` | 307 → `/login` |
| `/b-systems/crm?company=bsystems` | 307 → `/login` |
| `/b-systems/crm?company=byteforce&q=test` | **307 → `/login`** |
| `/api/b-systems/backup` | **401** `{"error":"Not signed in"}` |
| `/api/b-systems/backup?log=0` | **401** `{"error":"Not signed in"}` |
| `/portal` | 200 |

The last three are the ones this batch earns. The board with `?q=` on it is the
hop's own code path, and it refuses an anonymous client **before** any query
runs — the hop cannot be a door. And ADR-084's new `?log=0` parameter is
refused exactly as the bare endpoint is, so the escape hatch did not open one
either.

**What this does NOT prove, plainly:** nobody pressed Export or ran a search on
production. Every CRM address redirects an unauthenticated client to `/login`,
and signing in needs the founder's own password. What stands in its place: the
deployed stylesheet is byte-identical to this tree's build, the schema is
current, the new query parameter answers with the right refusal, nothing 500s,
and the suites that exercise both features 45 ways ran green against this exact
tree.

The `uploads` section of `/api/health` is unchanged and still not green
(`persistentDirConfigured: false`, 9 referenced attachments missing). STANDING
hosting issue, untouched by this deploy and unrelated to it — repeated only so
it is not read as new.

### BUG-022's fix, same session

```
 Test Files  66 passed (66)
      Tests  1126 passed (1126)
```

Exit code 0, zero FAIL lines — up from 1122 by the five `oneValue` cases (one
file gained 5 and the suite 4, because the fifth replaced nothing). `npm run
build` clean, "✓ Compiled successfully in 27.4s", and `alert-switched` verified
present in the local build output before the push so the deploy check had a
known string to look for.

### BUG-022's deploy, verified

The check had to change shape again, and the reason is worth recording: this
commit adds **no new string** to any client asset and **no CSS**, so Run 102's
"assert a known new string is in the deployed file" method had nothing to look
for. And the bug itself is behind the sign-in wall — an anonymous request to
`?q=a&q=b` is redirected by the page guard before the board renders, so it
answered 307 both before and after the fix. There is no unauthenticated probe
that can tell them apart.

So the signal used is the FULL referenced asset set, not a window of it:
`src/lib/crm/company.ts` is imported by `CompanySwitch`, a client component, so
adding `oneValue` to that module necessarily changes one client chunk's content and
therefore its content hash.

```
POLL 31: DEPLOYED — asset set changed
< /_next/static/chunks/1audvsd5lmo3c.js
> /_next/static/chunks/1eebcam4rqego.js
```

Exactly one of the eleven referenced assets moved, which is what a one-module
change should do, and the ten that did not are the assertion that nothing else
was rebuilt.

`/api/health` after the restart: `ok: true | schemaCurrent: true |
pendingMigrations: [] | db.reachable: true`.

Smoke, cold client:

| URL | Result |
| --- | --- |
| `/login` | 200, correct `<title>` |
| `/` | 307 → `/login` |
| `/b-systems/crm?company=bsystems&q=a&q=b` | 307 → `/login` (the repeated parameter: no 500 **and** no leak) |
| `/b-systems/crm?company=byteforce&q=test&switched=bsystems` | 307 → `/login` (the hop's arrival URL refuses a stranger) |
| `/api/b-systems/backup?log=0` | 401 |
| `/portal` | 200 |

**Stated plainly:** the 307 on the repeated parameter is NOT proof the fix
works — it is proof the guard runs first, which was true before the fix too.
What proves the fix is the five unit cases, one of which asserts the unguarded
expression throws `TypeError`, run green against this exact tree. The deploy
check above proves only that this tree is what production is running.

## Run 103 — 2026-10-16 — ADR-086: undo and redo on the books, and the focus the first version mislaid

**Tree:** `main`, HEAD `4667296`. The accounting undo/redo files only — the
working tree also carries an unrelated unpushed feature whose four shared-file
edits (`next.config.ts`, `prisma/schema.prisma`, `src/lib/services/backup.ts`,
`src/tests/db-reset.ts`) were deliberately NOT touched by this work and are NOT
in its commit. Verified by mtime as well as by diff: all four are dated days
before the first edit of this feature.

**Command set:** `npx tsc --noEmit`, `npx vitest run`, `npm run build`,
`npx playwright test` on the accounting specs, plus the brand-token guard. Port
3100 was verified free before the browser runs, so `playwright.config.ts` was
used unmodified and no copy was made; nothing was killed (PID 24288 on 3177 and
PID 7076 on 5433 were left alone throughout).

### Typecheck and build

`npx tsc --noEmit` → exit 0, no output.

`npm run build` → exit 0, `✓ Compiled successfully in 36.9s`, and both new
endpoints in the route table:

```
├ ƒ /api/accounting/redo
├ ƒ /api/accounting/undo
```

### Unit + integration

```
 Test Files  82 passed (82)
      Tests  1755 passed (1755)
```

Judged on the PRINTED SUMMARY, not the exit code: this repo's `npx vitest run`
exits 0 even when tests fail, because the embedded-Postgres teardown in
`src/tests/global-setup.ts` swallows the status. Recorded again here because it
is the single most misleading thing about verifying anything in this repo.

Of that total, this feature contributes 71 integration tests
(`accounting-undo-undo.integration.test.ts`) and 86 component tests
(`acct-undo-redo.test.ts`).

### What the 71 integration tests actually pin

- a round trip for EVERY one of the 24 recorded mutations: do it, undo it, and
  assert the **whole database** is byte-equal to before — not a field somebody
  chose — then redo it and assert it matches the post-action state;
- undo of a delete restores the row with its ORIGINAL id, and `deleteLoan`
  restores every cascaded repayment with its own id;
- the fingerprint refusal: edit the row after the action and undo REFUSES
  rather than clobbering the edit — **including for the six tables that have no
  `updatedAt`**, which is the case ADR-045's mechanism could not have covered;
- personal scope (another user cannot undo your action) and company scope (the
  other company's view is neither offered it nor able to apply it);
- one step: after an undo the older entries are retired and Undo offers nothing;
- Undo/Redo toggled three times leaves the data right at every stop, no drift;
- a racing double-click applies ONCE;
- the window: an expired entry is refused and the stack retired;
- **isolation from the CRM**, both directions: a pending accounting entry is not
  offered by `pendingUndoFor`, not applied by `performUndo` and not retired when
  a lead undo runs; and a pending lead undo is not disturbed by an accounting one.

### MUTATION-CHECKED, and one check found a guard that could not fail

Ten deliberate breakages, each reverted afterwards:

| # | What was broken | Result |
|---|---|---|
| M1 | `pendingUndoFor` loses the `acct_` exclusion | RED (3 tests) |
| M2 | `performUndo`'s `findFirst` loses it | RED (2) |
| M3 | `performUndo`'s one-step sweep loses it | RED |
| M4 | the accounting sweep no longer scoped to `acct_` | RED (2) |
| M5 | the fingerprint comparison removed | RED (8) |
| M6 | fingerprint reduced to ADR-045's `id`+`updatedAt` | RED on exactly the four timestamp-less tables, GREEN on `AcctIncome` |
| M7 | the cascade guard made a no-op | RED |
| M8 | the single-covering-row guard made a no-op | RED |
| M9 | the `acct_` prefix guard disabled | RED |
| M10 | the claim-first `count !== 1` race guard disabled | **GREEN — a guard that could not fail** |

**M6 is the justification for the whole fingerprint design** rather than an
assertion about it: reducing the check to `updatedAt` turns the timestamp-less
tables red while `AcctIncome` stays green, which is the demonstration that
ADR-045's mechanism cannot serve over half this module.

**M10 is the finding.** The race test passed with the claim-first guard removed,
because the state-hash fingerprint can never match after a successful inverse
and so caught the second press on its own — the test was asserting the right
outcome for the wrong reason. It was strengthened to assert WHY the loser lost
(409 and "already undone/redone", never a changed-since), re-run with M10 still
applied, and both race tests went RED. Claim-first is now genuine
defence-in-depth here rather than the sole guard, which is a stronger position
than ADR-045 had.

### The reason codes, mutation-checked on both sides

- Route omits the code → 6 producer-side assertions fail, and the **entire
  86-test component file stays green including every row of the "text fallback
  still reads correctly with no code" block**, which is how we know the fallback
  is real and exercised rather than dead.
- A code made to mean the wrong thing (double-payroll throws `already_applied`)
  → RED on both sides.
- The client made to map `double_payroll` onto the already-applied sentence →
  RED on three tests, including "the CODE decides, even when the English message
  reads like another refusal".

### Browser — and it earned its place

`npx playwright test e2e/accounting-undo-redo.spec.ts e2e/accounting.spec.ts`

**First run: `1 failed … 19 passed`**, `.last-run.json` →
`{"status":"failed",...}`. The failure was a REAL PRODUCT DEFECT, filed as
BUG-023: after a keyboard press, focus landed on the half the press had just
silenced ("Nothing to undo") while the Redo it had lit up in the same place sat
one Tab away. Diagnosed to the exact cause — the effect fires twice and the ref
was cleared on the first pass, a round trip before `router.refresh()` delivers
the new offers, making the code's own promised partner branch unreachable.

**After the fix: `20 passed (3.2m)`**, exit 0,
`test-results/.last-run.json` → `{"status":"passed","failedTests":[]}`.

Proven in a real browser, none of which any unit test could see: the pair is
ABSENT until there is something to undo; `router.refresh()` removes the row with
no reload (a `window.__urAlive` stamp survives the press, so nothing navigated);
the pair flips server-side and keeps its line, height and column across the
flip; three toggles leave the row, its own figure and the month's tile exactly
right; a double-click produces ONE POST and no false error; a real changed-since
refusal says the record changed and touches nothing; one admin's action is not
offered to another; an accounting action never lights the CRM's own pill; the
Arabic pair carries Arabic names and mirrors its arrows; and the reworded delete
confirm is what a person now reads — asserted by READING the dialog text rather
than blindly accepting it.

Three test artefacts were hit and fixed, worth recording because the third is
evidence: `locator.click()` HANGS on the quiet half, because Playwright reads
`aria-disabled` as disabled and waits for "enabled" until timeout. That is
third-party confirmation the attribute is doing its job.

### Brand and spec

`npx vitest run src/lib/brand-tokens.test.ts` → `15 passed`. Zero hardcoded hex,
`rgb(`, `hsl(`, named colour or `font-family` in the feature's UI, the routes or
the `.acct-ur*` CSS block. The block spends exactly four tokens
(`--color-muted`, `--color-surface`, `--color-hairline`, `--color-border`) and
each was verified declared INSIDE the `[data-brand]` block of all three scopes —
byteforce, b-systems and neutral — which is the real ADR-057 failure mode rather
than merely being present somewhere in the file. Zero new tokens introduced.

SPEC conformance: **SPEC §§5-10 contain no accounting rules**, so no accounting
behaviour in SPEC is contradicted; its five `undo` mentions are all CRM-side and
all untouched (`undo.integration.test.ts` passes). The four real deviations are
from **ADR-045**, not SPEC, and are recorded in ADR-086 §0 — chief among them
that ADR-045 is titled "never financial" and this feature gives the ledger undo.
ADR-045's own exclusion list is **not widened by one row**.

### NOT RUN, honestly

- `too_old`, `double_payroll` and `children_added` were not driven from a
  browser (they are covered by the integration tests). `double_payroll` IS
  browser-drivable and carries the most dangerous near-miss copy — the best
  candidate for the next e2e case.
- `no_actor` / `not_permitted` / `no_company` are unreachable from the real UI at
  all, and the 404 branch is unreachable *today* regardless, since
  `moduleCompaniesFor` grants `bsystems_admin` both companies after ADR-080.
- The dropped-network branch, phone-width touch targets, and whether a screen
  reader actually SPEAKS the live region (the role/aria attributes and contents
  are asserted, which is as far as Playwright reaches).

### The deploy, verified (ADR-086)

Pushed `c1eb382` to `main`. **The verification signal was the new endpoints
themselves, not a chunk-hash comparison** — deliberately, because on the
previous deploy a hash window gave a false negative for 28 polls while the
deploy had not yet landed, and chunk names in this project barely move. Two
brand-new routes give an unambiguous answer: 404 means absent from the artefact,
401 means present and refusing.

```
poll 1-29 : 404   (not yet deployed)
poll 30   : 502   (container restarting)
POLL 31   : DEPLOYED — /api/accounting/undo answers 401
```

Both endpoints, after the restart:

| URL | GET | POST (anonymous) |
| --- | --- | --- |
| `/api/accounting/undo` | **405** | **401** `{"error":"Not signed in"}` |
| `/api/accounting/redo` | **405** | **401** `{"error":"Not signed in"}` |

The 405 is worth recording rather than discarding: it proves the route is in the
deployed build AND that it is POST-only, which is two facts for one request. The
401 proves the guard answers before anything reads the body.

`/api/health`, live, after the restart:

```
ok: true | schemaCurrent: true | pendingMigrations: [] | db.reachable: true
```

**The empty migration list is this feature's own proof**: ADR-086 deliberately
added no migration (it reuses `UndoEntry`), so an empty list is the assertion
that none was needed rather than merely that none is outstanding.

Unauthenticated smoke, cold client:

| URL | Result |
| --- | --- |
| `/login` | 200, `<title>Sign in — ByteForce × B-Systems Sales Platform</title>` |
| `/` | 307 → `/login` |
| `/accounting` | 307 → `/login` |
| `/b-systems` | 307 → `/login` |
| `/api/b-systems/backup` | 401 (unchanged) |

**What this does NOT prove, stated plainly rather than dressed up: nobody has
pressed Undo on production.** The accounting module redirects an unauthenticated
client to `/login`, and signing in needs the founder's own password. What stands
in its place: both endpoints are in the deployed artefact and refuse correctly,
the schema is current with nothing pending, nothing 500s, the CRM's own routes
are unchanged, and the 20 Playwright cases plus 1755 unit and integration tests
that exercise this exact tree ran green before the push.

**The landing pages are NOT in this deploy**, which was the founder's
instruction. Confirmed structurally: `git diff 4667296 HEAD` touches 19 files and
none of the four shared ones, so production's `next.config.ts`,
`prisma/schema.prisma`, `backup.ts` and `db-reset.ts` are byte-identical to the
previous deploy. A static resolution check additionally confirmed all 62 internal
imports of the committed files resolve to committed files.

**One verification I attempted and could not complete, for the record.** The plan
was to check the commit out into an isolated worktree — which contains only
tracked files, exactly what production receives — and build it there, because a
build in a tree holding the uncommitted landing work proves nothing about what
ships. Turbopack refuses a junctioned `node_modules` ("Symlink [project]/node_modules
is invalid, it points out of the filesystem root") regardless of drive, and a
fresh install was not worth the time once the delta was understood: the commit
changes none of the four shared files, so the config production builds with is
byte-identical to the one that had already built there. The static import check
above is what stands in the worktree build's place. Both worktrees were removed
and their `node_modules` junctions unlinked with `rmdir`/`Directory.Delete` rather
than a recursive delete, which would have followed the link into the real
`node_modules`.

## Run 104 — 2026-10-25 — ADR-087/088/089: dark mode, import leads from Excel, and the Home's numbers, one push

- Suites/commands: `npx tsc --noEmit`; `npx vitest run` (full, and the targeted
  metrics and related suites); `npm run build`; `npx playwright test` (the full
  suite in the dark-mode build, and `e2e/leads-import.spec.ts`); the light-theme
  pixel/computed-style audit; mutation checks on the import and on the metrics.
- Cases: dark-mode build **1852 vitest passed / 236 Playwright passed**; final
  import code **1995 vitest passed in 91 files**, e2e leads-import **7 passed**;
  Home numbers **metrics.integration 9 passed**, related suites **70 passed**.
  **0 failed** in every final run. Skips: none printed in the vitest summaries
  (1995 of 1995); not reported for the Playwright runs.
- Failures: none in the final runs. BUG-024, BUG-025 and BUG-026 were found by
  the dashboard audit, not by a failing test, and their regressions are in this
  run. Every red recorded below is a deliberate mutation, restored afterwards.
- SPEC coverage touched: §3 (the import's wall, server-side, 64 role subsets ×
  2 companies); §4 (dark tokens in all three scopes, logos never recoloured,
  ByteForce on-orange contrast); §6.1 / §7.1 Leads pages (the import menu); §6.5
  Home dashboard (Won value, To be collected, Leads per stage — **§6.5's
  six-cell list is now stale**, ADR-089 §2); §11 A-1 (ByteForce To be collected
  unchanged) and A-6 (imports land in the Unassigned state). No T-*/PP-*/P-* row
  changed; T-11's Postpone column now has its Home cell.
- Verdict: **green on the working tree for all three parts.** The push's
  verdict waits on the clean-checkout gate at the end of this run.

**Tree:** `main`, HEAD `71a7c4d`, the D:/CRM working tree. That tree also
carries the uncommitted landing work, so every figure above is a working-tree
figure. The clean-checkout gate is what speaks for what ships.

**These figures come from three points in the build, not one run over the final
tree.** The 1852 / 236 are from the dark-mode build, the 1995 from the final
import code, and the Home numbers were verified with targeted suites. The
combined run is the clean-checkout gate.

### Part 1 — dark mode (ADR-087)

- `npx vitest run` → **1852 passed**. `npx playwright test` → **236 passed**.
- **The light theme did not move.** A pixel and computed-style audit compared
  **2,456,892 values and found 0 differences.** This is the assertion the whole
  change rests on, because a dark mode that shifts the light theme by a pixel is
  a regression nobody asked for.
- **188 dark screenshots** reviewed.
- New suites: `src/lib/theme/core.test.ts` (including `parseTheme`'s tolerance
  of junk, case, whitespace and array-shaped cookies, and the `themeColorFor`
  table: light emits nothing, dark emits the dark colour, system emits a
  media-qualified meta),
  `dark-components.test.ts`, `theme-stamp.sweep.test.ts`, and
  `src/lib/theme-tokens.test.ts`.
- **One count changed, and it is legitimate.** `e2e/module-bar.spec.ts` now
  expects 8 where it expected 5, because the theme toggle adds segments the spec
  counts. Checked: the screen really has the extra segments, and the assertion
  was not weakened.
- **The landing guard is conditional on purpose.** The sweep tests asserting
  that the landing pages never stamp `data-theme` run only if the landing folder
  exists (`existsSync`). A clean checkout without the landing work, which is
  what production receives, passes rather than failing on a missing folder.

### Part 2 — import leads from Excel (ADR-088)

Run by the agent on the final import code.

`npx tsc --noEmit` → exit 0.

```
 Test Files  91 passed (91)
      Tests  1995 passed (1995)
```

`npm run build` → exit 0, with the four import routes in the route table:
`/api/b-systems/leads/import`, `/api/b-systems/leads/import/template`,
`/api/byteforce/leads/import`, `/api/byteforce/leads/import/template`. **Built in
a copy, not in place**, because the founder's local preview serves
`D:/CRM/.next`, and a build there would have replaced the build he was
reviewing.

`npx playwright test e2e/leads-import.spec.ts` → **`7 passed (1.8m)`**.

What the import's own suites hold:

| Suite | Passed |
| --- | --- |
| pure rules (`src/lib/crm/leads-import.test.ts`) | 58 |
| template & reader (`src/lib/services/leads-import-template.test.ts`) | 19 |
| integration (`src/lib/services/leads-import.integration.test.ts`) | 20 |
| browser (`e2e/leads-import.spec.ts`) | 7 |

- **Atomicity proven by failure, not assumed:** an injected Postgres failure on
  row 4 of 4 leaves **zero leads and zero log rows**.
- **The wall:** swept across all 64 role combinations × both companies, and the
  create lists checked against the real create routes for every role.
- **Timing:** 1000 rows ≈ **4.0 s** locally.

**Mutation-checked**, each restored byte for byte afterwards:

| # | What was broken | Result |
| --- | --- | --- |
| M1 | system-duplicate check removed | RED (4) |
| M2 | in-file duplicate check removed | RED (2) |
| M3 | leading-zero repair removed | RED (3) |
| M4 | template Number column not formatted as Text | RED (1) |

M4 is the template's own check. The Number column must reach Excel as Text so
the zero survives typing. The repair rules cover only the two shapes whose
missing character is certain, and everything else would be skipped.

### Part 3 — the Home's numbers (ADR-089)

`npx tsc --noEmit` → exit 0.

`src/lib/services/metrics.integration.test.ts` (new) → **9 passed**:

- a milestone-tab win is counted (BUG-024);
- a pre-V2 `WonInfo` win is kept;
- one value per lead even with both records;
- open-milestone value falls 900k → 600k → 0 as milestones are checked;
- a legacy Client balance is kept;
- archiving drops value and count but keeps open milestones;
- no cross-company leak;
- B-Systems has a cell for every stage, Negotiation and Postpone included, and
  the cells sum to Total (BUG-025);
- ByteForce has Postpone and no Negotiation, and its cells sum to Total.

Related suites (leads, bsystems, company-scope integration, the datetime sweep)
→ **70 passed**.

| # | What was broken | Result |
| --- | --- | --- |
| M5 | B-Systems mapped back to `WonInfo` | **RED, 6 of 9**; restored → 9 passed |

### The standing caveat, recorded again

`npx vitest run` in this repo **exits 0 even when tests fail**, because the
global-setup teardown swallows the status. Every vitest figure in this run was
read from the PRINTED SUMMARY, never from the exit code.

### NOT RUN, honestly

- **BUG-026 has no automated test.** Nothing targets `AnimatedValue`; the
  datetime sweep only allowlists the file's `toLocaleString`. The count-on-change
  behaviour (server figure first, 600 ms ease on change, reduced-motion snap) is
  unasserted. A component test is the obvious next case.
- **No browser run is recorded for the Home-number fixes.** Their figures are
  the targeted vitest suites above.
- **The full Playwright suite is recorded only for the dark-mode build** (236).
  After the import and the Home fixes, the browser figure recorded here is the
  import spec's 7.
- **Known, not tested, not fixed:** the count-up's regex ignores a leading
  minus, so a negative ByteForce To be collected crossing zero can show the wrong
  sign mid-animation (ADR-089 §5). A Mac workbook on the 1904 date system would
  read numeric date cells about four years off (ADR-088 §5).

**Clean-checkout gate (supersedes the two "NOT RUN" browser lines above).**
The 64 pushed code paths were copied into a fresh `git worktree` at `71a7c4d` —
tracked files only, exactly what production receives, with no landing and no
launcher file present — and given a REAL `npm ci` (314 packages, no junctions).
No `.env`: a dummy `DATABASE_URL` and a throwaway `AUTH_SECRET` only.

| Check | Result (verbatim) |
|---|---|
| `npx tsc --noEmit` | `tsc exit: 0` |
| `npx vitest run` | `Test Files  76 passed (76)` / `Tests  1497 passed \| 3 skipped (1500)` |
| `npx next build` | `build exit: 0`; the four `/api/{b-systems,byteforce}/leads/import[/template]` routes in the table; the 5 warnings are the long-standing `src/lib/storage/index.ts` tracing ones (file untouched) |
| `npx playwright test` (FULL suite, its own build + seeded DB) | `231 passed (19.7m)`, `2 skipped`; `.last-run.json` `{"status": "passed", "failedTests": []}` |

- **76 files is exactly right:** the working tree holds 92 test files, and the
  16 not pushed are the 14 landing tests and the 2 launcher tests — counted,
  not assumed.
- **The 3 vitest skips:** the two landing-conditional guards of ADR-087 (no
  landing folder in a clean checkout, by design) and the accounting export's
  real-file case, which reads the gitignored reference archive.
- **The 2 Playwright skips** are `e2e/audit.spec.ts`, opt-in via `AUDIT=1`.
- **The Home-number fixes did get a browser run after all:** journey 1 reads the
  ByteForce "Won value" and "To be collected" tiles before and after a win, and
  passed against the count-on-change `AnimatedValue`.

### Run 104 — the deploy, verified (2026-10-25)

`efb6a24` pushed fast-forward over `71a7c4d`. Verified against production by
**endpoints that did not exist before**, not by chunk hashes:

| Probe (anonymous) | Before push | After |
|---|---|---|
| `GET /api/byteforce/leads/import/template` | `404` | `401` after 438 s |
| `GET /api/b-systems/leads/import/template` | `404` | `401` after 438 s |

`401` is the route's own `requireUser` answering, so the new build is live and
the import refuses an anonymous caller. Dark mode: `GET /login` now carries
`<html … data-brand="neutral" data-theme="system">`, and with `Cookie: theme=dark`
it carries `data-theme="dark"` — the server stamp, live. `/api/health`:
`"ok":true`, `"schemaCurrent":true`, `"pendingMigrations":[]` (this push has no
migration). **Not verifiable from outside:** the B-Systems Home's corrected
figures need an admin session; the founder will see "Won value" rise by the
B-Systems wins it used to miss.

## Run 105 — 2026-10-25 — ADR-090/091/092 + BUG-027: the launcher, the new Home, the glass sign-in, the board's import button, and the prefetch that undid a sign-out, one push

- Suites/commands: `npx tsc --noEmit`; `npx vitest run` (full, in the D:/CRM
  working tree; full, in the dashboard builder's copy; targeted, for the
  login); `npx playwright test` (full, in the dashboard builder's copy; the
  Home specs; `e2e/login-glass.spec.ts`; the existing sign-in specs); 48
  full-page Home screenshots; first-load motion frame capture; brand audits on
  the Home and on the login. Still to run: the coordinator's clean-checkout
  gate, including the FULL Playwright suite and the new `e2e/device-sweep.spec.ts`.
- Cases: working-tree vitest **2118 passed in 96 files**; dashboard builder's
  full Playwright **254 passed (22.2m), 2 skipped**; Home specs **28 passed**;
  `login-glass.spec.ts` **51 passed, 7 skipped**; login vitest **246 passed in
  10 files**; existing sign-in specs **20 passed**. **0 failed in every final
  run reported.** No full Playwright figure exists yet for the final working
  tree; that is the gate.
- Failures:
  - **BUG-027**, found by the full e2e run once ADR-090 made the impersonation
    spec navigate after "Back to admin". Fixed in this push; regression
    `e2e/session-prefetch.spec.ts`.
  - **One open investigation:** reduced motion set suite-wide turned
    `e2e/zoom.spec.ts`'s case "A5" red (below). Reverted to per-spec; not a bug
    filed.
  - Brand-audit findings on the login (first pass failed) and four Low findings
    on the Home, all fixed before the final runs.
- SPEC coverage touched:
  - §2: the chart stack deviation (ADR-091 §7).
  - §3: the launcher only narrows, through the real guards for 9 personas;
    the import wall on the board; the session cookie on prefetch (BUG-027).
  - §4: three scopes × three blocks for `--radius-panel` and
    `--color-chart-1..3`; zero literals in components; the login's colours
    from tokens only.
  - §6.5: every figure kept and backed by `dashboard.integration.test.ts`.
  - §13 widths: 320 / 375 / 390 / 768 / 1024 / 1440, plus real device profiles.
  - Journeys 1, 2 and 5 re-premised onto `data-value`; all five journeys sign
    in through `afterSignIn`.
  - No T-*/PP-*/P-* row changed. No SPEC §11 A-#.
- Verdict: **green at every point it was measured.** These are figures from
  three builders' trees and the working tree at different moments, not one run
  over the final tree. The push's verdict is the clean-checkout gate at the end
  of this run.

**Tree:** `main`, HEAD `f074751`, the D:/CRM working tree. It also carries the
uncommitted **landing work**, which stays local at the founder's instruction,
so every figure above is a working-tree figure.

### Part 1 — the app launcher (ADR-090) and the board's import button (ADR-088 addendum)

Working tree, after wiring the launcher's sign-in redirect, its header icon and
the board import button, **before the login patch**:

```
 Test Files  96 passed (96)
      Tests  2118 passed (2118)
```

`npx tsc --noEmit` → exit 0, after the login patch.

| Suite | Tests | What it would catch |
| --- | --- | --- |
| `src/lib/launcher/apps.test.ts` | 18 | a tile offered to the wrong persona; any of 64 role sets × 4 flag pairs offered a company it does not hold, a module tile out of step with `canUseModule`, a repeated tile; an href that resolves to zero or two `page.tsx` files (11 destinations, read off the disk); a greeting on the server's clock |
| `src/lib/launcher/launcher.integration.test.ts` | 27 | for 9 personas, ANY redirect while rendering a tile's destination through its real layout guard and page; anonymous, deactivated, pending or deleted accounts reaching `/apps`; a withheld door that is not really shut |
| `e2e/launcher.spec.ts` (new) | 8 | the founder's 7 tiles out of order; a tile that does not open its app; "All apps" not coming back; a sales rep shown more than 3 tiles; signed-out `/apps` not going to `/login`; sideways scroll or a tile under 44px at 320/375/768/1024 in EN or AR |
| `e2e/leads-import.spec.ts` | 8 (1 new) | the board's import button missing for the admin, showing the other company's menu, or appearing for internal sales |

- **No isolated pass figure was reported to the docs-keeper for
  `e2e/launcher.spec.ts` or the new board-import case.** The full Playwright
  run in the clean-checkout gate is what speaks for them.
- **The post-sign-in migration.** The builder reported 79 waits across 53 spec
  files converted to `afterSignIn(page, landing)`. A grep at writing time
  counts **83 `await afterSignIn(` call sites in 54 spec files**. That count
  includes the two new Home specs, the impersonation spec's two non-sign-in
  steps, and `e2e/i18n.spec.ts`'s **Arabic** sign-in, converted by hand
  afterwards because the migration script only matched the English "Sign in"
  click. The helper's landing table is strict: an unknown landing throws.

### Part 2 — the new Home (ADR-091)

Run by the dashboard builder, in its own copy of the tree:

- `npx tsc --noEmit` → exit 0.
- `npx vitest run` → `Test Files  96 passed (96)` / `Tests  2118 passed (2118)`.
- `npx playwright test` (FULL) → **`254 passed (22.2m)`, 2 skipped**,
  `.last-run.json` passed.
- The Home specs, re-run after the last CSS change → **`28 passed (2.8m)`**.
- **48 full-page screenshots** (B-Systems and ByteForce × 320/375/390/768/1024/1440
  × light/dark × EN/AR) → **0 horizontal overflow**.
- Every interactive Home element is at least **44px tall** at 320, 375 and 390.
- **42 first-load motion frames**: every KPI shows its server value in every
  frame. This is BUG-026's regression, measured.
- Brand audit **PASS**, after four Low findings were fixed.

New suites: `src/lib/dashboard/{periods,delta,geometry}.test.ts`,
`src/lib/services/dashboard.integration.test.ts`, `src/lib/crm/switch-target.test.ts`
(extended for `range`), `e2e/dashboard.spec.ts` (7) and `e2e/motion.spec.ts` (3).

- **BUG-026's gap is closed.** Run 104 recorded that `AnimatedValue` had no
  automated test. `AnimatedValue` is deleted, and `e2e/motion.spec.ts` → "first
  load: every KPI shows its server value from the first frame — no frame shows
  0" is now the test.
- **Re-premised, not weakened.** Journeys 1, 2 and 5 and
  `e2e/company-switch.spec.ts` read `data-value`, the server's figure, instead
  of polling animated text until it stopped moving. `e2e/byteforce-redirects.spec.ts`
  asserted the old "Home" h1 and now asserts the new heading.

### Part 3 — the glass sign-in (ADR-092)

- `npx tsc --noEmit` → exit 0.
- Vitest, `src/themes/login-glass.test.ts` plus the theme, brand and i18n
  sweeps → `Test Files  10 passed (10)` / `Tests  246 passed (246)`.
- `npx playwright test e2e/login-glass.spec.ts` → **`51 passed (1.6m)`, 7
  skipped**. The touch sign-in runs once by design, which accounts for the skips.
  - Sign-in by email, phone and touch; wrong password; all four errors; the eye
    toggle; tab order and visible focus in both themes.
  - No horizontal scroll at 320/375/768/1024 in EN and AR; the whole form on
    screen at 375×812 and 768×1024 even with an error showing.
  - Targets of at least 44px; Arabic mirroring; zero animations under reduced
    motion; smoked glass in dark; no other sign-in method on the page.
- The existing sign-in specs → **20 passed**.
- Measured: layout shift **0.0000**; page CSS 25.7 KB (5.3 KB gz); added client
  JS ≈3.2 KB min (≈1.3 KB gz).
- Brand audit: **failed** first, on five counts (two-colour gradients, ByteForce
  colours in the background, effects behind the logos, unsafe notch padding,
  letter spacing). All fixed; re-audit **PASS**.

### Part 4 — BUG-027, the prefetch that undid a sign-out

- **Found by** the full e2e run, on `e2e/impersonation.spec.ts`, once ADR-090
  made it navigate after "Back to admin": the next page load landed on the
  agent's board.
- **Diagnosed from the trace's network log:** about 20 prefetches, started
  under the agent's session, landed after the server action had set the admin's
  cookie, and each re-issued the agent's `authjs.session-token`.
- **Regression:** `e2e/session-prefetch.spec.ts`, 3 tests at the HTTP level, so
  the race needs no timing:
  - a prefetch response carries no session cookie;
  - a real page load still does (the sliding 24h kept);
  - a late prefetch carrying the pre-sign-out cookie cannot undo a sign-out.
- **No pass figure yet**; the gate runs it with the full suite.

### Part 5 — the phone and tablet round the founder asked for

`e2e/device-sweep.spec.ts` (new) answers *"do a complete round of testing to
make sure everything works perfectly for a phone interface and a tablet
interface also"*. It uses real device profiles rather than resized desktop
windows: `isMobile`, touch, a mobile user agent, and DPR 3 on phones and 2 on
tablets.

| Device | Viewport | DPR |
| --- | --- | --- |
| phone | 390×844 | 3 |
| small phone | 360×740 | 3 |
| tablet portrait | 768×1024 | 2 |
| tablet landscape | 1024×768 | 2 |

Each device runs twice, **light + English** and **dark + Arabic**, for 8 tests.
Each one opens `/login` (theme and direction stamped, no overflow), signs in,
and walks 13 founder screens: `/apps`, `/apps/reports`, both Homes, both CRM
boards, both Leads pages, the To-Do, the daily report, the partners pipeline,
`/accounting` and `/vault`. At every stop it requires:

- no redirect away;
- the page's h1 visible;
- no sideways scroll (overflow ≤ 1px);
- no header link or button under 32px in either dimension;
- a screenshot attached.

Across the walk, no console or page error.

**Results come in the clean-checkout gate below.** None are claimed here.

### The standing caveat, recorded again

`npx vitest run` in this repo **exits 0 even when tests fail**, because the
global-setup teardown swallows the status. Every vitest figure in this run is a
printed summary line, never an exit code.

### NOT RUN, honestly

- **No full vitest over the final tree.** The working tree's 2118 / 96 predates
  the login patch, and the login's 246 / 10 is a targeted subset. The gate's
  full run is the first to include everything.
- **No full Playwright over the final tree.** The 254 comes from the dashboard
  builder's own copy, so it cannot speak for anything changed in the main tree
  apart from it, including BUG-027's proxy fix and the i18n spec's conversion.
  The new specs `launcher`, `session-prefetch` and `device-sweep`, and the new
  board-import case, have no recorded pass figure yet.
- **Open investigation: reduced motion suite-wide breaks `zoom.spec` "A5".**
  With `reducedMotion: "reduce"` in `playwright.config.ts`, the zoom spec's
  "A5: the board does not jump sideways when the page gains a scrollbar" failed
  with a **15px** shift at **50%** zoom, which could not be reproduced by hand.
  Reduced motion is therefore set per spec (`dashboard.spec.ts` "reduce",
  `motion.spec.ts` "no-preference"), and the config is untouched. Cause
  unknown. "A5" is that spec's own case label: not SPEC §11 A-5, and not the
  dashboard audit's A5.
- **Known limit, not tested, not fixed:** a JWT issued before a sign-out stays
  valid until its expiry (BUG-027's out-of-scope note).
- **A counting note for the gate.** In Run 104 the clean checkout ran 76 of 92
  test files, because the 14 landing tests and the 2 then-unpushed launcher
  tests were absent. This time the launcher tests ship, so only the landing
  tests should be missing.

**Clean-checkout gate.** The 145 pushed paths (139 code + 6 docs, two of
them deletions: `StatCard.tsx`, `AnimatedValue.tsx`) were laid onto a fresh
`git worktree` at `f074751` — tracked files only, no landing and nothing
else local — with a REAL `npm ci` (no junctions) and no `.env` (a dummy
`DATABASE_URL`, a throwaway `AUTH_SECRET`).

| Check | Result (verbatim) |
|---|---|
| `npx tsc --noEmit` | `tsc exit: 0` |
| `npx vitest run` | `Test Files  83 passed (83)` / `Tests  1690 passed \| 3 skipped (1693)` — 83 is every test file in the copy, counted |
| `npx next build` | `build exit: 0`; `/apps` and `/apps/reports` in the route table |
| `npx playwright test` (FULL suite, own build + seeded DB) | `315 passed (30.9m)`, `9 skipped`; `.last-run.json` `{"status": "passed", "failedTests": []}` |
| after the brand-audit fixes (below), the 11 specs their CSS can reach — launcher, device-sweep, module-bar, qa-sweep, nav-slider, zoom, board-touch, dashboard, login-glass, accounting, vault | `116 passed (14.9m)`, `7 skipped`; `.last-run.json` passed; tsc 0 |

- **Skips:** vitest's 3 are ADR-087's two landing-conditional guards and the
  accounting export's real-file case (reads the gitignored archive).
  Playwright's 9 are `audit.spec.ts` (opt-in, 2) and `login-glass.spec.ts`'s
  touch sign-in, which runs once by design (7).
- **The phone and tablet round (the founder's request) — `e2e/device-sweep.spec.ts`,
  10/10:** 5 real device profiles (390×844 and 360×740 phones, a 740×360 phone
  held sideways, 768×1024 and 1024×768 tablets; touch, mobile viewport, DPR
  2–3, a mobile user agent) × (light + English, dark + Arabic), over `/login`
  and the founder's 13 screens. Every stop: no sideways scroll, no console or
  page error, its heading on screen, no header tap target under 32px; a
  screenshot attached to the report. **Its first runs failed, honestly:** the
  launcher's language/theme switches (26px), the B-Systems, Accounting and
  Vault home links on phones (23, 34 and 21px wide), the header Log out (31px)
  and the nav slider's chevrons (24×30) on tablets. All now take 44px on
  `pointer: coarse` (design-system.css, launcher.css). The desktop-width specs
  could never see these: a context without `hasTouch` reports `pointer: fine`.
- **BUG-027 — the first fix did not work, and the spec said so.** Keyed on
  `Next-Router-Prefetch`, which the proxy adapter strips; the regression spec
  failed (the late prefetch still got a session cookie) and the impersonation
  spec still timed out. Re-keyed on `Sec-Fetch-Dest: empty`; both green in the
  full run above.
- **Reviews before the push.** `spec-guardian` on the launcher + proxy: no code
  deviation; four doc corrections, all made (BUG-027's status now says "fixed
  over HTTPS and localhost, open over plain-http LAN"; the stale-token window
  between the launcher's live roles and the proxy's token roles is recorded in
  IMPLEMENTATION). `brand-auditor` on the launcher: FAIL with three Mediums —
  a ByteForce-orange cue and a 1.88:1 lavender cue on shared tiles, and white
  glyphs on orange — fixed (To-Do → `--color-success`, Partners →
  `--color-faint` 3.57:1, ByteForce icon → Ink cards with one white cue via
  `--color-on-dark`); Lows fixed: the "All apps" icon 44px on touch, header
  touch targets 44 not 40, the To-Do tick no longer mirrored in Arabic. Left
  open: the B-Systems icon's rounder corner (L5) and no test for launcher.css's
  contrast table (L6).

### Run 105 — the deploy, verified (2026-10-25)

`e457c3a` pushed fast-forward over `f074751`. Verified against production by
an address that did not exist before, not by chunk hashes:

| Probe (anonymous) | Before push | After |
|---|---|---|
| `GET /apps` | `404` | `307` → `/login` after 513 s (the launcher's own guard) |
| `GET /login` | the split form + billboard | the glass page (`lg-aurora`, `lg-blob--indigo`, `lg-blob--lavender`, `lg-badge` in the HTML) |

`/api/health`: `"ok":true`, `"schemaCurrent":true`, `"pendingMigrations":[]`
(this push has no migration); `GET /api/b-systems/leads/import/template` still
`401`. **Not verifiable from outside:** the launcher's tiles, the new Home, the
board's import button and BUG-027's fix all need a session; the founder sees
them on his next sign-in. The local preview (3210 / 5436) was stopped — it
served a build from before the import, and everything it showed is now in
production.

## Run 106 — 2026-10-26 — ADR-093/094/095: the glass frame, light and dark only, and one way to each page (LOCAL, not pushed)

- Suites/commands: `npx tsc --noEmit`, `npx vitest run` (full) and
  `npx playwright test` (FULL suite), each run by the two builders at the end
  of their own pass:
  - the **foundation agent** (ADR-093 glass + motion, ADR-094 the System theme
    removed);
  - the **navigation agent** (ADR-095).

  Also `brand-auditor` on both, and `spec-guardian` on the navigation.
  **No clean-checkout gate:** this work is local and not pushed.
- Cases:
  - Foundation: vitest **2263 passed, 1 skipped (2264) in 98 files**; full
    Playwright **334 passed (34.9m), 9 skipped**.
  - Navigation: vitest **2321 passed, 1 skipped (2322) in 98 files**; full
    Playwright **339 passed (34.5m), 9 skipped**.
  - `tsc` exit 0 in both. **0 failed in each final run reported.**
- Failures (none in shipped code, so no BUG id):
  - the foundation's first full e2e run had **12 failures**, all fixed;
  - the navigation's testing found **one CSS ordering bug**, fixed;
  - both brand audits **FAILED first** and were fixed.

  Detail below.
- SPEC coverage touched:
  - **§3:** permissions unchanged; `spec-guardian` confirmed every guard admits
    the same accounts. The launcher integration test now renders every
    **menu item** through the real guards, not only every tile.
  - **§4:** ten new colour tokens × light/dark and nine invariant tokens in all
    three scopes; zero literals in components; every glass contrast figure
    computed from the tokens; no `data-theme="system"` and no
    `prefers-color-scheme` rule in an app sheet.
  - **§5.8, §6, §7.1:** the navigation lines, superseded by ADR-095. SPEC.md
    now carries the amendment notes.
  - **§13 widths:** 320 and 601 (the sideways-scroll bug), 900 (the nav slider
    clip), plus the device sweep's real profiles.
  - All five journeys still sign in through `afterSignIn`, whose landing table
    now names each landing's launcher tile.
  - No T-*/PP-*/P-* row changed. No SPEC §11 A-#.
- Verdict: **green at every point it was measured, and LOCAL.** These are two
  builders' figures at the end of two passes, not one run over the final tree.
  The CRM and Accounting/Vault body polish (two more agents) is still changing
  the tree. A push needs the founder's preview first and then a clean-checkout
  gate like Run 105's.

**Tree:** `main`, HEAD `916ec65`, plus the uncommitted ADR-093/094/095 work and
the landing work, which is still local. Neither agent reported a separate copy
of the tree. The figures below are as each agent reported them.

### Part 1 — the glass frame and motion (ADR-093) and the System theme removed (ADR-094)

```
tsc exit 0
 Test Files  98 passed (98)
      Tests  2263 passed | 1 skipped (2264)
npx playwright test (FULL) → 334 passed (34.9m), 9 skipped; .last-run.json passed
```

| Suite | Tests | What it would catch |
| --- | --- | --- |
| `src/themes/glass-motion.test.ts` (new) | — (not reported) | a glass, glow or quiet-text contrast under its floor (every figure recomputed from the tokens); an animation outside `prefers-reduced-motion: no-preference`; a blur animated; frost on a card, row, column or tile; a `data-theme="system"` or `prefers-color-scheme` rule in glass.css/motion.css; a shell without `<RoutePending>`; a `loading.tsx` in any shell |
| `e2e/glass-frame.spec.ts` (new) | 7 (counted at writing) | the toggle offering anything but Light and Dark, or a `system` cookie not rendering light; a non-sticky header, or the phone sheet not covering the screen under it; the ground in front of content, not `aria-hidden`, or printing; anything clickable still moving after the entrance; the switch pill not sliding; any motion under reduced motion; no skeleton on a click, or a document that is not the whole page |
| `theme-tokens`, `theme-stamp`, `dark-components`, `core`, `login-glass` (changed) | — | a system selector or a `prefers-color-scheme` rule coming back; a theme value other than light/dark |

**The first full e2e run had 12 failures, all fixed:**

| # | Failure | Cause | Fix |
| --- | --- | --- | --- |
| 8 | the login's touch-target count | the System segment is gone (10 → 9) | the count updated, ADR-094 |
| 1 | the import menu's 44px items measured 43.6px | they were still scaling in mid-entrance | pop-ups no longer scale (ADR-093 §2) |
| 3 | `e2e/fallen-behind.spec.ts` (no-JS paint) and two others | `loading.tsx` streams the document: a skeleton forever without JS, content revealed a beat late with it | `loading.tsx` removed; `RoutePending` instead (ADR-093 §5) |

- **e2e for ADR-094:**
  - the login tab order loses its System stop, and its button count drops;
  - the phone menu's segment count goes from 8 to 7;
  - new assertions for exactly Light and Dark, and for a `system` cookie
    rendering light.
- **Brand audit: FAIL, then fixed.**
  - Two causes: logos over glass (now the solid 248px zone) and ByteForce's dark
    corner glow (now off). All the rest are Lows.
  - Its third Medium is ADR-093 itself.
  - Left open: the `byteforce-brand` skill's "orange on white text" line.

### Part 2 — one way to each page (ADR-095)

```
tsc exit 0
 Test Files  98 passed (98)
      Tests  2321 passed | 1 skipped (2322)
npx playwright test (FULL) → 339 passed (34.5m), 9 skipped; .last-run.json passed
```

| Suite | What it would catch |
| --- | --- |
| `src/lib/launcher/one-way.test.ts` (new) | a page with two menu-level ways in (tiles + Reports entries + every app menu), for 9 modelled accounts and 64 role sets × 4 flag pairs; a tile not opening its app's first menu item; a menu listing a page twice; an orphaned section page; a content link to a menu page in page code; the removed switches or a logo link coming back |
| `nav.test` (changed) | the menus or the header names drifting; the Partners & Agents menu offered to a non-admin |
| `apps.test` (changed) | an accounting report back on the Reports list; the To-Do tabs |
| `launcher.integration` (changed) | ANY redirect while rendering every **menu item**, through the real guards (the agent fixture gains a profile row) |
| `e2e/company-switch.spec`, `e2e/module-bar.spec` (rewritten) | the company switch or the module switch / phone bar **present** — they now assert the controls are gone |
| `e2e/nav-slider` (changed) | the nav not clipping at 900px; the zoom check, now on Accounting's 12 items |

- **Adjusted:** `qa-sweep`, `module-access`, `data-entry`, `daily-report`,
  `calendar`, `dashboard`, `launcher`, `device-sweep`, `glass-frame`,
  `search-cross-company`, `company-inventory`, `impersonation`, and
  `helpers/after-sign-in.ts` (each landing names its launcher tile and checks
  that it is shown).
- **Removed with their code:** `src/lib/crm/switch-target.test.ts`.
  `one-way.test.ts` is new, so the file count stays at 98.
- **Mutation, run by the agent:** re-adding To-Do to the admin menu, and a
  To-Do link on the dashboard, each turned `one-way.test.ts` red.
- **ADR-085's search hop:** its notice and its way back still pass e2e.
- **Found in testing and fixed:** a CSS ordering bug that caused a **5–26px
  sideways scroll at 320px and 601px**.
- **Brand audit:** one Medium, the app name wrapping on desktop, fixed; most
  Lows fixed. Still an advisory: "ByteForce CRM" in words beside the B-Systems
  mark.
- **`spec-guardian`:** every guard admits the same accounts. Its FAIL was only
  SPEC.md contradicting the new navigation. The coordinator answered it with
  "Amended by ADR-095" notes at SPEC.md §5.8 (line 194), §6 (line 204) and
  §7.1 (line 318), all verified at writing time.

### The standing caveat, recorded again

`npx vitest run` in this repo **exits 0 even when tests fail**, because the
global-setup teardown swallows the status. Every vitest figure above is a
printed summary line, never an exit code.

### NOT RUN, honestly

- **No run over the final tree.** The two figures come from two agents at the
  end of two passes. The foundation's 2263 predates the navigation's
  2321, and the body polish still running will change the tree again.
- **No clean-checkout gate, no `next build` figure, and no deploy.** The work is
  local at the founder's choice ("Preview locally first").
- **No local preview with demo data yet.** That is the next step, after the
  body polish.
- **No isolated pass figure was reported** for `glass-motion.test.ts`,
  `one-way.test.ts` or `glass-frame.spec.ts`. Only the full runs that contain
  them speak for them.
- **Vitest skips:** 1 here against 3 in Run 105's clean checkout. That is
  expected in a working tree that carries the landing folder, where ADR-087's
  two landing-conditional guards run. It was not re-derived for this run.
- **Still open from Run 105:** the zoom "A5" reduced-motion investigation. It
  was not revisited.

## Run 107 — 2026-10-26 — ADR-093–097 + BUG-028–032: the glass frame, light and dark only, one way to each page, the meeting form, and the bodies' motion, one push

- Suites/commands:
  - **ADR-096, the meeting form:** `npx tsc --noEmit` and a targeted
    `npx vitest run`.
  - **The CRM body agent (ADR-097 §1):** `npx tsc --noEmit`, the full
    `npx vitest run` twice, and the full `npx playwright test` twice.
  - **The Accounting/Vault body agent (ADR-097 §2):** `npx tsc --noEmit`, the
    full `npx vitest run`, the full `npx playwright test`, 192 screenshots, and
    a 320px sweep over all 22 module URLs in both languages.
  - `brand-auditor` on both areas.
  - **The coordinator's clean-checkout gate**, at the end of this run, is the
    authority for the push.

  ADR-093–095's own runs are in Run 106. They are not repeated here; the gate
  covers them.
- Cases:
  - **ADR-096 (targeted):** vitest **759 passed in 28 files**; `tsc` 0.
  - **CRM:** vitest, final run, **2361 passed / 1 failed (2362) in 101 files**;
    the earlier run, **2356 passed (2356) in 100 files**. Full Playwright: run
    1 **339 passed (35.9m), 9 skipped**; run 2 **337 passed / 2 failed**.
    `tsc` 0.
  - **Accounting/Vault:** vitest **2364 passed, 1 skipped (2365) in 102
    files**; full Playwright **339 passed (35.4m), 9 skipped**, with
    `.last-run.json` passed, device-sweep included. `tsc` 0.
- Failures:
  - **CRM vitest, final run, 1 failed:** the Accounting agent's
    `modules-css.test.ts`, which was still being written at the time. The
    Accounting agent's own final run has 102 files passed. **No BUG id.**
  - **CRM Playwright run 2, 2 failed, neither in shipped code, so no BUG id:**
    - `e2e/accounting.spec.ts:114`: a colour read 230 against an expected 231,
      while the Accounting agent was editing the same area in parallel. It
      passed in run 1 and on repeat. It is BUG-012's family (a sampled paint),
      not a new defect.
    - `e2e/qa-sweep.spec.ts:185`: a phone-menu segment measured **43.99998px**
      while the menu was still sliding open (ADR-093's phone-menu motion,
      unshipped until this push). It failed 1 time in 3. **The spec now waits
      for the menu to finish opening, 5/5.**
  - **BUG-028–032**, shipped defects found during the CRM body pass, all
    fixed:
    - BUG-028: done tasks were never struck through;
    - BUG-029: the Calendar's inset;
    - BUG-030: the won deal at 390px;
    - BUG-031: Ready-to-close contrast;
    - BUG-032: two marks that did not mirror in Arabic.

    No failing test found any of them.
- SPEC coverage touched:
  - **§4:** `crm.css` and `modules.css` held to ADR-093's law by
    `crm.test.ts` and `modules-css.test.ts`. §4.3's 135° is kept on the
    B-Systems hero. The ByteForce hero is drawn in the reading direction
    (ADR-097 §3).
  - **§5.8:** the To-Do's strike (BUG-028) and the optimistic tick.
  - **§6.2 / §6.3:** the Meeting setting fields and the Today-chip note
    (ADR-096). **T-2**'s group changed; the transition did not.
  - **V2 §3:** the agent meeting flow, pinned by
    `meeting-form.test.ts`.
  - **§13 widths and §15's 390px:**
    - 320px over the 22 module URLs;
    - the won deal at 390px (BUG-030);
    - the device sweep in the Accounting agent's full run.
  - **Journey 1** (`journey1-byteforce-full-cycle.spec.ts`) changed at its
    Meeting setting step.
  - No transition row in the engine changed. No SPEC §11 A-#.
- Verdict: **green at every point the agents measured, with each failure
  explained.** The figures come from two agents' trees and a targeted run at
  different moments, not from one run over the final tree. **The push's
  verdict is the clean-checkout gate below.**

**Tree:** `main`, HEAD `916ec65`, plus the uncommitted ADR-093–097 work, which
**ships in this push** on the founder's instruction (PROGRESS "2026-10-26
(later)"). The **landing work stays local** and must stay out of the pushed
paths, including its edits to `next.config.ts`, `prisma/schema.prisma`,
`src/lib/services/backup.ts` and `src/tests/db-reset.ts`.

### Part 1 — the meeting form (ADR-096)

```
tsc exit 0
 Test Files  28 passed (28)
      Tests  759 passed (759)
```

| Suite | Tests | What it would catch |
| --- | --- | --- |
| `src/components/internal/meeting-form.test.ts` (new) | 3 | a ByteForce payload that is not arranged, forwards a stale `technicalSupport`, or fails `meetingSchema`; a B-Systems internal-role payload that obeys the old toggle; the agent flow losing its "not agreed" answer |
| `e2e/journey1-byteforce-full-cycle.spec.ts` (changed) | — | an "Arranged?" step or a Technical support field back on the ByteForce lead page; Date not `required` |
| `e2e/fallen-behind.spec.ts` (changed) | — | the B-Systems board's drop window into Meeting Setting showing "Arranged?" or Technical support, or not showing Date and Time |

- **No isolated e2e figure was reported for the two changed specs.** Nobody
  reported whether the agents' full Playwright runs already contained them.
  The gate's full run certainly does.

### Part 2 — the CRM bodies (ADR-097 §1)

```
tsc exit 0
vitest (earlier)  Test Files  100 passed (100)   Tests  2356 passed (2356)
vitest (final)    Test Files  1 failed | 100 passed (101)
                  Tests  1 failed | 2361 passed (2362)
                  (the 1 = the Accounting agent's in-progress modules-css test)
npx playwright test (FULL), run 1 → 339 passed (35.9m), 9 skipped
npx playwright test (FULL), run 2 → 2 failed, 337 passed
  accounting.spec.ts:114 — a colour 230 vs 231 under the parallel Accounting edits; passed in run 1 and on repeat
  qa-sweep.spec.ts:185  — a phone-menu segment at 43.99998px mid-slide (1 in 3); the spec now waits for the menu to open, 5/5
```

| Suite | What it would catch |
| --- | --- |
| `src/themes/crm.test.ts` (new) | in `crm.css`: a `backdrop-filter`; a literal colour or an off-list `var()`; a coloured empty-state icon; a rule outside `@media screen`; a motion outside the reduced-motion fence; a keyframe moving anything but transform or opacity; a `forwards`/`both` fill; a loop, or an animation over 600 ms; a stagger over 250 ms; a hover lift outside `(hover: hover)`; an animated figure, or a count pill animated without `data-bump` (BUG-026); a sideways entrance; a physical left/right property; an unmirrored sideways inset shadow; a non-positive or system dark rule; the sheet loaded out of order or by another shell |
| `src/components/shared/BoardMotion.test.ts` (new) | the keyboard drag's arrow keys not jumping to the next column on screen, Arabic included |

### Part 3 — Accounting and the Vault (ADR-097 §2)

```
tsc exit 0
 Test Files  102 passed (102)
      Tests  2364 passed | 1 skipped (2365)
npx playwright test (FULL) → 339 passed (35.4m), 9 skipped; .last-run.json passed (device-sweep included)
```

- **192 screenshots:** 0 horizontal overflow, no console errors.
- **320px over all 22 module URLs, English and Arabic:** 0 overflow, and no body
  target under 44px.
- New suite: `src/components/accounting/modules-css.test.ts`, which holds
  `modules.css` to the same law. No isolated figure was reported.
- **Brand audit, as recorded in ADR-097 §3.**
  - The ByteForce hero now runs violet→orange in English. White on orange was
    3.34:1.
  - Under ByteForce, the Edit button, the resting ✓ and ⇄ use the link violet
    (orange text was 3.3:1).
  - Left for the founder: the B-Systems hero in Arabic (about 3.4–4.3:1).

### The standing caveat, recorded again

`npx vitest run` in this repo **exits 0 even when tests fail**, because the
global-setup teardown swallows the status. Every vitest figure above is a
printed summary line, never an exit code.

### NOT RUN, honestly

- **No run over the final combined tree before the gate.** The CRM agent's
  101 files and the Accounting agent's 102 come from different moments. The
  difference was not re-derived.
- **Vitest skips:** the Accounting run shows 1, which matches Run 106's
  working-tree note (the landing-conditional guard). The CRM run printed no
  skip. Neither was re-derived. The gate's clean checkout, without the landing
  folder, should show Run 105's pattern.
- **No regressions for BUG-028–032 that read what is on screen:**
  - the To-Do e2e still asserts the `line-through` class, not the computed
    strike;
  - the Calendar's inset, the won deal at 390px, the Ready-to-close contrast
    and the Arabic arrow have no dedicated test;
  - the 320px sweep covers the 22 module URLs, not the CRM's won deal.
- **No local preview with demo data.** The founder's instruction to push
  overtakes that step (PROGRESS "2026-10-26 (later)").
- **Still open from Run 105:** the zoom "A5" reduced-motion investigation. It
  was not revisited.

**Clean-checkout gate.** The push's 162 code paths (four of them deletions:
`CompanySwitch.tsx`, `EntitySwitch.tsx`, `switch-target.ts` and its test) were
laid onto a fresh `git worktree` at `916ec65` — tracked files only, no landing
and nothing else local — with a REAL `npm ci` (no junctions) and no `.env` (a
dummy `DATABASE_URL`, a throwaway `AUTH_SECRET`). The docs written after the
copy was made change no code.

| Check | Result (verbatim) |
|---|---|
| `npx tsc --noEmit` | `tsc exit: 0` |
| `npx vitest run` | `Test Files  88 passed (88)` / `Tests  1903 passed \| 3 skipped (1906)` — 88 is every test file in the copy, counted |
| `npx next build` | `build exit: 0` (`✓ Compiled successfully`) |
| `npx playwright test` (FULL suite, its own build + seeded DB; includes `device-sweep`, `glass-frame`, `one-way` guards' e2e twins, the meeting-form assertions) | `327 passed (35.0m)`, `9 skipped`; `.last-run.json` `{"status": "passed", "failedTests": []}` |

- **327, not the agents' 339:** the agents ran in copies of the working tree,
  which holds the local landing work and its 12 browser tests; the clean
  checkout has neither.
- **Skips as before:** vitest's 3 (ADR-087's two landing-conditional guards,
  the accounting export's real-file case); Playwright's 9 (`audit.spec.ts`
  opt-in, and `login-glass`'s touch sign-in that runs once by design).
- **Both run-2 failures from the CRM agent's log are gone on the final code:**
  `accounting.spec.ts:114` (a colour read under the parallel Accounting edits)
  and `qa-sweep.spec.ts:185` (the phone menu measured mid-slide — the spec now
  waits for it to open).

### Run 107 — the deploy, verified (2026-10-26)

`7b4c345` pushed fast-forward over `916ec65`. This push adds no new route, so
the probe was a change visible to an anonymous visitor:

| Probe (anonymous) | Before push | After |
|---|---|---|
| `GET /login` theme toggle | `title="System"` (pressed), `"Light"`, `"Dark"` | `"Light"`, `"Dark"` only — System gone (ADR-094) |
| the CSS chunks `/login` links | — | three of four carry `--color-glass`, `-chrome`, `-edge`, `-highlight`, `-quiet`, `-strong` and `--ease-spring` (ADR-093); none carries a `data-theme="system"` selector |

**The deploy took longer than the 30-minute watch** that was armed for it (the
earlier pushes landed in 7–9 minutes); the change was confirmed by a manual
probe after the watch expired. `/api/health`: `"ok":true`,
`"schemaCurrent":true` (this push has no migration); `GET /apps` still `307`
to sign-in. **Not verifiable from outside:** the one-way navigation, the
meeting form and the screen motion need a session — the founder sees them on
his next sign-in.

## Run 108 — 2026-11-08 — ADR-098–102: assigned leads only, ByteForce leads owned by accounts, the follow-up hand-over, the ownership backfill, and the Users app, one push

- Suites/commands: the implementing agent ran these in a copy of the working
  tree served on port 3160:
  - `npx tsc --noEmit`;
  - the full `npx vitest run` (the final run is quoted below);
  - the full `npx playwright test`, three times (the third was green);
  - `spec-guardian` on the change, and `brand-auditor` on the visual changes
    with 64 screenshots (light/dark × EN/AR × 390/1440).

  **The coordinator's clean-worktree gate**, at the end of this run, is the
  authority for the push.
- Cases:
  - **`tsc`:** exit 0.
  - **vitest:** `Test Files  105 passed (105)` / `Tests  2387 passed (2387)`
    (Duration 287.26s).
  - **Playwright, full suite, final run:** `9 skipped` / `345 passed (39.0m)` /
    `EXIT 0`. `.last-run.json` reads `{"status":"passed","failedTests":[]}`.
- Failures: two earlier full Playwright runs failed. **None of the failures was
  in shipped code, so there is no BUG id.** Each was a stale expectation, a bug
  in a new test, or a defect in the new, unshipped control.
  - **Run 1:** `3 failed`, `342 passed (38.8m)`, `9 skipped`, `EXIT 1`.
    - **`e2e/follow-up-about.spec.ts:59`**, "B-Systems: the full follow-up form
      says ABOUT, hints a topic, and has no Owner".
      - *The failure:* `getByLabel('Owner')` expected 0 and received 1.
      - *The cause:* the new hand-over select sat inside its `<label>`. That
        folded the selected option into the control's accessible name, "Hand
        this follow-up to Keep the current owner", so the spec's "no Owner
        field" check matched it.
      - *The fix, in the app:* in `AssignToField.tsx` the label now points at
        the select (`htmlFor`) instead of wrapping it, and the hint is tied by
        `aria-describedby`. The spec is unchanged.
    - **`e2e/leads-export.spec.ts:48`**, "the founder sees BOTH buttons on the
      Leads page — on either company's screen". It looked for the rep-card link
      "Laila Mostafa" on the ByteForce Leads page, which now shows owner cards.
      A stale expectation; the spec was updated.
    - **`e2e/security-rbac.spec.ts:248`**, "assigned leads only: unassigned
      leads are the admin's — sales and ByteForce staff are refused them" (a new
      case). It timed out at 60 s waiting for a `[data-deal-card…]` locator. A
      bug in the new test; its locator was fixed.
  - **Run 2:** `1 failed`, `344 passed (38.4m)`, `9 skipped`, `EXIT 1`.
    `security-rbac.spec.ts:248` failed again with the same timeout. The step
    that reads the sales user's own card ran on the 404 page the step before
    had opened. The test now goes back to his board first.
  - **Intermediate vitest runs** printed failures while the tests that pinned
    the old behaviour were being updated.
    - One printed `Test Files  15 failed | 87 passed (102)` /
      `Tests  45 failed | 2320 passed (2365)`.
    - The last red one printed `1 failed | 104 passed (105)` /
      `1 failed | 2385 passed (2386)`: `src/themes/crm.test.ts` › "every rule
      sits inside an @media screen". A new rule sat outside it, and it was
      fixed before the final run.
- SPEC coverage touched:
  - **§3:** the rule, and the admin-only ByteForce dashboard, exports and
    imports. **A-8:** ByteForce's admin is an account holding both roles.
  - **§5.8:** the To-Do's scope.
  - **§6.1, §6.3, §6.4, §6.5:** owner cards, the Owner on the cards and the
    detail, Clients scoped to own leads, the admin-only dashboard.
  - **§7.1, §7.4 and A-6:** sales own-only, and partner-sourced leads with no
    "Assign to rep".
  - **Journeys:** journey 1 now runs as the founder (the ByteForce admin), and
    journey 2 uses the founder plus Sara. Sara now lands on her own board.
  - **No transition row in the engine changed.** The hand-over rides on the
    follow-up group.
- Verdict: **green on the agent's final run, with every earlier failure
  explained.** The push's verdict is the clean-worktree gate below.

**Tree:** `main`, HEAD `e553241`, plus the uncommitted ADR-098–102 work, which
ships in this push. `prisma/schema.prisma` is not part of it: the backfill is a
migration folder of its own, and the schema is unchanged by this work.

### New tests

Cases are counted with a grep at writing time.

| File | Cases | What it would catch |
| --- | --- | --- |
| `src/lib/auth/lead-scope.test.ts` | 3 | the company-admin rule wrong in either company; the in-memory predicate and the database filter disagreeing for any role subset; a scope other than "all" for the admin or "own" for everyone else |
| `src/lib/services/assigned-only.integration.test.ts` | 14 | an unassigned lead reaching a non-admin anywhere: the B-Systems board, To-Do, search hop, mentions or lead detail; the ByteForce board, owner cards, Clients, To-Do or lead wall. Also: an out-of-scope meeting shown in full; a handed-away lead not redacted in the daily report (both companies); sales seeing the whole internal bucket's wins; a non-admin export or import; the wrong creation defaults. On the ByteForce assign route: staff admitted, an invalid target accepted, or the log, bell or undo skipped. On the hand-over: not in one transaction; carried by a non-follow-up move; not given back by undo; anything written on "Keep the current owner". Finally: select options the server would refuse |
| `src/lib/services/assigned-leads-backfill.integration.test.ts` | 2 | the migration file, run as shipped, changing a row it should not, or getting a branch wrong. The branches: a matched, ambiguous or unmatched card; a sales, admin, pending or inactive creator; an already-owned lead; an admin-bucket lead; a ByteForce card naming the admin; archived leads. Also: no history row or a duplicate one, a bumped `updatedAt`, or anything changing on a second run |
| `e2e/follow-up-handover.spec.ts` | 2 | the admin's hand-over to Omar not putting the lead in Omar's Following Up column and on his To-Do; on ByteForce, a hand-over to Sara of an unassigned lead not moving it to her |
| `e2e/security-rbac.spec.ts` (new case at line 248) | 1 | sales or ByteForce staff reaching an unassigned lead, sending a hand-over by hand, or calling the ByteForce assign route |

**Updated:**
- **17 vitest files**, including assign, calendar, comments, company-scope,
  daily-report, dashboard, the export and import walls, same-stage, todo,
  todo-done-routes, whatsapp, search-hop, nav, apps, one-way and bsystems.
- **About 27 e2e specs** plus `e2e/helpers/after-sign-in.ts`.
- **The seed** (`prisma/seed.ts`) gives every persona sensible leads:
  - Sara owns Cairo Fresh Foods, Textiles, Logistics and Medical Group;
  - Omar owns the Delta equivalents;
  - Grand Hotels and Motors stay unassigned in both companies.

### The standing caveat, recorded again

`npx vitest run` in this repo **exits 0 even when tests fail**. The implementing
agent saw it again on this change. Every vitest figure above is a printed
summary line, never an exit code.

### NOT RUN, honestly

- **No run of the backfill over production-shaped data.** How many live leads it
  will hand out, and to whom, is unknown until it runs. The integration test
  proves the rule, not the count. After the deploy, a handed-out lead's History
  should show "Owner set when leads became assigned-only".
- **No twin of the backfill on the backup-restore path, and no test of
  restoring a pre-deploy backup** (ADR-101 §7).
- **The 64 screenshots were reviewed by brand-auditor**, not compared with a
  baseline.

### Clean-gate (pushed set)

The push's 115 code paths (105 changed, 10 new — among them the SQL-only
migration folder `20261108120000_assigned_leads_only`; no deletions) were laid
onto a fresh `git worktree` at `e553241`. That means tracked files only, with no
landing work, and none of the four locally-dirty files (`next.config.ts`,
`prisma/schema.prisma`, `backup.ts`, `db-reset.ts`): the schema the gate ran
against is the committed one. It used a REAL `npm ci` (no junctions) and no
`.env` (a dummy `DATABASE_URL`, a throwaway `AUTH_SECRET`).

| Check | Result (verbatim) |
|---|---|
| `npm ci` | `npm ci exit: 0` |
| `npx tsc --noEmit` | `tsc exit: 0` |
| `npx vitest run` | `Test Files  91 passed (91)` / `Tests  1925 passed \| 3 skipped (1928)` — 91 is every test file in the copy, counted |
| `npx next build` | `build exit: 0` (`✓ Compiled successfully in 15.0s`) |
| `npx playwright test` (FULL suite, its own build and seeded DB; includes `follow-up-handover`, `launcher`, `security-rbac`, `device-sweep`) | `333 passed (37.4m)`, `9 skipped`; `.last-run.json` `{"status": "passed", "failedTests": []}` |

- **91 files / 1925 tests, not the agent's 105 / 2387:** the 14 landing test
  files exist only in the working tree. **333 browser tests, not 345:**
  `e2e/landing.spec.ts`'s 12.
- **Skips as before (Run 107):** vitest's 3 and Playwright's 9.

**The leak review, then BUG-033.** An independent read-only sweep of every lead
read and write, done while the gate ran, found no leak in ADR-098's code. It
found three ways around the rule that predate it:
1. A B-Systems admin can impersonate any account.
2. A B-Systems admin can grant himself `byteforce_staff`.
3. The Agents page lists an agent's leads with no company filter.

The first two are existing admin powers, put to the founder in PROGRESS. The
third is BUG-033, fixed by a one-line company filter plus a regression test.

**Targeted re-gate of the BUG-033 fix** (the same worktree, with the fix, its
test and the docs copied in):

| Check | Result (verbatim) |
|---|---|
| `npx tsc --noEmit` | `tsc exit: 0` |
| `npx vitest run` partners + assigned-only + company-scope + brand-tokens | `Test Files  4 passed (4)` / `Tests  69 passed (69)` |
| `npx playwright test` partners-agents, company-inventory, security-rbac, data-entry, device-sweep, qa-sweep (the specs that open `/b-systems/agents`; own build + seeded DB) | `31 passed (11.6m)`; `.last-run.json` `{"status": "passed", "failedTests": []}` |
| Mutation: the filter removed, the new test alone | `AssertionError: expected [ 'Agent ByteForce Lead', …(1) ] to deeply equal [ 'Agent B-Systems Lead' ]` / `Tests  1 failed \| 29 skipped (30)`. The file was then restored, byte-identical to the pushed one (`cmp`) |

The fix is a single `where` on a relation read. The full suite above ran
without it, and the targeted re-gate covers every spec that renders the page.

## Run 109 — 2026-11-14 — ADR-103/104: the Users app for every account (My account), Assign on every row, and the pre-push review fixes, one push

- Suites/commands:
  - **In the working tree** (with the local landing work present): `npx tsc
    --noEmit`, the full `npx vitest run`, and, after the review fixes, the
    affected vitest files.
  - **The clean-worktree gate** (the authority for the push, below): `npm ci`,
    `prisma generate`, `tsc`, the full vitest twice, the full Playwright twice
    and a targeted Playwright re-gate.
  - **Reviews:** `spec-guardian` on the permissions and the SPEC, `brand-auditor`
    on the new screens. Both returned FAIL; every required finding was fixed
    before the gate's final run (ADR-103 §6).
  - **Screenshots, from the gate's own build:** 72 — the launcher, All users,
    the admin's My account, B-Systems Leads with Assign owner and its dialog,
    ByteForce Unassigned with its Owner column, a sales rep's launcher and My
    account, and an agent's My account — × light/dark × EN/AR × 390/1440. Each
    page also asserted no horizontal page scroll: `8 passed (3.2m)`. Reviewed by
    eye: the phone tables scroll inside their cards, as every table does.
- Cases:
  - **Working tree:** `tsc` clean; vitest `Test Files  106 passed (106)` /
    `Tests  2406 passed (2406)` (it includes the local landing tests); after the
    review fixes, the 19 affected files: `Tests  453 passed (453)`.
  - **Clean gate:** see the table below.
- Failures:
  - **`e2e/users-app.spec.ts:45`** (a new test), in the gate's full run: a
    strict-mode violation. `getByRole('alert')` resolved to TWO elements — the
    form's own alert, which said exactly what it should ("That email belongs to
    another account"), and Next's `#__next-route-announcer__`, a `role="alert"`
    div that is on every hydrated page. **A bug in the new test, not in the
    app, so there is no BUG id.** The spec now finds alerts and statuses by
    their text (IMPLEMENTATION.md, the Users app's gotcha 6), and the re-gate
    below is green.
  - **BUG-034** (brand-auditor, open): the light neutral focus ring is under
    3:1. It is older than this change and not fixed in it.
- SPEC coverage touched: §3 (who may change what about an account — the admin
  everybody's, everybody his own); §4.4, §6 intro, §7.1, §8.1, §8.4 and §11 A-10
  (each with an "Amended by ADR-103/104" note); ADR-098's visibility rule
  re-run unchanged (`assigned-only.integration.test.ts`, `follow-up-handover`,
  `security-rbac`).
- Verdict: **PASS.** On the pushed set: `tsc` clean, 1953 vitest cases, the
  full Playwright suite (337 passed; the one red was a new test's locator, fixed
  and re-gated green, 21 of 21), and no horizontal scroll in 72 screenshots.

### What the new tests pin

| File | Tests | Fails if… |
|---|---|---|
| `src/lib/services/my-account.integration.test.ts` | 20 | a person cannot rename himself or change his email/phone/password; a body's `roles`, module flags, `active`, approval or another account's id changes anything; a clash is not 409; both identifiers can go; an invalid value is accepted; an agent's name is not first + last, or his phone can go; a partner can rename his company's login; the pinned admin's email or password moves (My account or the admin's editor); a healer address can be taken (My account, Add user, the editor); an admin-made agent or a former agent is treated as an agent; a signed-out or deactivated caller gets through; a non-agent reaches the CV route; an impersonated edit is not labelled "(via …)" |
| `src/lib/services/assign-roster.integration.test.ts` | 3 | the Assign dialog offers anyone outside each company's set (B-Systems: live agents, partners, internal sales; ByteForce: live staff, the admin as "(me)" only where asked), or anyone `resolveAssignee` would refuse, or labels in the wrong language |
| `src/lib/launcher/launcher.integration.test.ts` (4 new) | — | `/users` lets in an anonymous, deactivated, pending or roleless account; the admin's default view is not All users or `?tab=me` is not his account; ANY `?tab=` gives a non-admin the table; the account shown is not the session's |
| `src/lib/launcher/apps.test.ts`, `one-way.test.ts`, `src/lib/crm/nav.test.ts`, `legacy-routes.test.ts` | — | the Users tile is not every account's, last and neutral, at `/users`; a page gains a second door; Profile is back in a CRM menu; the old addresses do not map to `/users` and `/users?tab=me` |
| `e2e/users-app.spec.ts` | 5 | the journeys above in a browser: a fresh sales account renames himself, changes phone and password and signs in by the new phone with the new password (and the admin's table shows the new password); an agent's profile fields and no Profile menu item; data entry's two tiles; Assign owner on a B-Systems Leads row and on a ByteForce Unassigned row, and the new owner then sees the lead; no Assign column on a teammate's own list |

### Clean-gate (pushed set)

The push's 53 changed or new paths and 8 deletions (the two shell pages, the
three `/api/b-systems/profile` routes, `profileForms.tsx`, and the two Users
components that moved to `src/components/users/`) were laid onto a fresh `git
worktree` at `5440df3`: tracked files only, no landing work, none of the four
locally-dirty files (`next.config.ts`, `prisma/schema.prisma`, `backup.ts`,
`db-reset.ts`). A REAL `npm ci`, no junctions, no `.env` (a dummy
`DATABASE_URL`, a throwaway `AUTH_SECRET`). No migration in this push; the
schema is the committed one.

| Check | Result (verbatim) |
|---|---|
| `npm ci` | `added 314 packages in 50s` / `exit 0` |
| `npx prisma generate` | `generate exit 0` |
| `npx tsc --noEmit` (before the review fixes) | `tsc exit 0` |
| `npx vitest run` (before the review fixes) | `Test Files  92 passed (92)` / `Tests  1944 passed \| 3 skipped (1947)` |
| `npx playwright test` (before the review fixes) | **stopped by hand at `[94/347]`, 0 failed**, to take the review fixes — not a result |
| `npx tsc --noEmit` (final set) | `tsc exit 0` |
| `npx vitest run` (final set) | `Test Files  93 passed (93)` / `Tests  1953 passed \| 3 skipped (1956)` (Duration 265.68s) |
| `npx playwright test` (final set, FULL suite, its own build and seeded DB) | `1 failed` (`users-app.spec.ts:45`, above) / `9 skipped` / `337 passed (36.8m)` / `EXIT 1` |
| re-gate after the test fix: `users-app`, `launcher`, `security-rbac` | `21 passed (3.0m)` / `EXIT 0`; `.last-run.json` `{"status": "passed", "failedTests": []}` |
| byte-compare of the pushed code against the gate's copy (`cmp`) | `code files identical: 48, different: 0`; the 8 deletions absent from both trees. The docs (SPEC.md and `docs/`) were finished after the gate and are not code |

The 3 skipped vitest cases are the same three as Run 108's gate.

### NOT RUN, honestly

- **Production.** The 2026-11-08 push (5440df3) has still not deployed (the
  probe answers 404, the old build), so neither it nor this push has been seen
  live. Verify after the host deploys: `POST /api/byteforce/leads/probe/assign`
  → 401; anonymous `GET /users` → 307 to `/login` (404 on the old build);
  `/b-systems/users` → 307 to `/users`; `/api/health` `schemaCurrent: true`,
  `pendingMigrations: []`.
- **No e-mail confirmation of a changed sign-in email** — there is no mail in
  the product (ADR-103, needs founder confirmation).
- **The screenshots were reviewed by eye and by the page's own checks** (no
  horizontal scroll), not against a baseline.

### Run 109 — the deploy, NOT live yet (2026-11-14)

`40e6ed7` went out fast-forward over `5440df3` at about 12:45Z. Neither push has
deployed: at 21:13Z, about 8½ hours after this push and six days after
`5440df3`'s, production still served the build from before 2026-11-08.

| Probe (anonymous, 21:13Z) | Old build | `5440df3` / `40e6ed7` | Answered |
|---|---|---|---|
| `GET /users` | 404 | 307 to `/login` | **404** |
| `POST /api/byteforce/leads/probe/assign` | 404 | 401 | **404** |
| `GET /b-systems/users` | 307 to `/login` | 307 to `/users` | **307 to `/login`** |
| `GET /login` | 200 | 200 | 200 |

- **Two one-minute watches, 20:09Z–21:13Z.** The first ended on a false
  "LIVE": curl printed `000` (no network) as this machine woke from sleep. The
  second counted only a 307, 302 or 303 on `/users`, and ended `still old after
  60 checks (21:13Z): last /users=404`.
- **`/api/health` at 21:15Z:**
  - HTTP 200, `ok: true`, `schemaCurrent: true` and `pendingMigrations: []`,
    measured against the OLD build's own migration folders;
  - `build.commit: null`, `knowsAdmins: ["admin@byteforce.com"]`;
  - the admin present, active and approved;
  - the headers say `Server: cloudflare` and name no host.
- **Uploads (BUG-004's host action is still pending):** `uploads.dir`
  `/app/uploads`, `persistentDirConfigured: false`, **9 attachments, 9
  missing**. Every stored file is an `Attachment` row: recordings, CVs,
  proposal and contract PDFs, payment proofs, vault files.
  - So the coming redeploy erases nothing that still exists.
  - Without a volume, every redeploy after it erases whatever was uploaded in
    between.

**Ruled out from the repo** (adds to Run 108's list):

- **Build inputs.**
  - Since `7b4c345`, the last push seen live (Run 107), the only change
    outside `src/` and the docs is the migration
    `20261108120000_assigned_leads_only`.
  - `package.json`, `package-lock.json`, `scripts/` and the committed
    `next.config.ts` are unchanged.
  - The repo root has no host file: no Dockerfile, Procfile, nixpacks,
    railway or render config.
  - `/api/health` and `src/lib/storage` are unchanged too. `e2e/health.spec.ts`
    passed in Run 109's gate: the new build answers 200 `ok: true` on a
    migrated, seeded database.
- **Letter case, which only Linux enforces.** All 2,843 local imports in the
  634 committed source files at `40e6ed7` resolve with exact case. No two
  committed paths differ only in case. The 22 imports that resolve to nothing
  are `generated/prisma/client`, which `prisma generate` writes during the
  build.
- **The migration on real rows.**
  - Both test setups run `prisma migrate deploy` on a fresh embedded
    PostgreSQL 18 before any row exists.
  - `assigned-leads-backfill.integration.test.ts` replays the file's own text,
    `BEGIN`/`COMMIT` included, over sample leads, cards and accounts (two
    cases, a second run included).
  - Read by hand against the table as the migrations built it:
    - The history insert fills every `NOT NULL` column of `ActivityLog`:
      `id`, `entityType`, `entityId`, `actorLabel`, `action`, `trigger`,
      `createdAt`. Its other three columns are nullable.
    - Every column it fills is `TEXT`, so there is no enum cast.
    - An id clash is `ON CONFLICT (id) DO NOTHING`.
    - Every new owner id is read from `"User"`, so the foreign key holds.

**Only the hosting panel can show:**

- whether the host started a build for either push;
- if it did, whether the build failed or the new container was refused at
  start.

A host that health-checks `/api/health` keeps the old container when the new
one answers 503. The health route is unchanged, so the only new way to a 503 is
an unapplied migration, and nothing above finds a way for this one to fail.

**Founder action:** open the deployments for 2026-11-08 and 2026-11-14.

- If there are none, reconnect the GitHub trigger or redeploy `main`.
- If one failed, the last lines of its log say why.

## Run 110 — 2026-11-15 — ADR-105–108: mass assign from Users, Back to the CRM board, "Mark ready to close" and the meeting outcome removed

- **Suites:** tsc, the full vitest, and the full Playwright suite (its own build and seeded DB). Then a re-gate after the second spec review's doc and comment fixes and an e2e helper fix.
- **Where:** a fresh `git worktree` at `59bef4f` with the push set laid on it:
  - tracked files only;
  - no landing work, and none of the four locally dirty files;
  - a REAL `npm ci` (`added 314 packages in 50s`), no junctions;
  - a dummy `DATABASE_URL` and a throwaway `AUTH_SECRET`.
  - No migration in this push.

### New and changed tests

| Where | Tests | What they pin |
|---|---|---|
| `mass-assign.integration.test.ts` (new) | 18 | Both CRMs handed over in one press:<br>- the owner bucket rule per company, with an admin who also sells landing in the admin bucket;<br>- one `assigned` row per lead;<br>- ONE summary bell, and a single lead's own deep-linked bell;<br>- a lead already his is counted, not rewritten;<br>- self-take rings nobody.<br>Undo:<br>- one step, every lead back to its own previous owner, across both companies;<br>- all or nothing when one lead was touched or deleted, or a previous owner deleted;<br>- only the author can undo.<br>Refusals:<br>- another company's lead reads as 404, like a missing one;<br>- an unownable company, an archived lead, a deactivated person and a non-admin are refused;<br>- 1 to 500 leads per request.<br>The list:<br>- who gets the button;<br>- the candidate list and its filters;<br>- stages per pipeline (ByteForce never Negotiation; Open = each pipeline's own terminals);<br>- filter parsing. |
| `launcher.integration.test.ts` | +1 | `?assign=` renders the mass-assign view for the admin only. `?tab=me` wins, and every other persona gets My account. |
| `one-way.test.ts` | +1, and the sweep widened | `BACK_TO_BOARD` (ADR-106): exactly one back link on each lead page and none elsewhere. The sweep now sees `/users` links (`${USERS_PATH}`). |
| `transition.test.ts` | rewritten | T-6/T-7/T-8, B-7, the PP-3 outcome rows, the no-show and attended-postpone rows are replaced by ADR-108's:<br>- Next action from Meeting Setting reaches every former destination, each with its group (`after_meeting` on both lead pipelines);<br>- Reschedule meeting is a new record;<br>- `meeting_outcome` is refused (`unknown_action`) on all three pipelines;<br>- Won stays walled for reps. |
| `leads` / `partners` / `todo` / `daily-report` / `backup-lead-log` integration | updated | The outcome steps become Next action or Reschedule meeting:<br>- the API schemas refuse `meeting_outcome`;<br>- the To-Do reads "moved" after a meeting, "superseded" after a reschedule (to tomorrow it leaves Today; later today the new meeting is the task);<br>- a LEGACY outcome still reads. |
| `bsystems` / `undo` / `dashboard` / `push` / `daily-report` integration, `push.test`, `daily-report-phrases.test` | updated | Ready to close is gone:<br>- a LEGACY `lead_ready` entry still undoes;<br>- Needs you is the sign-ups only;<br>- the push types are five;<br>- old `B-RTC` rows still read. |
| `e2e/mass-assign.spec.ts` (new) | 4 | Users row → Assign leads → search → select all → assign three leads of both CRMs. Then:<br>- the person sees them on both boards with one bell;<br>- Undo gives them back.<br>Also:<br>- data entry has no button, and the address says why;<br>- a sales account gets My account and a 403 from the API;<br>- Back to the CRM board in both companies. |
| `notifications.spec.ts` | rewritten setup | The two unread rows now come from a data-entry account's "needs an owner" broadcast. They used ready to close. |
| `journey1`, `journey3`, `journey4`, `todo-done`, `security-rbac`, `data-entry` | updated | Next action instead of the outcome; no "Mark ready to close"; the reschedule supersedes; the retired `/ready` route is no longer probed. |

### Clean-gate (pushed set)

| Check | Result (verbatim) |
|---|---|
| `npx prisma generate` | `generate exit 0` |
| `npx tsc --noEmit` | `tsc exit 0` |
| `npx vitest run` | `Test Files  94 passed (94)` / `Tests  1971 passed \| 3 skipped (1974)` |
| `npx playwright test` (FULL suite) | `3 failed` / `9 skipped` / `339 passed (38.2m)` / `EXIT 1` |

**The 3 failures were one test-helper bug, in the new spec only.** `e2e/mass-assign.spec.ts`'s `makeLead` posted a B-Systems lead without `companyName`, which B-Systems requires (`Expected: 201 / Received: 400`, "create MassPick BS One"). It stopped three of its four tests before they began. Fixed by giving every lead a company name.

### Re-gate (after the second spec review's fixes and the helper fix)

The review's fixes were SPEC/ADR/IMPLEMENTATION text, code COMMENTS, and unit and integration tests; no behaviour changed. 21 files changed after the first copy.

| Check | Result (verbatim) |
|---|---|
| `npx tsc --noEmit` | `tsc2 exit 0` |
| `npx vitest run` | `Test Files  94 passed (94)` / `Tests  1972 passed \| 3 skipped (1975)` |
| `npx playwright test` mass-assign, users-app, todo-done, journey1, journey3, launcher, security-rbac | `1 failed` / `30 passed (4.4m)`: `mass-assign.spec.ts:48`, `getByLabel('CRM', { exact: true })` — element(s) not found. A locator bug: the combobox is there, but its wrapping label's text also holds the options. Now looked up by role. |
| `npx playwright test e2e/mass-assign.spec.ts` (after the locator fix) | `4 passed (1.5m)` |
| byte-compare of the pushed set against the gate's copy (`cmp`) | `identical: 76, different: 0`; the deleted `/ready` route is absent from both |

The 3 skipped vitest cases are the same three as Runs 108 and 109.

### Locally (the working tree, with the landing work in it)

- **vitest:** `Test Files  108 passed (108)` / `Tests  2433 passed (2433)`.
- **A targeted Playwright run here did not start.** The webServer build passed its 300 s timeout in this tree, which also holds the landing pages. The clean worktree builds within it.

### NOT RUN

- **Production.** The host still serves the build from before 2026-11-08 (Run 109's deploy section). None of this has been seen live.
- **Screenshots of the new view** were not taken this round. The brand audit read the code and the tokens; `e2e/mass-assign.spec.ts` drives the view at the default desktop size only.

### Runs 108–110 — the deploys, verified (2026-11-15 and 2026-11-16)

The host started deploying again after six days without a deploy (Run 109, "the deploy, NOT live yet"). Nothing on the repo side changed; presumably the founder acted in the hosting panel.

| Probe (anonymous) | Old build | Answered |
|---|---|---|
| `POST /api/byteforce/leads/probe/assign` (5440df3+) | 404 | **401** at 2026-11-15 23:23Z |
| `GET /users` (40e6ed7+) | 404 | **307 to `/login`** at 2026-11-15 23:23Z |
| `GET /b-systems/users` (40e6ed7+) | 307 to `/login` | **307 to `/users`** |
| `POST /api/users/probe/assign-leads` (224dfd0+) | 404 | 404 at 23:23Z; **401** at 2026-11-16 09:19Z |
| `POST /api/b-systems/leads/probe/ready` (removed by 224dfd0) | 401 | **404** at 2026-11-16 09:19Z |

- **`/api/health`:**
  - at 23:23Z and again at 09:19Z: `ok: true`, `schemaCurrent: true`, `pendingMigrations: []`;
  - so `20261108120000_assigned_leads_only` (ADR-101's backfill) applied at the 40e6ed7 boot, and the 224dfd0 build, which has no migration, booted clean.
- **When 224dfd0 went live:** after 23:23Z and by 09:19Z. The one-minute watch printed `LIVE after 49 checks (09:19Z)`, so this machine slept during the watch; the time it went live is not narrower than that.
- **Uploads (BUG-004) are unchanged:** 9 attachments, 9 missing, `persistentDirConfigured: false`. The host action is still pending.
- **Not verifiable from outside:**
  - the mass-assign view;
  - the back link;
  - the removed panels.

  They need a session. The founder sees them on his next sign-in.

## Run 111 — 2026-11-17 — ADR-109: the company admin's "Showing" switch on both CRM boards

- **Suites:**
  - tsc, the full vitest and the full Playwright suite (its own build and seeded DB);
  - then a re-gate after the second and third spec reviews' fixes: tsc, the full vitest, and nine Playwright specs.
- **Where:** a fresh `git worktree` at `0079723` with the push set laid on it:
  - tracked files only;
  - no landing work, and none of the four locally dirty files;
  - a REAL `npm ci` (`added 314 packages … in 52s`), no junctions;
  - a dummy `DATABASE_URL` and a throwaway `AUTH_SECRET`.
  - No migration in this push.

### New tests

| Where | Tests | What they pin |
|---|---|---|
| `src/lib/crm/board-person.test.ts` (new) | 10 | The pure rules:<br>- the wire value round-trips, and junk reads as Everyone;<br>- one cookie per company;<br>- the narrowing per choice;<br>- a non-admin is ignored;<br>- a hop's arrival is Everyone;<br>- a person not on offer is Everyone;<br>- the admin by id is Mine;<br>- `arrivedByHop` is true only for the OTHER company. |
| `src/lib/crm/board-person.integration.test.ts` (new) | 11 | With real rows:<br>- the B-Systems options and counts (roster, a removed owner marked "removed", no ByteForce-only account, archived and other-company leads not counted);<br>- a remembered person narrows to exactly their cards;<br>- the `AND` never widens;<br>- the hop and Back cases;<br>- the empty-search sentence only when everyone's leads would match;<br>- null for sales, an agent, a ByteForce teammate, a B-Systems-only admin on ByteForce and a two-company seller;<br>- `HOP_MARKER_PARAM` equals `SWITCHED_PARAM`;<br>- ByteForce reads its own cookie;<br>- Arabic labels;<br>- the action writes an httpOnly cookie, stores junk as Everyone, and ignores an unknown company. |
| `e2e/board-person.spec.ts` (new) | 2 | **The admin:**<br>- B-Systems opens on Everyone, then one person, Mine and Unassigned;<br>- the choice survives a lead page and Back to the CRM board;<br>- ByteForce keeps its own choice;<br>- a search hop lands on Everyone, and picking someone there drops `switched`;<br>- an empty search offers "Show everyone's leads";<br>- on the notice's Back page a pick stays on that company and keeps the guard.<br>**Everyone else:** an agent and a ByteForce teammate with hand-written cookies see only their own cards and no switch. |

### Clean gate (first copy)

| Check | Result (verbatim) |
|---|---|
| `npx prisma generate` | `Generated Prisma Client (7.9.1)` |
| `npx tsc --noEmit` | `tsc2 exit 0` |
| `npx vitest run` | `Test Files  96 passed (96)` / `Tests  1993 passed \| 3 skipped (1996)` |
| `npx playwright test` (FULL suite, 353) | `1 failed` / `9 skipped` / `343 passed (39.3m)` / `e2e exit 1` |

**The one failure was a server timeout under load, not this change.**
- **What failed:** `postpone.spec.ts:351` (Arabic). Its setup posts a `next_action` event, which answered 500.
- **The server log:** `P2028 … The timeout for this transaction was 5000 ms, however 8345 ms passed`.
- **Why:** I was running vitest and tsc in the main tree on the same machine at that moment.
- **Not this change:** the event route and the engine are untouched by it.
- **Passed on the re-run** with nothing else running (below).

### Re-gate (after the review fixes)

**What changed after the first copy:**
- `BoardPersonSwitch.tsx`: `showChoice`, which drops the hop marker only on an arrival page;
- `board-person.ts`: `arrivedByHop`, and the `BRANDS` table;
- the board bodies' comments;
- the e2e spec's Back-page case;
- the ADR text.

| Check | Result (verbatim) |
|---|---|
| `npx tsc --noEmit` | `tsc3 exit 0` |
| `npx vitest run` | `Test Files  96 passed (96)` / `Tests  1993 passed \| 3 skipped (1996)` |
| `npx playwright test` board-person, postpone, search-cross-company, leads-filters, byteforce-board, company-switch, qa-sweep, device-sweep, glass-frame | `57 passed (13.5m)` / `e2e-regate exit 0` |
| byte-compare of the pushed code and tests against the re-gate's copy (`cmp`) | `identical: 15, different: 0` (the six docs are not compared; SPEC, DECISIONS and IMPLEMENTATION are also identical) |

The 3 skipped vitest cases are the same three as Runs 108–110.

### Before the gate

- The first e2e run of the new spec failed once, on the test's own mistake: the back link returns to `/b-systems/crm?company=bsystems`, and the spec expected no `?company`. Fixed, then `2 passed (1.5m)`.

### NOT RUN

- **Production.** It goes live with the next deploy. The switch is behind a session, so there is no anonymous probe for it.
- **Screenshots.** The brand audit read the code and the tokens.
- **The sweeps cover only the B-Systems board's switch.** qa-sweep's "B-Systems admin" case signs in as the admin and loads `/b-systems/crm`, with the switch, at six widths: clean console, no horizontal overflow. Its ByteForce sweep signs in as a teammate who is not the admin, so the ByteForce switch was not swept for overflow. `board-person.spec.ts` drives it at the default desktop size only.

## Run 112 — 2026-12-05 — ADR-110: the landing intake in the CRM, the pages on the website, tested together

### Production: aacb144 (ADR-109) is live

- **Probe:** anonymous `GET /login`, then each CSS chunk it links, grepped for `person-switch`.
- **2026-11-18 19:05Z:** still absent after the 8-hour watch (96 five-minute checks).
- **2026-12-03:** present (`/_next/static/chunks/18hvgf646t5rs.css`: 2 matches). `/api/health`: `ok: true`, `schemaCurrent: true`, `pendingMigrations: []`.

### Where

- **The CRM:** a fresh `git worktree` at `aacb144`, with the push set copied in. It has:
  - tracked files only;
  - a REAL `npm ci` (`added 314 packages in 29s`), no junctions;
  - a dummy `DATABASE_URL` and a throwaway `AUTH_SECRET`;
  - one new migration pair (`20261205120000_landing_leads`, `20261205120100_landing_booking_identity`).
- **The website:** a clone of `Muhamedsafwat/byteforce-v2` at `origin/main` (`378f24c`), branch `landing-pages`, with `npm ci` (npm 10.9.2) from the new lockfile.

### New tests (CRM)

| Where | Tests | What they pin |
|---|---|---|
| `src/lib/landing/cors.test.ts` (new) | 10 | The allowlist:<br>- the two built-in origins;<br>- equality only (`.evil.test` suffix, `http:`, another port, `null` all refused);<br>- `LANDING_ALLOWED_ORIGINS` adds exact origins and drops junk;<br>- localhost only outside production.<br>The headers: exact origin, no credentials, `Vary`, and a 204 preflight.<br>The 403 for a foreign page.<br>Same-origin through `x-forwarded-host`.<br>The handler never runs for a foreign page, and every answer (a 429 with `Retry-After`) is stamped. |
| `src/lib/landing/cors.integration.test.ts` (new) | 7 | Through the REAL route handlers and database:<br>- from `https://www.byteforceinc.com`, 201, one row, a readable answer;<br>- a 400 is readable too;<br>- from `https://evil.test`, 403 and zero rows, for JSON and for a `text/plain` simple request;<br>- no `Origin`, 201;<br>- the preflight for the website and not for a foreign page;<br>- the booking session refuses a foreign page and lets the website read even a failed exchange. |

The landing tests that came with the intake (`booking`, `booking.integration`, `lead-storage.integration`, `outbox.integration`, `qualification`) run in this repo for the first time.

### Clean gate (CRM)

| Check | Result (verbatim) |
|---|---|
| `npx prisma generate` | `Generated Prisma Client (7.9.1)` |
| `npx tsc --noEmit` | `tsc exit 0` |
| `npx vitest run src/lib/landing src/content src/lib/services` | `Test Files  1 failed \| 58 passed (59)` / `Tests  1 failed \| 1087 passed (1088)` |
| `npx vitest run` (full) | `Test Files  1 failed \| 102 passed (103)` / `Tests  1 failed \| 2247 passed \| 3 skipped (2251)` |
| `npx vitest run src/lib/landing/cors*.ts` | `Tests  17 passed (17)` |

**The one failure is BUG-014, the known ordering flake**, not this change.
- **What:** `prospect-stages-migration.integration.test.ts`. It first failed on the `pendingUndoFor` label, then (in the full run and two focused re-runs) on `:466` "importBackup's normalisation matches the shipped SQL".
- **The diff:** every row present on both sides, `agent won` and `partner following_up` swapped. This is exactly BUG-014's recorded symptom, first seen on an unchanged tree on 2026-08-29.
- **Focused re-runs:** failed, failed, passed, with nothing changed in between.
- **Why not this change:** it only adds two models to `backup.ts`'s list. The two swapped rows are activity-log entries written in one transaction, and the test reads them back with no `orderBy` tie-break.

### Together: the website's pages, posting cross-origin to the CRM

**Setup.** A local-only config (`playwright.website.config.ts` and `e2e-website/`, not committed):
- the CRM built and started on :3100 against the per-run e2e Postgres (migrated and seeded), with `LANDING_ALLOWED_ORIGINS=http://localhost:3200`;
- the website built with `NEXT_PUBLIC_LANDING_API_ORIGIN=http://localhost:3100` and started on :3200;
- `e2e/landing.spec.ts` (the landing pages' own browser suite, still local) run with `baseURL` on the website.

**Every application crossed origins in a real browser**, and the CRM's rows were read back through `pg`.

| Check | Result (verbatim) |
|---|---|
| `npx playwright test -c playwright.website.config.ts` | `1 failed` / `11 passed (1.4m)` |

**The one failure is the test's CRM tail, expected on the website.**
- **What failed:** `landing.spec.ts:410`.
- **Why:** after its landing checks pass, it opens `/login` on the same base URL, to prove "the CRM still works". The website has no `/login`, so it answers `Expected: 200 Received: 404`.
- **Everything before line 435 passed:** all three routes, their lang and dir, and a clean console.

**The 11 that passed:**
- overflow at 360px and 390px;
- price and CTA without playing a video;
- the market's money consistent across hero, packages and bands;
- the form's two steps and its errors;
- no-website and marketing opt-out;
- **five applications routed by the server, checked on screen and in the row**;
- no calendar before qualification;
- the retry of a committed-but-lost attempt is ONE row;
- a tampered route loses to the server's;
- no contact data in storage, cookies or the URL;
- a forged postMessage does not confirm a booking.

### The port is faithful: geometry, original against website

- **Compared:** the original pages served by the CRM's dev server (production mode) against the website's production build (production mode).
- **Method:** a node script with Playwright's Chromium (`compare-landing.cjs`, scratch, not committed), at 1280×800 and 390×844. For every element in `<body>` it compares the tag and classes, the rounded box, and 11 computed styles (font family, size, weight and line height, colour, background, margin, padding, border, display).
- **Result:** `/content`, `/agencies`, `/branding` and `/privacy` at both sizes give **0 key, 0 box and 0 style differences**, with equal element counts (316, 371, 277, 65) and equal page heights. Verbatim: `IDENTICAL`.

### The website branch

| Check | Result (verbatim) |
|---|---|
| `npx vitest run` | `Test Files  10 passed (10)` / `Tests  297 passed (297)` |
| `npx tsc --noEmit` | `tsc exit 0` |
| `npx next build` (default) | `BAKED MODE: production-safe` … `✓ Compiled successfully`, 14 static pages, `/content` `/agencies` `/branding` `/privacy` `○` |
| `next start`, curl | site pages `lang="en"`, the site stylesheet only; landing pages `lang="ar" dir="rtl"` (`/content`, `/branding`, `/privacy`) and `lang="en" dir="ltr"` (`/agencies`), the landing stylesheets only; `/nope` 404 |
| build with no font files | `content.html` carries 0 Lama Sans preloads |

**Fixed on the way** (website only):
- `(site)/layout.tsx`'s stylesheet path;
- `icon.svg` refused by Next 15's loader while it began with a comment;
- one `=== false` narrowing under `strict: false`;
- the contrast test's tokens path;
- `vitest.config.mts` (the ESM warning).

### NOT RUN

- **Production, for this push.** The CRM side goes live with the next deploy. The anonymous probe will be `OPTIONS /api/landing/lead` with `Origin: https://www.byteforceinc.com`: today a 404 or 405, then a 204 with `Access-Control-Allow-Origin`.
- **The website's deploy.** A branch, not merged. Its host and preview origins are unknown here.
- **Screenshots.** The geometry comparison above stands in for them.

## Run 113 — 2026-12-11 — ADR-111–113: one dashboard, the Archive page, a lead in either company or both

### Production: ac53da7 (ADR-110) is NOT live yet

- **Probe (2026-12-11):** anonymous `OPTIONS /api/landing/lead` with `Origin: https://www.byteforceinc.com` answers **404**. The route does not exist on the server yet.
- `/api/health`: `ok: true`, `schemaCurrent: true`, `pendingMigrations: []`. The server is up and on the schema it knows; it has not taken the 5 December push.
- So this push lands behind an undeployed one. Both go live together with the host's next deploy.

### Where

- **Local (D:/CRM, every working-tree file, including the untracked landing leftovers):** the targeted suites while building, then a full run.
- **The gate:** a fresh `git worktree` at `ac53da7` (origin/main) in the session scratchpad, with the push set copied in and `cmp`-checked. It has:
  - tracked files only, plus the push set;
  - a REAL `npm ci`, no junctions;
  - a dummy `DATABASE_URL` and a throwaway `AUTH_SECRET`;
  - one new migration (`20261211120000_lead_link_group`).

### New tests

| Where | Tests | What they pin |
|---|---|---|
| `src/lib/services/dashboard-merge.test.ts` (new) | 13 | The merge rules on plain objects:<br>- counts and money add;<br>- deltas recomputed, win rate from summed won/lost;<br>- `collect` kept per company;<br>- lists interleaved by time and cut;<br>- one person in both companies is one team row;<br>- the funnel never dips for a missing step;<br>- one part returned as-is; none throws. |
| `src/lib/services/dashboard.integration.test.ts` | +3 | `dashboardForCompanies` against real rows: the sums equal the parts; each row keeps its brand; one company equals `dashboardFor`. |
| `src/lib/services/archive.integration.test.ts` (new) | 6 | The Archive page's list:<br>- the admin sees every archived lead of THAT company, unassigned included, and no active one;<br>- everybody else sees only their own;<br>- ByteForce never reads B-Systems';<br>- newest archived first, with owner and date;<br>- search by name, company or number;<br>- unarchive puts it back. |
| `src/lib/services/lead-company.integration.test.ts` (new) | 23 | The stage map. Refusals. Move both ways, with owner kept or dropped. Undo retired. 404 from the wrong company. Also open: details, link, won lead, done twice. Move refused after a copy. Archived refused. Copy not undoable. **Races:** two copies make one twin; two moves move once; Move and Also open let one happen; a lead won between the check and the write is refused. The route wall: 403 for the B-Systems-only admin, a rep, a both-company rep and a ByteForce teammate; 401 anonymous; 400 for an unknown action. Repeated three times: 23/23 each. |
| `src/lib/i18n/daily-report-phrases.test.ts` | +7 rows | The six new triggers have wording in both history dictionaries. |
| `e2e/lead-company.spec.ts` (new) | 2 | Also open lands on the ByteForce twin, linked both ways. Move takes the same id off the B-Systems board and onto ByteForce's. |
| `e2e/archive.spec.ts` | +1 | Card archive → the card leaves → the Archive page from the menu lists it → Unarchive → back on the board; ByteForce's Archive is its own. |
| `e2e/dashboard.spec.ts` | rewritten 2 | The tile opens the one dashboard. The Reports menu shows Dashboard and Daily report. The filter has three options and narrows to one company. Both companies' cards appear on one page. Stage bars sum to the total, folded or not. |

Updated for the new shape: `apps.test`, `one-way.test`, `nav.test`, `launcher.integration.test` (the archive page and the reports forward), and the e2e `launcher`, `daily-report`, `device-sweep`, `company-switch` and `qa-sweep` specs (the Archive menu item; the Reports sheet lists Dashboard and Daily report).

### Gate (clean copy)

| Check | Result (verbatim) |
|---|---|
| `npx prisma generate` | `Generated Prisma Client (7.9.1)` |
| `npx tsc --noEmit` | `tsc exit 0` |
| `npx vitest run` (first copy) | `Test Files  106 passed (106)` / `Tests  2298 passed \| 3 skipped (2301)` |
| `npx vitest run` (after the spec review's fixes) | `Test Files  106 passed (106)` / `Tests  2303 passed \| 3 skipped (2306)` |
| `npx playwright test` (first) | `10 failed` / `9 skipped` / `337 passed (41.7m)` |
| `npx playwright test` (after the fixes below) | `348 passed (39.0m)` / `9 skipped` — 347 of the suite's own plus one throwaway diagnostic spec, deleted before the commit |
| `npx vitest run` (the final code) | `Test Files  1 failed \| 105 passed (106)` / `Tests  1 failed \| 2302 passed \| 3 skipped (2306)` — the one is a 30s timeout in `bsystems.integration.test.ts` ("deleting a WON lead cascades its whole financial trail"), filed as **BUG-037**: it passed in both earlier full runs, nothing here touches deletion, and the file re-run alone twice gives `Tests  35 passed (35)` |

Locally, before the gate, the full `npx vitest run` on the working tree (with the untracked landing tests too): `Test Files  115 passed (115)` / `Tests  2522 passed (2522)`.

### The first browser run's ten failures, and what each was

- **Four specs archived "Cairo Textiles" by opening it.** `company-inventory`, `fallen-behind` (390px), `company-switch` ×2 and `leads-filters` then could not find it.
  - **Cause:** the card's new Archive chip wrapped onto its own line at the inline end of a 198px card, exactly under the card's centre. `locator.click()` presses the centre, and so does a thumb. A throwaway diagnostic (`document.elementFromPoint` at each card's centre) returned the Archive button on four of six cards.
  - **A real bug, not a test artefact.** The button moved to the grip's gutter (`.bcard-archive`, top inline-end corner, 26 x 28px). After the move, the same probe hits `.bcard-chips` or the Call chip on every card, the archive icon sits at 7–35px and the grip starts at 41px or lower.
- **`zoom` A6** ("the column collapsed to 1.79 cards @ zoom 2"): the wrapped chip made cards taller. Fixed by the same move, because the gutter adds no height.
- **`module-bar`** (`/b-systems?company=bsystems @240`, 49px sideways scroll): the task row's meta (time, kind, and now the company tag) could not wrap and reached 252px. `.db-task-meta` now wraps. The probe at 240px now shows `scrollWidth 240` (the "Open now" table header is inside its own scroll box, as before).
- **Expected old shapes:** `company-switch` and `qa-sweep` (the menus now end in Archive; the Reports sheet lists Dashboard and Daily report), and `launcher` (the Reports tile no longer goes to `/apps/reports`). Updated.

### Reviews

- **Brand (brand-auditor), on the new UI:** no colour, font, pink, gradient or RTL violations. It flagged tap targets:
  - the card Archive chip beside Call / WhatsApp (medium);
  - the filter links at 36px;
  - the Archive page's Search and Clear;
  - the lead page's company strip.

  The filter links, the Archive page's controls and the strip now take 44px on touch. The card button became the corner icon above.
- **Spec (spec-guardian), on permissions and SPEC §3/§5/§9/§10:** no path for anyone to read or change what they should not. Fixed:
  - the Move and Also-open races (conditional update, row lock first);
  - Also open's broken Undo (the twin is born in its group, and the copy is not undoable);
  - the card Archive button on Won cards (removed there).

  Recorded in ADR-113:
  - Move is logged as `update`, not `stage_change`;
  - a copied partner referral is a direct lead;
  - `linkGroupId` in the lead-edit answer.

  The merged `toBeCollected` is commented as never displayed.

### NOT RUN

- A phone-in-hand check of the corner Archive icon. The browser suite's phone-width specs (`device-sweep`, `fallen-behind` at 390px, `board-touch`) pass.
- A production check of this push. It needs the host to deploy, and ac53da7 is not deployed yet (above).
