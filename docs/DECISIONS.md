# Decision log (ADRs) — append-only

Format: see `.claude/skills/project-logging/SKILL.md`. IDs sequential. Never rewrite
history; supersede with a new ADR.

## ADR-000 — 2026-08-08 — Project scaffold and default stack accepted
- Context: Repo initialized from the master spec before any code. A default stack was
  needed so Phase 0 can start without renegotiation.
- Decision: Adopt the SPEC §2 defaults (Next.js App Router + TypeScript, Tailwind on
  CSS-variable tokens, Prisma + PostgreSQL, NextAuth credentials, dnd-kit, Zod,
  Vitest + Playwright, local uploads behind a storage abstraction, EGP,
  Africa/Cairo display / UTC storage) unless a later ADR supersedes a specific item.
- Alternatives considered: Remix / SvelteKit (smaller ecosystems for this team's needs);
  Supabase-as-backend (less control over the pipeline engine's transactional side
  effects).
- Resolves: —
- Status: Accepted

## ADR-001 — 2026-08-08 — ByteForce Royal Violet is #53449B
- Context: The official "BYTEFORCE Brand Guidelines" PDF specifies Royal Violet
  #53449B (RGB 83·68·155). An earlier ByteForce design kit circulated #4B3B9C.
- Decision: #53449B is canonical everywhere (tokens, UI, assets). #4B3B9C must not
  appear in the codebase.
- Alternatives considered: keeping the design-kit value (rejected — the founder-supplied
  official brand book wins).
- Resolves: —
- Status: Accepted

## ADR-002 — 2026-08-08 — SQLite for local dev, PostgreSQL for production (Prisma 7)
- Context: SPEC §2 defaults to "PostgreSQL via Prisma (SQLite acceptable for local dev)".
  The dev machine is Windows with no Postgres service guaranteed; Phase 0 needs a
  zero-setup database. Prisma resolved to v7.9.1, which uses `prisma.config.ts` (env-based
  datasource url) and the new `prisma-client` generator (output `generated/prisma`,
  gitignored).
- Decision: `provider = "sqlite"` with `DATABASE_URL="file:./dev.db"` for all local dev
  and testing; production deploys switch the datasource provider to `postgresql` and
  regenerate migrations before first deploy. Schema stays within the type surface both
  support (no Postgres-only native types without an ADR).
- Alternatives considered: Postgres-in-Docker locally (heavier setup, blocks a cold
  start on machines without Docker); hosted dev Postgres (network dependency, secrets in
  dev).
- Resolves: — (closes ARCHITECTURE.md open question "Postgres locally vs SQLite-dev")
- Status: Accepted

## ADR-003 — 2026-08-08 — NextAuth v5 beta (Auth.js) over stable v4
- Context: SPEC §2 names "NextAuth (credentials) or equivalent session auth". npm
  `latest` is still v4.24.15 (Pages-Router era API); v5 (`next-auth@5.0.0-beta.32`) is
  the App-Router-native line (route-handler `handlers`, `auth()` in server components
  and middleware) and the de-facto standard with Next.js App Router despite the beta tag.
- Decision: next-auth v5 beta with the Credentials provider, JWT session strategy,
  role claim in the session token, bcryptjs-hashed passwords. Pinned via package.json;
  upgrade to a stable 5.x when published.
- Alternatives considered: next-auth v4 (stable tag but awkward with App Router,
  legacy API); Lucia/hand-rolled sessions (more code to audit, SPEC prefers NextAuth).
- Resolves: —
- Status: Accepted

## ADR-004 — 2026-08-08 — Tailwind CSS v4 (CSS-first) mapped to brand tokens
- Context: SPEC §2 wants "Tailwind driven by CSS variables (design tokens)". npm
  resolved Tailwind v4.3.3, which is CSS-first: no tailwind.config.js; theme lives in
  CSS via `@theme`, built through `@tailwindcss/postcss`.
- Decision: Tailwind v4. `src/app/globals.css` imports both canonical token files
  (scoped by `[data-brand]`, so they coexist inertly) and maps utilities to semantic
  tokens with `@theme inline` (e.g. `--color-brand-primary: var(--color-primary)`) so
  utilities resolve at runtime against the active `data-brand` scope. Token files in
  `branding/` remain the only place brand values live.
- Alternatives considered: Tailwind v3 with a JS config mapping to CSS vars (older
  toolchain, no advantage); vanilla CSS modules (loses utility ergonomics).
- Resolves: —
- Status: Accepted

## ADR-005 — 2026-08-08 — bcryptjs for password hashing
- Context: SPEC §2 requires hashed passwords ("argon2/bcrypt"). Native `argon2`/`bcrypt`
  packages need node-gyp toolchains, a recurring failure point on Windows dev machines.
- Decision: `bcryptjs` v3 (pure JS, zero native deps), cost factor 12. The hash call
  sits behind a small `src/lib/auth/hash.ts` wrapper so swapping to argon2 later is a
  one-file change.
- Alternatives considered: argon2 (stronger KDF, native build friction); node's built-in
  `crypto.scrypt` (fine primitive but hand-rolled parameters).
- Resolves: —
- Status: Accepted

## ADR-006 — 2026-08-08 — Founder logo files: actual filename → slot mapping
- Context: The founder dropped two files at the repo root rather than into the
  `branding/` drop zones: `bsystems logo.png` (gradient S-mark alone, indigo→pink) and
  `Byteforce Logo.png` (primary lockup: orange bubble frame + violet wordmark +
  "BY TELLING FORCE" tagline). The branding READMEs define canonical slot names and ask
  for the mapping to be recorded as an ADR.
- Decision: Relocated `bsystems logo.png` → `branding/b-systems/logo-mark.png`
  (favicon / app icon / avatar slot) and `Byteforce Logo.png` →
  `branding/byteforce/logo-horizontal.png` (primary lockup slot). Still missing and
  awaited from the founder: B-Systems horizontal/stacked/mono lockups, ByteForce
  mark/mono versions, Lama Sans font files (A-13 fallback stack stays active).
- Alternatives considered: referencing the root files in place (breaks the documented
  drop-zone contract and the asset map).
- Resolves: part of A-13 (logos; fonts still pending)
- Status: Accepted

## ADR-007 — 2026-08-08 — Root route `/` is a brand-neutral entry
- Context: ARCHITECTURE.md v0 left "brand-neutral entry or redirect" open. Redirecting
  `/` to any one app would privilege a brand and confuse the other two audiences.
- Decision: `/` is a minimal brand-neutral entry (system fonts, no brand tokens) linking
  the three app route groups once they exist. Authenticated users are redirected by
  role from their app's own entry point, not from `/`. Portal marketing lives at
  `/portal` (its landing hero), not at `/`.
- Alternatives considered: redirect to `/portal` (wrong for internal staff); host-based
  brand detection (out of scope for v1 single deployment).
- Resolves: —
- Status: Accepted

## ADR-008 — 2026-08-08 — Portal rep login identifier is phone + password
- Context: SPEC §8.1 collects phone (required, unique) at sign-up and says "Log in:
  phone + password (phone is the collected unique identifier; final choice = ADR)".
  Email is optional in the portal data model, so it cannot be the required identifier.
- Decision: Phone number (normalized, unique per portal user) + password is the portal
  credential pair. Internal staff (Apps A/B) log in with email + password, which their
  User records always carry. Phone normalization: strip spaces/dashes, store E.164-like
  digits; changing a rep's phone stays restricted per A-10 (future ADR).
- Alternatives considered: email login (optional field — cannot be required identifier);
  username (an extra invented field the founder never asked for).
- Resolves: A-4-adjacent (§8.1 note); flagged for founder confirmation
- Status: Accepted

## ADR-009 — 2026-08-08 — Milestone real-time unlock via short-interval polling in v1
- Context: P-8 requires that checking milestone *i* unlocks milestone *i+1* "in real
  time" for the rep; Phase 4 DoD verifies it live across two sessions. ARCHITECTURE v0
  left poll vs SSE/websocket open.
- Decision: v1 uses short-interval polling (≤5 s revalidation on the rep's Won Deals
  view — SWR-style focus + interval revalidation). No websocket infrastructure; works on
  any serverless host. The unlock itself is a single server-side transaction, so polling
  only affects propagation latency, never correctness. SSE upgrade path noted for later.
- Alternatives considered: SSE (cleaner push, but extra connection management for one
  view); websockets (overkill, deployment constraints).
- Resolves: — (closes ARCHITECTURE.md open question "poll vs SSE/websocket")
- Status: Accepted

## ADR-010 — 2026-08-08 — Partners meeting-attended destinations are Following Up / Won / Lost
- Context: SPEC §10.2 PP-3 imports T-6 ("attended → Sending Proposals / Won / Lost /
  Following Up"), but §7.2's Partners stage set has no proposals stage — the imported
  destination set contains an impossible target. Found by the kickoff verification
  workflow; SPEC §0.5 forbids resolving this silently.
- Decision: In `configs/partners.ts`, meeting outcome `Attended` offers destinations
  **Following Up / Won / Lost** only. A Won choice still flows through the PP-4
  completeness gate (its From column is "Any active").
- Alternatives considered: adding a proposals stage to the Partners pipeline (invents
  a stage §7.2 doesn't define); letting the engine reject at runtime (worse UX, same
  invention).
- Resolves: §7.2/§10.2 conflict — flagged for founder confirmation
- Status: Accepted

## ADR-011 — 2026-08-08 — Internal CRMs expose a direct "Won" action from every active stage
- Context: T-9's From column is "Any active" and §13 journey 1 enters Won from
  Following Up, but §6.1's printed Next-action enum omits Won — the only enumerated
  path into Won is the T-6 attended-destination. Kickoff verification flagged the gap.
- Decision: `configs/internal-crm.ts` allows a "Won" action from every active stage in
  Apps A & B, opening the §6.2 Won field group and firing T-9 (client auto-creation
  per A-1) on save.
- Alternatives considered: Won reachable only via T-6 (contradicts T-9's "Any active"
  and makes journey 1 impossible as scripted).
- Resolves: §6.1/§10.1 gap — flagged for founder confirmation
- Status: Accepted

## ADR-012 — 2026-08-08 — A card's Estimated value is its latest proposal's value
- Context: §6.5/§8.5 treat "Estimated value" as one scalar per card, but proposals
  accumulate as history (§5.2, A-2) — a card can hold several Proposal rows, and a
  naive join double-counts in dashboard sums.
- Decision: Estimated value of a non-Won card = `estimatedValue` of its most recent
  Proposal by `createdAt`, 0 if none; Won cards use `WonInfo.estimatedValue`
  (internal) / `WonDeal.estimatedValue` (portal). Applies to every dashboard formula
  and the §6.2 Won-group prefill. Metrics test fixtures include a two-proposal lead.
- Alternatives considered: max/sum of proposals (no spec basis, sum double-counts);
  denormalizing a column onto the card (drifts from the history-of-record design).
- Resolves: §6.5/§8.5 ambiguity under A-2
- Status: Accepted

## ADR-013 — 2026-08-08 — Fonts self-hosted via @font-face under literal family names
- Context: The canonical token files reference literal families ("Raleway", "Inter",
  "JetBrains Mono", "Lama Sans"). `next/font` registers generated scoped family names,
  so it can never feed those tokens — B-Systems typography would silently fall back.
  The byteforce branding README already instructs "wire through @font-face".
- Decision: No `next/font`. `src/themes/fonts.css` declares `@font-face` under the
  literal family names; woff2 files live in `public/fonts/` (Raleway/Inter/JetBrains
  Mono fetched from Google Fonts at build-prep time; Lama Sans copied from
  `branding/byteforce/fonts/` when supplied — A-13 fallback until then). Preload links
  in each brand root layout.
- Alternatives considered: next/font `variable` option with tokens consuming the
  generated variables (couples canonical token files to loader internals and fights
  `:root[data-brand]` specificity).
- Resolves: part of A-13 wiring
- Status: Accepted

## ADR-014 — 2026-08-08 — App A keeps one functional danger red outside the five-value palette
- Context: §4.2 says "no invented accent colors", yet the scaffolded ByteForce tokens
  define `--color-danger: #C0392B` and the brand-audit checklist already tolerated
  "functional danger" — SPEC, tokens, and audit disagreed, with no ADR legitimizing
  the exception.
- Decision: One functional error red `#C0392B` is allowed in App A for
  validation/destructive states only — never decorative, never a surface. Orange
  cannot signal errors (it is the primary CTA color) and §4.2's palette has no
  functional alert hue. Token comment and audit skill wording aligned to cite this ADR.
- Alternatives considered: ink-weighted or orange error styling (ambiguous with
  primary actions — worse usability than a controlled exception).
- Resolves: §4.2 conflict — flagged for founder confirmation
- Status: Accepted

## ADR-015 — 2026-08-08 — Brand-token guard test is the sole audit-allowlist exemption
- Context: §4.4's audit rule is "no hardcoded hex/fonts outside branding/ and
  src/themes/", but `src/lib/brand-tokens.test.ts` exists precisely to assert the
  canonical hexes — the literal rule could never pass.
- Decision: The audit allowlist (brand-audit skill, step 1) exempts exactly
  `src/lib/brand-tokens.test.ts`. Any other hex/font hit outside `branding/` and
  `src/themes/` remains a finding.
- Alternatives considered: moving expected hexes to a fixtures file in `branding/`
  (indirection that weakens the guard — the test should state the expected values).
- Resolves: §4.4 audit contradiction
- Status: Accepted

## ADR-016 — 2026-08-08 — portal_admin provisioning and login (refines ADR-008)
- Context: Sign-up creates only `portal_rep` accounts and ADR-008 made the portal
  login phone-based — leaving `portal_admin` (§3, journey 5) with no documented login
  or provisioning path.
- Decision: (a) Admin accounts are provisioned by the seed script / ops in v1 — no
  admin sign-up UI. (b) The portal login form takes one identifier field accepting a
  rep's phone or an admin's email (resolved by shape); dual-role B-Systems accounts
  (A-8) use their email everywhere. (c) The role⇒identifier invariant (staff ⇒ email;
  portal_rep ⇒ phone; portal_admin ⇒ email or phone) is enforced service-side on every
  user create/update.
- Alternatives considered: forcing admins to carry phones (invents a requirement);
  admin logging in only via App B then navigating (breaks journey 5's "log in" at the
  portal and standalone-admin accounts).
- Resolves: §3/§8.5/A-8 gap — flagged for founder confirmation
- Status: Accepted

## ADR-017 — 2026-08-08 — JWT authenticates; authorization state is re-read from DB per request
- Context: With JWT sessions, an issued token outlives deactivation (A-4) or role
  changes — guards trusting token claims would let a deactivated rep keep mutating
  until expiry, violating §3's server-side enforcement.
- Decision: `lib/auth/guards.ts` re-reads `active` + roles from the database on every
  guarded request; the JWT contributes identity only. The deactivated-rep-rejection
  case is part of the API-level RBAC integration tests.
- Alternatives considered: short token maxAge (still a live window); token versioning
  (extra machinery, same DB read in practice); DB-session strategy (heavier NextAuth
  path, same guarantee).
- Resolves: A-4 enforceability
- Status: Accepted

## ADR-018 — 2026-08-08 — Money stored as Int piasters (EGP minor units)
- Context: SPEC §2 requires monetary values "stored as decimal", but the SQLite dev
  connector (ADR-002) supports neither `Decimal` nor enums. Storing whole pounds would
  drop piasters (e.g. 1500.50 EGP).
- Decision: All money columns are `Int` piasters — exact decimal semantics for EGP's
  two minor digits on both SQLite and Postgres. `src/lib/money.ts` is the only
  pounds↔piasters converter and formatter; Zod caps values at Int32 (~21.4M EGP per
  field). The Postgres switch may widen to BIGINT/DECIMAL by migration if the founder
  expects larger single values.
- Alternatives considered: whole-EGP Int (loses piasters — contradicts §2); Float
  (unacceptable for money); BigInt piasters (serialization friction; premature for
  expected deal sizes).
- Resolves: §2 deviation under ADR-002's constraint — value-cap flagged for founder
  confirmation
- Status: Accepted

## ADR-019 — 2026-08-08 — Canonical semantic token contract is identical across both brands
- Context: The two token files had diverging semantic sets (e.g. only ByteForce had
  `--color-surface-card`; only B-Systems had `--color-accent`) — a shared component
  would silently hit unset variables in one brand.
- Decision: Both brand files define the identical semantic variable set; new semantic
  tokens must be added to both in the same change, using only in-palette values.
  Gaps closed in this session: ByteForce gained `--color-accent` (= orange),
  `--color-surface-tint` (= Light Gray), `--color-surface-dark` (= Ink); B-Systems
  gained `--color-on-secondary` (= Indigo Deep), `--color-surface-card` (= Paper,
  never #FFFFFF). Set-equality is asserted by `src/lib/brand-tokens.test.ts`.
- Alternatives considered: per-brand fallbacks in components (scatters brand logic
  into components, exactly what §4.1 forbids).
- Resolves: §4.1 semantic-token contract completeness
- Status: Accepted

## ADR-020 — 2026-08-08 — Terminal stages win over P-1/P-6's "From: Any"
- Context: SPEC §5.1 declares won/lost terminal, but §10.3 writes P-1's and P-6's
  From column as "Any" (the T-rows say "Any active") — internal tension the Phase 0
  spec-guardian review flagged. The engine rejects every event from a terminal stage,
  including an admin dragging a card out of Won.
- Decision: Terminal semantics win — no card leaves won/lost via pipeline events in
  v1. "From: Any" in P-1/P-6 is read as "any active". Won-deal corrections happen
  through the admin's Won Deals management (values/milestones), not by re-staging;
  an admin uncheck of a milestone is the sanctioned correction path (P-8's "logged"
  reversal).
- Alternatives considered: allowing admin-only exits from Won (invents an
  un-specced un-win flow with cascading WonDeal cleanup semantics).
- Resolves: §5.1/§10.3 tension — flagged for founder confirmation
- Status: Accepted

## ADR-021 — 2026-08-08 — ActivityLog.trigger cites the owning pipeline's §10 row id
- Context: §10.2 PP-3 and §10.3 P-3 "import" T-6…T-8 logic. The engine originally
  logged the T-row ids on partners/portal meeting outcomes, so one partners card's
  history mixed PP-3 (actions) with T-6/T-7/T-8 (outcomes) — inconsistent with §9's
  "trigger: §10 row id" read against the owning table. The admin attended→Won path
  also logged P-5 though its behavior is exactly P-6.
- Decision: trigger always cites the OWNING pipeline's row: internal outcomes →
  T-6/T-7/T-8; partners outcomes → PP-3; portal delayed/cancelled → P-3, attended →
  P-5 (rep destinations) or P-6 (admin → Won). Asserted in the engine unit tests.
- Alternatives considered: citing the imported T-row everywhere (loses the
  per-pipeline audit grouping §10's tables define).
- Resolves: §9/§10 labeling consistency
- Status: Accepted

## ADR-022 — 2026-08-09 — Additive UI columns beyond §6's printed minimal shapes
- Context: SPEC §6.1 prints the leads table as exactly Name | Number | Type and the
  lead detail without a created date; the Phase 1 UI added a Stage column and a
  "Date created" line, and the client edit form leaves Name/Number display-only.
  Spec-guardian flagged the silent additions (§0.5/§12.3).
- Decision: Additive, information-only columns/fields that surface data the schema
  already holds are sanctioned where they aid §1's core flow: Stage on the internal
  leads tables, Date created in the lead detail, and read-only identity fields on the
  client edit form (identity edits flow from the lead per A-1's mapping). Nothing
  printed in SPEC is removed or renamed.
- Alternatives considered: strict literalism (hides the pipeline state exactly where
  reps triage leads).
- Resolves: §6.1/§6.4 silence — flagged for founder confirmation
- Status: Accepted

## ADR-023 — 2026-08-09 — One-mutation commit model; proposal "Sent" is a two-step flow
- Context: §5.1 moves a card when the user selects an action AND completes the field
  group; §5.4 reverts a cancelled drop. To make cancel always mean "nothing
  happened", every transition commits event + required group in ONE mutation. A
  proposal can therefore not be created already-sent — T-5's auto-move fires from a
  dedicated "Mark as sent" step that carries the after-proposal follow-up form.
- Decision: The §6.2 proposal group saves unsent; checking Sent is the separate
  `proposal_sent` event (engine T-5/P-4) whose form collects the "Following up after
  proposal" group. Server rejects `sent:true` at creation with a guiding message.
  All §5.3 semantics (auto-move, group opens, data retained) are preserved and
  tested (unit, integration, journey 1).
- Alternatives considered: two chained transitions in one request (compound
  rollback semantics, unclear cancel meaning).
- Resolves: §6.2 Sent-checkbox mechanics
- Status: Accepted

## ADR-024 — 2026-08-09 — To-be-collected = estimated − collected, unclamped
- Context: A-1 defines the client default as "to-be-collected = estimated −
  collected" with no floor; the update path had clamped at 0 while the T-9 creation
  path did not (spec-guardian D3).
- Decision: Both paths apply the literal formula, unclamped. An overpayment shows as
  a negative to-be-collected — visible truth over silent clamping. The field stays
  editable (A-1).
- Alternatives considered: clamping at 0 (hides overpayments — invents behavior).
- Resolves: §6.4/A-1 edge — flagged for founder confirmation
- Status: Accepted

## ADR-025 — 2026-08-09 — Sign-up signs the rep in ("lands in their portal", §8.1)
- Context: §8.1 says "On success the rep lands in their portal"; the first
  implementation redirected to the login page instead, which the Phase 3
  spec-guardian flagged as unsanctioned drift.
- Decision: After a successful sign-up the client immediately signs the new
  account in through the portal provider with the just-registered credentials and
  lands on /portal/crm. The login page remains for returning reps (§13 journey 4
  verifies both paths).
- Alternatives considered: explicit login after sign-up (an extra step §8.1's text
  doesn't describe).
- Resolves: §8.1 sign-up landing
- Status: Accepted

## ADR-026 — 2026-08-09 — Portal follow-up owner is the deal's rep, implicit
- Context: §6.2's follow-up group has "Owner | rep select", and §8.2 reuses "the
  same shapes". In the portal a rep sees only themself — a one-option select is
  noise. SPEC and §11 are silent on portal owner semantics.
- Decision: Portal follow-up forms render no owner select; the server stamps
  `ownerPortalRepId` with the deal's rep. Internal CRMs keep the real rep select.
- Alternatives considered: a disabled single-option select (clutter, no
  information).
- Resolves: §8.2/§6.2 shape reuse — flagged for founder confirmation
- Status: Accepted

## ADR-027 — 2026-08-09 — Font files ship via fontsource (mechanism note to ADR-013)
- Context: ADR-013 decided self-hosted @font-face under the literal family names,
  describing hand-managed files in public/fonts/. The shipped mechanism uses
  fontsource npm packages imported in the (bsystems) root layout — the same
  @font-face-with-literal-names contract, files delivered through npm instead of a
  manual download step. The final spec-guardian review asked for the refinement to
  be recorded rather than left as doc drift.
- Decision: fontsource is the sanctioned delivery mechanism for the Google-hosted
  faces (Raleway/Inter/JetBrains Mono). ADR-013's core (literal family names, no
  next/font) is unchanged. Lama Sans, when supplied, is wired with plain @font-face
  per the byteforce README.
- Alternatives considered: scripted downloads into public/fonts/ (build-prep step
  and update burden with no contract difference).
- Resolves: — (refines ADR-013)
- Status: Accepted

## ADR-028 — 2026-08-09 — ONE consolidated sign-in page (founder-directed)
- Context: The founder hit "wrong password" using valid portal-admin credentials on
  an internal login page — the role-partitioned providers (ADR-016) rejected valid
  accounts on the "wrong" surface. The founder directed: one consolidated sign-in
  for the whole platform.
- Decision: A single `/login` page and ONE unified credentials provider: identifier
  (email or phone, resolved by shape) + password, no role filtering at login. After
  sign-in, users land by role priority (byteforce_staff → /byteforce,
  bsystems_staff → /b-systems, portal_admin → /portal/admin, portal_rep →
  /portal/crm). Which apps a session can SEE remains fully enforced by middleware +
  per-request guards (§3, ADR-017) — login-surface partitioning added confusion,
  not security. Legacy per-app login URLs redirect to /login. The page is
  brand-neutral (both logos) with styles in the sanctioned src/themes/neutral.css;
  its final visual design comes from the design round (docs/DESIGN-BRIEF.md).
- Alternatives considered: keeping per-app pages with better error copy (the trap
  remains); auto-detecting the intended app from the identifier (magic, brittle).
- Resolves: supersedes the login-surface aspects of ADR-016 and §8.1's dedicated
  portal login page (its "Log in" action now targets /login). Founder-directed.
- Status: Accepted

## ADR-029 — 2026-08-09 — Per-entity user access + platform_admin (design round pending)
- Context: The founder requires that creating a user assigns which entities they
  can see/control (ByteForce, B-Systems, or both), with an admin who sees both and
  manages users. The multi-role model (A-8/ADR-000) already carries per-entity
  staff roles; a `platform_admin` role is added (reserved in constants) for
  both-entity visibility + user management.
- Decision: Entity access = the byteforce_staff / bsystems_staff roles;
  `platform_admin` grants both plus the user-management screen (create user with
  entity checkboxes, deactivate/reactivate) and a company switcher in the app
  header. UI/UX ships after the founder's design round (docs/DESIGN-BRIEF.md §3.2
  specifies it for the designer); guards/nav/service implementation follows the
  approved design.
- Alternatives considered: separate account per entity (splits identity, fights
  A-8); an entities junction table (redundant with roles).
- Resolves: founder requirement — implementation deferred to the design round
- Status: Accepted (implementation pending design)

## ADR-030 — 2026-08-09 — V2 restructure (founder-directed): portal merged into B-Systems CRM
- Context: The founder's V2 brief (docs/REQUIREMENTS-V2.md, translated from the
  voice-note revision) restructures the product: the standalone Portal is removed;
  the B-Systems CRM becomes role-aware for four user types (admin, internal sales,
  agent, partner); a `negotiation` stage and a ready-to-close flag are added; won
  flow becomes admin-confirmed with percentage commissions and dated milestones;
  new subsystems land (notifications, statements/payments, users management with
  impersonation, partner account auto-provisioning); the partners-pipeline numbers
  flow is reworked to unbounded alternative numbers.
- Decision: REQUIREMENTS-V2.md is normative and supersedes the affected parts of
  SPEC.md (§3 roles, §8 portal structure, §10.3 board ownership, A-7 for the
  B-Systems board). Role migration: portal_admin→bsystems_admin,
  bsystems_staff→bsystems_sales, portal_rep→bsystems_agent, new bsystems_partner;
  platform_admin (ADR-029) is dropped — the founder's model has bsystems_admin as
  THE admin. All [A]-marked defaults in REQUIREMENTS-V2.md are ADR-grade
  assumptions flagged for founder confirmation.
- Alternatives considered: keeping the portal as a thin shell (contradicts the
  founder's explicit two-apps instruction).
- Resolves: founder V2 brief — [A] items flagged for founder confirmation
- Status: Accepted

## ADR-031 — 2026-08-09 — Claude Design prototype adopted as the visual source of truth (handoff applied, calibrated to V2)
- Context: The founder supplied a Claude Design handoff bundle ("Claude Design
  Handoff/") built against the V1 brief. It was extracted and calibrated to the
  V2 app per docs/DESIGN-APPLICATION-SPEC.md — the normative token sheet +
  component specs + screen map. Sub-decision bullets below cite that spec's
  risk ids (R#).
- Decision:
  - B-Systems cards float #FFFFFF on the Paper canvas — supersedes the "never
    pure #FFF for cards" token-file comment (R1).
  - --color-danger is the functional red #C0392B in ALL brands (extends
    ADR-014); Signal Pink stays accent/Won-cue only (R2).
  - Lost stage accent is neutral in both brands ("Lost is the one neutral"),
    no longer danger/pink (R3).
  - --color-success #2E7D5B is a functional-indicator exemption
    (toast/indicator discs only) — flagged "Needs founder confirmation"
    against the B-brand "no green" rule (R4).
  - JetBrains Mono is the meta face in all brands incl. ByteForce (R6);
    Lama Sans weight mapping 500→400/600→700 with font-synthesis none (R5,
    founder to confirm intermediate cuts).
  - Role-aware B-Systems chrome: indigo header for admin + internal sales,
    deep-navy (data-shell="external") for agents/partners — flagged "Needs
    founder confirmation" (R8).
  - The stage color system is now four values per stage (well / bar / chip /
    chip-ink) via --color-stage-{key}[-accent|-chip|-chip-ink]; Negotiation's
    colors are DERIVED by the spec's ramp-midpoint rule (flanking
    Proposal↔Won) since the prototype predates the stage — flagged for
    founder (R12).
  - The consolidated /login is the prototype's split form + brand-billboard
    layout — supersedes ADR-028's centered-card visual (R18).
  - The neutral (home) shell now defines its own [data-brand="neutral"] token
    scope in src/themes/neutral.css (extends ADR-007); the token contract is
    identical across all three scopes.
  - Entity switcher in the app headers renders ONLY for accounts whose roles
    span both companies (founder instruction this session); the seeded admin
    account now carries both bsystems_admin and byteforce_staff.
  - ByteForce surface-tint moved to the violet family, radius-card 12→10px,
    prototype two-layer shadows (R21/R22 accepted).
  - The /portal landing's marketing sections from the prototype (steps strip,
    commission band, footer) were NOT built — they need new marketing copy;
    flagged "Needs founder confirmation" for a copy-approved pass (R23).
  - Consequences: all components consume the design-system class layer
    (src/themes/design-system.css) + brand utilities; no raw values in
    components (brand-auditor PASS).
- Alternatives considered: none recorded — the prototype is the founder's
  approved design deliverable; the per-risk calibration alternatives are
  recorded in docs/DESIGN-APPLICATION-SPEC.md §4 (25 resolved risks).
- Resolves: the design-round deliverable awaited since Entry 008; no SPEC §11
  A-# resolved. The flagged items above join the "Needs founder confirmation"
  thread (PROGRESS Entry 010).
- Status: Accepted

### ADR-031 — Resolution (2026-08-09, founder)
Founder resolutions on ADR-031's flagged items (addendum — amends, does not
supersede; ADR-031 stays Accepted):
- R4 (success green): REJECTED — the B-brand "no green anywhere" rule stands.
  --color-success is now in-palette: B-Systems → Systems Indigo, ByteForce →
  Royal Violet, neutral → ink. Token files updated; verified (vitest 60/60,
  build green).
- R8 (role-aware chrome — indigo staff / deep-navy agents+partners): CONFIRMED.
- R12 (derived Negotiation colors — ramp-midpoint rule, bar #D8468B): CONFIRMED.
- R23 (portal marketing sections): founder chose "draft copy for approval" —
  copy drafted and awaiting founder sign-off before the sections are built.
Still open from ADR-031's flags: Lama Sans intermediate cuts (R5/A-13) and the
R23 copy sign-off — carried in PROGRESS (Entry 011).

## ADR-032 — 2026-08-09 — Full-system backup: one JSON file, replace-all restore
- Context: Founder directive — the admin needs an Export/Import pair such that
  importing an export restores the system EXACTLY, even onto a fully wiped
  database.
- Decision:
  - Format: one JSON file `{ version, app, exportedAt, tables, files }` —
    every table's rows verbatim (ids preserved, so ALL relations and the
    admin's own session survive a restore), plus every uploaded file
    base64-embedded, keyed by its storage key.
  - Restore semantics: REPLACE-ALL — one transaction deletes everything in
    FK-safe reverse order, then re-inserts in parent-first order; file blobs
    are restored after the commit (a bad blob never aborts the data restore).
    The version/app fields are validated; a newer-version file is refused;
    failed validation changes nothing.
  - Admin-only (requireBsAdmin) at /api/b-systems/backup (GET export,
    POST import); UI on the admin Home with an explicit "replaces ALL current
    data" confirm.
  - The export contains password hashes — the file itself is a secret;
    flagged for the founder: store backups securely.
  - Every import writes a `backup_import` activity-log row on top of the
    restored log.
- Alternatives considered: none recorded — the Export/Import pair is
  founder-directed, and merge-style import semantics cannot satisfy "restores
  the system exactly onto a fully wiped database".
- Resolves: — (founder directive; the secure-backup-storage flag joins the
  "Needs founder confirmation" thread, PROGRESS Entry 013)
- Status: Accepted

## ADR-033 — 2026-08-09 — PostgreSQL everywhere (executes ADR-002's production switch)
- Context: Production runs PostgreSQL (founder), while the app was SQLite
  end-to-end; ADR-002 had planned this switch as a deploy-time step.
- Decision:
  - Datasource provider → postgresql; driver adapter → @prisma/adapter-pg in
    src/lib/db.ts and prisma/seed.ts (@prisma/adapter-better-sqlite3 removed).
  - The SQLite migration history is RETIRED and replaced by one fresh
    Postgres init migration (prisma/migrations/20260809000000_init_postgres,
    generated offline via `prisma migrate diff --from-empty --to-schema`);
    migration_lock.toml now says postgresql. Existing SQLite databases are
    not migrated in place — data crosses via the ADR-032 backup Export/Import
    (proven: the dev database's 16 leads + users crossed SQLite→Postgres
    losslessly).
  - Local dev/tests use EMBEDDED PostgreSQL (the `embedded-postgres`
    package — real PG binaries from node_modules, no Docker): dev on port
    5433 (`npm run db:up`, persistent .pgdata/dev), vitest on 5434 (fresh per
    run, its globalSetup owns the lifecycle), Playwright on 5435 (fresh per
    run, globalSetup/globalTeardown own it). .pgdata/ is gitignored.
  - `next build` requires no database (force-dynamic pages) — the Playwright
    webServer no longer migrates; each suite's global setup does.
  - DATABASE_URL has no fallback anymore — db.ts throws a clear error when
    unset.
- Alternatives considered: keeping SQLite locally with Postgres only in
  production (rejected: two engines diverge and prod-only bugs hide — the
  switch ADR-002 planned was due); Docker Postgres locally (rejected per
  ADR-002's original cold-start reasoning — embedded-postgres needs no
  Docker); translating the SQLite migration history migration-by-migration
  (rejected: it contains hand-written SQLite SQL, incl. the V2 data
  migration, that does not translate — a fresh init migration is cleaner).
- Resolves: — (executes the production switch planned in ADR-002; no SPEC
  §11 A-#)
- Consequences: production deploys use a managed Postgres URL +
  `prisma migrate deploy` at boot; integration tests got ~6x faster than
  SQLite-on-Windows.
- Status: Accepted

## ADR-034 — 2026-08-10 — Founder V3 flows: snap-back impersonation, registration approval, won-deal math barriers
- Context: Founder V3 review round directed a batch of flow changes across
  impersonation, agent registration, won-deal financial coherence,
  commission statements, and lead-detail/board UI.
- Decision:
  - Impersonation is two-way: the JWT carries impersonatorId; a persistent
    bar offers one-click "Back to admin" (endImpersonation re-verifies the
    admin server-side; the return trigger `impersonation_return` is
    logged).
  - Agent signup registers BOTH identifiers (email now required alongside
    phone; either signs in — refines ADR-008's phone-only identifier) AND
    is an approval REQUEST: new User.registrationStatus
    (pending/approved/rejected, migration 20260810110642); pending/rejected
    users cannot sign in (provider + requireUser + explicit login-page
    messages); Registrations gained the Awaiting-approval queue with
    Approve/Reject (admin API /api/b-systems/registrations/[id]) and an
    admin bell notification per request; no auto-login after signup
    (supersedes ADR-025's sign-in-on-signup by founder direction).
  - Won-deal coherence rules (server-enforced in wonDealSchema, live totals
    in the milestone tab): milestone values must total the estimated value;
    milestone commissions must total the commission % (±EGP 1);
    per-milestone end ≥ start; milestones strictly chronological.
    handleRoute now surfaces the first zod issue message to every form.
  - Printable branded commission-statement document at
    /b-systems/statements/[id]/document (admin + the statement's closer),
    token-driven branding, print CSS strips chrome; linked from Statements
    and Payments codes.
  - Lead detail: every creation field always visible; Edit offered to the
    lead's OWNER (API access rules unchanged). Modal-crop root cause fixed
    (fill-mode backwards releases Chromium containing blocks). Required
    controls show an automatic star. Boards render full-bleed
    (scrollbar-safe breakout). Owner buckets are color-coded chips
    (internal indigo / agent magenta / partner pink / admin navy).
- Alternatives considered: none — founder-directed flows adopted as
  specified.
- Resolves: — (founder directives; no SPEC §11 A-#. Refines ADR-008;
  supersedes ADR-025's auto-login-after-signup point.)
- Status: Accepted (all founder-directed).

## ADR-035 — 2026-08-11 — Uploads require a persistent volume; UPLOADS_DIR env selects the storage root
- Context: Production incident 2026-08-11 — the founder clicked a
  statement's proof link and got {"error":"File missing from storage"}.
  Uploads were stored in `<cwd>/uploads` INSIDE the app container; the
  hosting platform rebuilds the container on every deploy, wiping every
  uploaded file (payment proofs, CVs, recordings, proposal/contract
  PDFs), while the external Postgres kept the attachment rows — so the
  UI kept linking blobs that no longer existed.
- Decision: keep the local-disk storage driver behind the existing
  storage abstraction; the storage root now honors the UPLOADS_DIR env
  (default `<cwd>/uploads` unchanged; helpers uploadsDir() /
  uploadsDirConfigured() in src/lib/storage/index.ts). Missing files
  are surfaced instead of dead-linked: /api/health gained an `uploads`
  diagnostic section (dir path, persistentDirConfigured, writable
  probe, missing-attachment scan), services return per-proof fileOk
  flags with missing-file UI states, and admins get re-upload/replace
  paths (replaceStatementProof, paid statements only, via
  PUT /api/b-systems/statements/[id]/paid).
- Alternatives considered: switching to object storage (S3-compatible)
  — rejected for now: the storage abstraction already isolates the
  driver, a persistent volume fixes durability with no new
  infrastructure or credentials, and object storage stays available as
  a future driver swap behind the same interface. Refusing to boot /
  failing health hard when no persistent dir is configured — rejected:
  the app must keep serving; health reports the gap instead.
- Resolves: — (production incident response; no SPEC §11 A-#)
- Consequences: the founder must attach a persistent volume on the host
  and set UPLOADS_DIR to its mount path — until then EVERY redeploy
  wipes uploads; backup exports (ADR-032) include file blobs and remain
  the disaster-recovery path.
- Status: Accepted

## ADR-036 — 2026-08-12 — Per-lead team chat with server-resolved @mentions
- Context: Founder V5 directive: "a mini chat inside every lead so that we
  can ask questions and mention each other... so that when we talk to the
  lead, we have the full picture." Every lead detail page (both apps) needs
  a thread where the team can talk and @mention each other, with mention
  bell notifications. The dangerous parts are who may be mentioned (access
  leak surface) and who claims to have written a message (impersonation).
- Decision:
  - The mentionable set for a lead is derived from the SAME access rule as
    the lead page itself: mentionableUsersFor(leadId) mirrors
    requireLeadAccess (ByteForce staff / B-Systems admins + internal-sales
    on internal-bucket leads + the lead's owner ONLY while holding an
    agent/partner/admin role — a role change drops them out of the set),
    active + approved accounts only. No separate mention ACL to drift.
  - Mentions are resolved SERVER-side only (resolveMentions:
    word-boundaried so "@Ali" never matches inside "@Alina" or an email,
    longest-name-first with span masking). Client-supplied mention ids are
    never trusted. Each resolved mention produces a bell notification (new
    Notification.type "mention"; self-mentions skipped) plus an
    activity-log row (new LOG_ACTIONS action "comment", trigger
    "lead_chat").
  - Bells are per-brand: a NEW ByteForce bell reads new
    /api/byteforce/notifications routes; ByteForce mention rows
    deliberately carry NO lead deep-link (a dual-role user's other-brand
    bell would link the wrong app) — the notification body names the lead
    instead. Deep-links return once notifications carry a brand.
  - Impersonation transparency: a message posted while acting-as is
    labeled "Name (via AdminName)" in the thread, in the mention
    notification title, and in the activity log (CurrentUser now carries
    impersonatorId from the session).
- Alternatives considered: client-supplied mention ids (rejected —
  spoofable; the server must own who can be mentioned); realtime
  websockets for the thread and bells (rejected — the existing
  short-interval polling bell suffices at this scale, per the ADR-009
  precedent).
- Resolves: — (founder V5 directive; no SPEC §11 A-#)
- Consequences: notification volume grows with chat use; ByteForce mention
  deep-links stay deferred until notifications carry a brand.
- Status: Accepted

## ADR-037 — 2026-08-13 — Hand-rolled cookie-locale i18n (Arabic ⇄ English); EN output stays byte-identical
- Context: Founder directive: "translate the whole system... a
  translation button between arabic and english for every single content
  in the entire app." Every user-visible string across all apps must
  render in Arabic or English behind one toggle — without destabilizing
  the existing English-assuming test suite or the pipeline engine's
  canonical constants.
- Decision:
  - No i18n library. A hand-rolled layer in src/lib/i18n/: core.ts
    (Locale = "en" | "ar", Msg = {en, ar}, tFor, dirFor, cookie name),
    server.ts (getLocale reads the cookie, default "en"), actions.ts
    (setLocale server action). The locale lives in a cookie — URLs never
    change.
  - IRON RULE — EN output stays byte-identical: externalizing a string
    into a Msg must not change its English rendering by a single byte.
    This kept the entire pre-existing suite green UNCHANGED (TESTING Run
    025) and is binding on all future edits: any new user-visible string
    is added as a Msg in the right dict module, with the English text
    exactly as it would have been hardcoded.
  - Engine/domain constants (stages, lead types, owner types) stay
    English in code, DB, and API payloads; translation happens at RENDER
    time only, via the helpers in src/lib/i18n/dict/labels.ts.
  - Client components read the locale from a LocaleProvider context; the
    LanguageToggle (EN | عربي chip) is mounted in both app headers and
    on /login; all three root layouts stamp <html lang dir>, so Arabic
    renders full RTL (the design system was already
    logical-properties-based).
- Alternatives considered: next-intl (or a similar library) — rejected:
  a new dependency plus message-catalog/runtime conventions for what is
  a two-locale {en, ar} record; the hand-rolled Msg shape is smaller and
  type-safe. URL-prefix locales (/ar/...) — rejected: doubles the route
  surface and breaks existing deep links and e2e paths; a cookie keeps
  every URL stable and makes the EN-byte-identical guarantee trivial.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: server-side error strings (zod/service ApiError messages
  surfaced in forms) remain English until an error-code scheme exists
  (Entry 022 item (i)); ByteForce thin-page metadata titles are partly
  English; two Arabic terminology choices await founder review — "CRM"
  rendered as "المبيعات", "Retainer" as "عقد دوري" (Entry 022 item (j)).
- Status: Accepted

## ADR-038 — 2026-08-13 — B-Systems Owner list auto-provisions rep cards from sales accounts
- Context: Founder bug report — on the /b-systems/crm board, the drag
  modal's stage forms (e.g. Following Up) render the Owner select with
  only "—", no sales reps. The reps prop threading (board page →
  BsBoard → GroupFieldsV2, and the mirrored PartnersBoard path) was
  already correct in code; the actual cause is the DATA source:
  listReps("bsystems") reads SalesRep cards, but bsystems-brand cards
  are created ONLY by the demo seed (skipped in production — "demo data
  never on production", seed.ts) and the B-Systems app has no rep-cards
  screen (§6.1 Sales Reps is ByteForce-only; nothing in the UI calls
  POST /api/b-systems/reps). On a live system the bsystems SalesRep set
  is empty forever, so EVERY admin/sales Owner select (board modal,
  lead detail panel, partners pipeline forms) rendered empty. The
  actual B-Systems sales team lives in Users (role bsystems_sales, V2
  §0 role map), created via the admin's Users section.
- Decision: new listBsOwnerReps() in src/lib/services/sales-reps.ts —
  auto-provisions a SalesRep card (brand "bsystems", matched by exact
  name, idempotent createMany of the missing ones) for every ACTIVE
  user holding bsystems_sales, then returns listReps("bsystems"). All
  five bsystems Owner-list call sites switched to it (CRM board page,
  lead detail page, partners pipeline board, prospect detail, partner
  detail). FollowUp.ownerSalesRepId keeps its SalesRep FK — no schema
  change, no migration; read-side provisioning self-heals existing
  production data on first page view. Roster is sales accounts only:
  admins appear when they also hold the sales role (A-8 allows one
  account carrying both).
- Alternatives considered: pointing the Owner select at Users directly
  — rejected: FollowUp.ownerSalesRepId FKs SalesRep; a schema/data
  migration for a presentation-source fix. Write-side sync in the users
  service (create/update hooks) — rejected: leaves existing production
  sales accounts without cards until edited; read-side ensure covers
  new AND existing accounts with less surface. Linking SalesRep to User
  by a new userId column — deferred: cleaner rename semantics, but
  needs a migration; name-matching is acceptable now (a renamed sales
  user gets a fresh card; the old card stays for history).
- Resolves: — (founder bug report; no SPEC §11 A-#)
- Consequences: demo/dev environments list the seeded demo cards PLUS
  auto-provisioned cards for demo sales accounts (e.g. Omar Farouk);
  deactivated sales accounts keep their existing card (history) but
  never mint one; renaming a sales user leaves the old card selectable
  alongside the new one until cleaned up in DB (flagged in the
  deferred-userId alternative above).
- Status: Accepted

## ADR-039 — 2026-08-14 — "Didn't answer" is a FLAG on the lead card, not a stage
- Context: Founder directive — "a button that indicates that this lead
  didn't answer, and it appears on the card in the actual CRM... just
  so we know." The MAIN B-Systems CRM has no didnt_answer stage; the
  partnership pipeline's Didn't Answer STAGE (§7.2) is a different flow
  (number slots, automatic return to Lead) and is not what was asked.
- Decision: Lead.noAnswer Boolean @default(false) (migration
  20260813205545_lead_no_answer). setNoAnswer(brand, leadId, value,
  actor) mirrors markReadyToClose: flag update + activity log
  (entityType lead, action update, trigger "no_answer" on set /
  "no_answer_cleared" on clear, from/to stages null); NO stage change,
  NO notification — deliberately OUTSIDE the SPEC §10 transition
  tables, exactly like ready_to_close (V2 §3). API: POST
  /api/b-systems/leads/[id]/no-answer {value: boolean} behind
  requireLeadAccess — every role that can act on the lead can toggle
  it. UI (B-Systems only): a toggle button on the board card beside
  "Mark ready to close" ("Didn't answer" / "Answered — clear flag",
  same drag/navigation click guards), a "No answer" chip on the card
  and on the lead detail header (.badge--noanswer, danger tokens). All
  new user-visible strings are Msg {en, ar}.
- Alternatives considered: a didnt_answer STAGE mirroring the
  partnership pipeline — rejected: the founder asked for an indicator
  ("just so we know"); a stage would rewrite the §10 B-Systems
  transition table, dashboards, and stage forms for what is a marker.
  Notifying admins like ready_to_close — rejected: the founder framed
  it as passive shared knowledge, not an action request.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: the flag survives stage moves and never expires;
  clearing is manual ("Answered — clear flag"). ByteForce is untouched
  (B-Systems only until the founder asks otherwise).
- Status: Accepted

## ADR-040 — 2026-08-14 — ByteForce CRM board gains the intake column (founder override of §6.3)
- Context: Founder bug report — "the CRM in ByteForce is not responding
  to the leads — I added a lead and it's still very empty." SPEC §6.3
  defines the board as FIVE columns (Following Up … Lost), deliberately
  excluding intake; a freshly added lead (stage "new") was therefore
  invisible on /byteforce/crm until its first stage move
  (CrmBoardBody's BOARD_STAGES filtered "new" out of both the query and
  the columns). Assignment was NOT the issue: the board query never
  filtered by salesRepId, and unassigned leads already render with the
  existing "Unassigned" label.
- Decision: BOARD_STAGES = the full engine stage set — the board gains
  a leading New column (matching the B-Systems board), so every
  ByteForce lead is visible from the moment it is created. Intake cards
  show their creation datetime as the key datum (pure data — no new
  user-visible strings; existing EN output byte-identical). Stage sets
  still come from the engine (§5.1), never hardcoded.
- Alternatives considered: keeping §6.3 verbatim and pointing the
  founder at the Leads tables — rejected: the founder's mental model is
  "the CRM responds to the leads", and the sibling B-Systems board
  already shows intake; parity is cheaper than explaining an absence.
- Resolves: founder bug report (overrides SPEC §6.3's five-column
  definition; §10 transition rows untouched — display only).
- Consequences: journey1 now asserts the freshly created lead appears
  in the New column before its first move; dashboards unchanged (the
  "New (not actioned)" tile already counted intake leads).
- Status: Accepted

## ADR-041 — 2026-08-14 — To-Do page: a read-only projection over existing dated records
- Context: Founder — "a to-do page which has the actual date of today
  with the entire tasks of today... following up or proposal or
  anything in the system with a specific date... just a way of
  representing what I have to do today, no fancy stuff, so I don't miss
  anything."
- Decision: /b-systems/todo and /byteforce/todo (nav "To-Do" for every
  role, both apps) rendering todoFor(brand, scope, now) from
  src/lib/services/todo.ts — a PROJECTION over records that already
  carry dates; no new state, nothing to keep in sync. Two sections:
  Overdue (danger accent, only when nonempty) then Today; a row = time
  (clock hidden for date-only records), kind chip, linked name. An item
  is LIVE only when it is its lead's/prospect's LATEST record AND the
  parent still sits in the matching stage (follow-up ↔ following_up;
  arranged outcome-less meeting ↔ meeting_setting) — exactly what the
  boards' key datum shows, so superseded history never resurfaces and
  Overdue stays meaningful. Days are CAIRO calendar days
  (cairoDayWindow, DST-safe via the existing datetime module). Scope
  mirrors requireLeadAccess in the query: bsystems admin all, internal
  sales the internal bucket, agents/partners own leads; ByteForce staff
  all byteforce leads. Partnership-prospect rows, pending statements
  (expectedDate), and open milestones (expectedEnd) are bsystems
  ADMIN-only extras.
- Alternatives considered: a Task table with completion state —
  rejected: the founder asked for representation, not task management;
  a table would drift from the records it mirrors. Including every
  historical follow-up in Overdue — rejected: floods the list with
  superseded rows and buries what is actually actionable.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: proposals carry no due date in the schema, so
  "proposal" appears via the follow-up that every sent proposal
  auto-creates (T-5), not as its own row; if the founder wants
  dated-proposal rows, that needs a schema addition. Rows disappear
  when handled (stage moves) rather than being checked off.
- Status: Accepted

## ADR-042 — 2026-08-14 — ByteForce board parity: drag enabled on the internal pipeline (founder override of A-7)
- Context: Founder — "the CRM in ByteForce is not draggable... it
  should have all the characteristics of the other CRM — the flags, the
  tags, the draggability, drag opens up that thing — the same." SPEC
  A-7 restricted drag to the portal (v1); the internal config carried
  dragEnabled: false and /byteforce/crm was a static server-rendered
  read-only board.
- Decision: internalCrmConfig.dragEnabled = true — the engine's
  existing generic drag path serves the internal pipeline unchanged
  (drag == the matching Next Action: same required group, same §10
  trigger id, e.g. T-1 for a drop on Following Up). The
  transition.test.ts case that asserted drag rejection on internal
  (A-7) was REWRITTEN to assert the new behavior — group + trigger
  parity — per the founder override. New client component
  src/components/internal/InternalBoard.tsx ports the BsBoard
  experience: dnd drag with the drop-opens-stage-form modal (the
  INTERNAL §6.2 field groups, now exported from LeadEventPanel — one
  source for panel and modal), whole-card click with the post-drag
  click guard, lift/clip drag layering (data-drag-origin), count
  pills, and the didn't-answer toggle + "No answer" chip (new POST
  /api/byteforce/leads/[id]/no-answer behind requireBrandStaff). The
  ByteForce lead detail header shows the chip too. CrmBoardBody stays
  the server side: it precomputes all labels so the client is
  string-free; modal copy reuses the existing board Msgs (EN
  byte-identical). A sibling component was chosen over one shared
  board: the two brands' form systems differ structurally (role-aware
  GroupFieldsV2 + milestone won-tab vs internal fields + technical
  owner/collected won form) and B-Systems e2e selectors stay untouched.
- Alternatives considered: one brand-parameterized board component —
  rejected for now (see above; revisit if the form systems converge).
  Keeping A-7 and pointing the founder at Next Actions — rejected:
  founder directive supersedes.
- Resolves: founder bug/feature report (overrides SPEC A-7 for the
  internal pipeline; §10 rows unchanged — a drag IS the matching row).
- Consequences: journey1's flow is unchanged (actions still work);
  e2e/byteforce-board.spec.ts covers drag→form→confirm, the
  didn't-answer toggle, and whole-card open on /byteforce/crm.
- Status: Accepted

## ADR-043 — 2026-08-14 — Lead archive: a soft-hide flag, no data loss, restorable
- Context: Founder — "go inside a lead and archive it, it goes into the
  archive; I can open the archive and unarchive."
- Decision: Lead.archived Boolean @default(false) + archivedAt
  DateTime? (migration 20260813232652_lead_archive). setArchived(brand,
  leadId, value, actor) toggles the flag (activity-logged "archived" /
  "unarchived"); POST /api/b-systems/leads/[id]/archive behind
  requireLeadAccess (admin any / sales internal / agent+partner own)
  and /api/byteforce/leads/[id]/archive behind requireBrandStaff.
  Archived leads leave: both CRM boards, the Leads lists' default
  views, the rep-card counts + unassigned count, every lead-based
  dashboard number, the admin-home external pipeline, and the To-Do
  projection. The way back: the B-Systems Leads page's new view select
  ("Active" default / "Archived" — that IS the archive) and a matching
  Active/Archived toggle on the ByteForce rep-leads tables; unarchive
  lives on the lead detail (Archive asks an inline confirm à la
  DeleteLeadButton; Unarchive is one click; an "Archived" badge shows
  in both detail headers, .badge--archived, surface-tint tokens).
- Alternatives considered: hard delete — exists already (admin, V2
  §11) and loses data; a terminal "archived" STAGE — rejected: archive
  is orthogonal to pipeline position (the stage survives and returns
  intact on unarchive).
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: financial surfaces deliberately KEEP archived leads'
  records — clients/toBeCollected, Won Leads, statements, and payments
  are money-trail views, not lead lists. Agent/partner detail tables in
  the admin's Agents/Partners sections also keep them (management
  views). An agent who archives an own lead restores it via the lead's
  URL or asks the admin (agents have no archive list) — flagged below.
- Status: Accepted

## ADR-044 — 2026-08-14 — Local PostgreSQL clusters are initialised UTF8 (locale C)
- Context: The universal lead search (founder: "a search that applies to the
  mobile number and to the name of the lead or the name of the company")
  500s on any Arabic query, and Arabic lead names cannot be stored at all:
  `character with byte sequence 0xd8 0xaf in encoding "UTF8" has no
  equivalent in encoding "WIN1252"` (SQLSTATE 22P05). Root cause:
  `embedded-postgres` (ADR-033) runs initdb with no flags, so on Windows the
  cluster inherits the OS locale — English_United States.1252 — and every
  database, template0/1 included, is created WIN1252. The platform is
  bilingual (ADR-037), so this is a hard defect, not a preference.
- Decision: scripts/local-postgres.ts passes
  `initdbFlags: ["-E", "UTF8", "--locale=C"]` to every cluster it creates
  (dev 5433, vitest, Playwright). UTF8 requires a matching locale and C is
  the portable one on Windows; ILIKE case-insensitivity is unaffected for
  ASCII and irrelevant for Arabic (no case). A cluster that already exists is
  never re-initialised, so startLocalPostgres now probes `SHOW
  server_encoding` on a pre-existing cluster and prints a loud warning naming
  the data dir when it is not UTF8.
- Alternatives considered: forcing client_encoding on the connection string —
  rejected: the DATABASE encoding is the constraint, no client setting lets a
  WIN1252 database hold Arabic. Sanitising/rejecting non-Latin-1 input at the
  app layer — rejected: it would amputate half the product's languages.
  `--locale=en-US.UTF-8` — not available on Windows initdb.
- Resolves: BUG-006.
- Consequences: fresh clusters (both test suites, every new dev machine) are
  UTF8 immediately. The founder's EXISTING .pgdata/dev cluster stays WIN1252
  until it is deleted and recreated (`npm run db:up` after removing the
  folder, then `npx prisma migrate deploy` + seed, or an ADR-032 backup
  export/import to carry data across) — the new warning says so on every
  start. Managed/production Postgres is UTF8 by default and was never
  affected. Collation C changes text ORDER BY to byte order on local
  clusters; the app orders by timestamps or by curated labels, and the full
  suite passes unchanged.
- Status: Accepted

## ADR-045 — 2026-08-14 — Undo: a snapshot-inverse behind an allowlist, one step, never financial
- Context: Founder — "we need an undo button; I don't know what's the best way
  to do it, but figure out the best way to have an undo button that undoes the
  last action I did on the system." The system's writes are transactional and
  side-effecting (a stage move can mint child records, clients, won deals,
  milestones and statements), so "undo" cannot mean "reverse the last SQL".
- Decision: an UndoEntry table (migration 20260814131216_undo_entry). Every
  UNDOABLE mutation writes exactly one row INSIDE its own transaction carrying
  the INVERSE — the prior state plus the ids that write created — never a
  replay log. The allowlist is explicit: lead stage event (revert the stage +
  the auto-cleared no-answer flag, delete the group record(s) it created,
  restore any record it mutated in place), no-answer toggle, ready-to-close
  flag, archive/unarchive, lead field edit (prior value of exactly the edited
  fields), lead create (delete the lead), and partner-prospect stage event.
  Everything else is simply not recorded.
  Five guards, all server-side in performUndo:
  (1) OWNERSHIP — an entry belongs to the user who made the change; admins are
      not special, they undo their own actions only.
  (2) RECENCY — only that user's latest unconsumed entry, and only within
      UNDO_WINDOW_MS (10 minutes); past it the entry is retired, not applied.
  (3) INTEGRITY — the entity's updatedAt is fingerprinted at write time; if it
      differs at undo time the answer is "This changed since — undo is no
      longer safe" and nothing is touched.
  (4) ONCE — the row is claimed with a conditional updateMany inside the undo's
      own transaction, so a double-click finds count 0 and gets a clean 409.
  (5) HONESTY — actions that are NOT undoable retire the user's pending entries
      (invalidateUndo): a Won transition, a lead delete, a partner conversion, a
      milestone check/uncheck, a statement created or marked paid. The button
      goes quiet rather than offering to revert something older than the last
      thing that happened.
  Undo is ONE STEP, not a history stack: applying it also retires that user's
  other pending entries (walking further back would offer inverses whose
  fingerprints the undo itself has just invalidated). Every undo writes an
  ActivityLog row (action "update", trigger "undo") — a reversal is history,
  not a silent rewrite. UI: a snackbar-style pill at the bottom start of every
  page in both apps (POST /api/undo), labelled with the sentence the server
  stored when the action happened, in EN or AR.
- Alternatives considered: full event-sourcing / replay (every write becomes an
  event and undo replays the log) — rejected: it demands rewriting every
  service around an event store, and inverse-replaying side effects (client
  creation, commissions) is exactly the dangerous part; generic DB-level
  rollback (savepoints, temporal tables, restoring a backup) — rejected: it
  cannot be scoped to ONE user's last action while other people keep working,
  and it would silently revert their writes too; a global "trash/restore for
  everything" — rejected as a much larger product, unasked for; making Won
  undoable while nothing financial exists yet — rejected: it would have to
  unwind a WonDeal, its milestones and the auto-created Client, and the moment
  the rule ("only if untouched") is a moment old it is a data-loss bug.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: the header stays as it was — the pill floats instead, because
  both app headers are full at 1440px (a chip there pushed nav links into the
  hidden overflow). persistGroup now RETURNS what it wrote (GroupWrites), which
  the leads and partners services thread into the snapshot. The fingerprint
  covers the ENTITY ROW: a change to a child record that never touches the lead
  row is not detected, so an undo can still delete the group record it created
  under a later, unrelated child write — bounded by the 10-minute window and by
  undo only ever deleting ids it recorded itself. Impersonated writes carry the
  impersonated user's id, so the undo belongs to that account. Seed/system
  writes have no actor id and are never undoable.
- Status: Accepted

## ADR-046 — 2026-08-17 — Same-stage records: engine next actions that add a record and never move the card
- Context: three founder asks that are one mechanism. (a) "The follow-up
  column should have a way of being a brief follow-up — if I followed up
  with them and they need another follow-up, add a button inside the
  lead." (b) "When we put it in negotiations we need a follow-up for the
  negotiation itself — the date we will have a response for them on the
  proposal." (c) "The meeting setting, the same thing — a button to
  reschedule." Each needs a NEW dated record while the card stays exactly
  where it is, and each must reach the boards, the activity log, undo and
  the To-Do page with no bespoke plumbing.
- Decision: SAME_STAGE_ACTIONS — three engine next-action ids
  (follow_up_again, negotiation_follow_up, reschedule_meeting) that the
  transition core resolves to `toStage === fromStage`. They are ordinary
  next actions in every other respect, so persistGroup, the Zod
  completeness gates, ActivityLog (T-10), ADR-045's undo snapshot and
  ADR-041's To-Do projection all serve them unchanged. Ids are
  deliberately NOT stage names, so nothing can mistake one for a move.
  · Availability comes from the CONFIGS, never from the UI:
    follow_up_again + reschedule_meeting on internal, bsystems AND
    partners (all three have Following Up and Meeting Setting);
    negotiation_follow_up on bsystems only (V2 §1's negotiation stage).
    Every role that can act on the lead gets them — they are records,
    not wins.
  · Groups: follow_up_again → the follow-up group, context "initial";
    negotiation_follow_up → the follow-up group with a NEW context
    "after_negotiation" (title "Response due after negotiation") so the
    record reads as the promised response date rather than a generic
    follow-up; reschedule_meeting → the MEETING group, i.e. a NEW
    meeting record — NOT T-7's "meeting_reschedule" group, which edits
    the existing meeting in place. A new record is what makes the boards
    and the To-Do (both "latest record" readers) swap to the new slot
    and stop counting the old one, which is exactly what the founder
    asked for ("a button to reschedule" that supersedes).
  · Triggers sit OUTSIDE the SPEC §10 tables and are named for what they
    are — FU-AGAIN, NEG-DUE, MTG-RESCHEDULE — following the existing
    non-§10 convention (B-RTC, no_answer, archived, undo). They are new
    founder rows; inventing T-11/B-10 would imply a §10 table row that
    does not exist.
  · Activity log: a same-stage action writes action "group_added" with
    NO from/to stages, because nothing moved. Every other same-stage
    case (T-7's delayed meeting, re-selecting the current stage) keeps
    its existing "stage change" wording byte-for-byte.
  · Undo: the pill says "Recorded another follow-up on X" / "Recorded
    the response date on X" / "Rescheduled the meeting on X" instead of
    ADR-045's "Moved X to …", which would be a lie.
  · To-Do (ADR-041) gains the NEGOTIATION stage, and negotiation NOTES
    join the latest-record race — otherwise a follow-up left behind by
    Following Up would resurface the moment the card entered Negotiation.
  · UI: all three panels (BsEventPanel, LeadEventPanel,
    ProspectEventPanel) filter same-stage actions OUT of the "Next
    action" select and render them as buttons above it, reusing that
    stage's existing role-aware form (SAME_STAGE_FORM_TARGET). Agents
    keep their V2 §3 day-only follow-up form. A reschedule always
    records an ARRANGED meeting, so the "did you agree on a time?"
    question is not asked (lockArranged).
- Alternatives considered: special-casing the UI with a bespoke endpoint
  per button — rejected: it would bypass the engine, the undo snapshot
  and the group gates, and it would have to be built three times. A
  dedicated "brief follow-up" record type — rejected: it is a follow-up;
  a second table would fork every reader (boards, To-Do, GroupHistory).
  Making reschedule reuse T-7's in-place meeting_reschedule group —
  rejected: mutating the old row hides the history the founder is
  keeping and leaves nothing for "supersedes" to mean.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: FOLLOW_UP_CONTEXTS gains a fourth member appended at the
  END (no stored context shifts meaning; `context` is a plain String
  column, so no migration). follow_up_again deliberately stores context
  "initial" — a repeat follow-up IS a follow-up, and the timestamps
  already tell them apart; flagged for the founder in case a distinct
  label is wanted. The B-Systems board's negotiation card now shows
  "Response: <date>", but only while that follow-up is newer than the
  negotiation note the stage was entered with.
- Status: Accepted

## ADR-047 — 2026-08-17 — Lead OWNERSHIP is assignable; referral ATTRIBUTION is not
- Context: founder — "inside the lead I have a button or an option to
  assign it to one of my partners or one of my agents who will be
  responsible for that lead, and it will be visible in his system and
  counted as his lead, and he is the owner."
- Decision: assignLeadOwner(leadId, targetUserId, actor) sets
  Lead.ownerUserId and DERIVES Lead.ownerType from the target account's
  role (bsystems_agent → "agent", bsystems_partner → "partner",
  bsystems_sales → "internal"). Those two columns already are the
  system's answer to "whose lead is this": listOwnLeads scopes the
  agent/partner board by ownerUserId, requireLeadAccess gates by it, the
  owner buckets and filters read ownerType, the To-Do scope mirrors the
  guard, and the won-lead / commission surfaces key off the owner. So
  one write makes the lead appear on that person's board and count as
  theirs everywhere, with no per-surface changes.
  · ADMIN ONLY (requireBsAdmin, not requireLeadAccess): handing work to
    someone else is a management act. An agent must never be able to
    push their own lead onto a colleague, nor pull one to themselves.
  · Targets must be ACTIVE and APPROVED and hold an assignable role;
    admins are deliberately not offered — the admin bucket is where an
    unassigned lead sits, not a person's workload.
  · Lead.partnerId is NOT touched, and the code says so at the call
    site. It is the PP-5 referral ATTRIBUTION — which partner company
    introduced the lead — and SPEC §5.5 makes it permanent. Ownership
    (who works it, whose commission surfaces list it) and attribution
    (who brought it) are different facts; conflating them would
    silently rewrite the money trail. The lead detail now shows both:
    "Agents · Karim" beside "Partner: Referrer LLC".
  · The new owner is notified (Notification type "assigned",
    userId-addressed, deep-linked through Notification.leadId) inside
    the same transaction — the founder's "visible in his system".
  · UNDOABLE (ADR-045 kind "lead_assign"): the inverse is exactly the
    two ownership columns. Blocked on archived leads by the existing
    assertNotArchived guard.
- Alternatives considered: reusing Lead.partnerId as "the partner who
  owns it" — rejected, see above. A separate assignment table with
  history — rejected: ownership is a single current fact and the
  ActivityLog already records every handover ("assigned"). Letting the
  lead's own owner reassign it — rejected: that is delegation, and the
  founder framed this as the admin distributing work.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: assigning to a bsystems_sales account sets ownerType
  "internal" AND records ownerUserId, which internal-bucket views did
  not previously carry — harmless (they filter by ownerType) and it is
  what puts the person's name on the lead. getLeadDetail now includes
  the owner account so the detail can name the person.
- Status: Accepted

## ADR-048 — 2026-08-17 — The call sheet: a phone-first page behind a tel: link
- Context: founder — "when using the system from the phone there should
  be a button to call the lead instantly so it dials the lead. And
  whenever you dial, it opens the page where all the information of the
  lead is displayed — his name, his industry, the last update, the last
  comment, all of his story — the stage records, the details, all inside
  that page that pops up when we click dial, so I can talk with him on
  the phone and see everything."
- Decision: a real ROUTE, not a modal —
  /b-systems/crm/lead/[leadId]/call and
  /byteforce/leads/lead/[leadId]/call — both rendering the shared server
  component components/shared/CallSheet.tsx, guarded by
  requireLeadAccess (the URL is not a way around the walls; an agent
  opening a colleague's call sheet gets the 404 page).
  · The DIALER is opened by a plain `<a href="tel:…">`, never a script.
    That is what makes the founder's sentence literally true: the OS
    takes over, and returning from the call leaves the sheet exactly as
    it was, still scrolled where you left it. A modal would not survive
    the hand-off and could not be linked to from a board card.
  · The href is sanitised by lib/phone-dial.ts (leading "+" or "00"→"+",
    digits only); the number is DISPLAYED exactly as the team typed it.
    Deliberately separate from auth/phone.ts's normalizePhone, which
    produces a login identifier for a stored account — a lead's number
    is free text (landlines, extensions, foreign numbers) and must never
    be rewritten in the database.
  · Order is the order you need mid-call: a STICKY identity block (name,
    company, stage/flags, the big Call button, back-link) that stays a
    thumb away however far you scroll; then other contacts (the email as
    a mailto:), the essentials grid, the LATEST update, the chat, the
    negotiation notes, the full stage records, the full history.
  · Everything below the sticky block REUSES the lead detail's own
    renderers — GroupHistory, LeadChat, HistoryPanel, StageBadge, the
    .fields-grid — so the call sheet cannot drift from the lead page.
    "Latest update" is HistoryPanel over history.slice(0, 1): one
    renderer, one wording, no second implementation of "what happened".
  · Entry points: a "Call" button in the lead-detail header (both
    brands) and a "Call" chip on every board card. The card chip stops
    propagation on BOTH click and pointerdown, so it neither starts a
    drag nor triggers the card's whole-card navigation.
- Alternatives considered: a modal over the board — rejected: it cannot
  be deep-linked, and the founder wants the page still there after the
  call. Rendering the lead detail with a `?call=1` flag — rejected: the
  lead page is a two-column work surface built for a desktop; the call
  sheet is a single reading column with a sticky CTA, and mixing them
  would compromise both. A click-to-call integration (WhatsApp/VoIP) —
  out of scope; tel: is what "so it dials the lead" means on a phone.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: Lead carries exactly ONE number in the schema
  (alternativeNumbers exists only on PartnerProspect, §7.2/V2 §6), so
  "any alternative numbers" is served by the email as a mailto: line;
  giving a lead several numbers would be a schema addition — flagged for
  the founder. The chat on the call sheet is the FULL LeadChat
  (composer included), which is deliberate: a note taken during the call
  is the note most worth having.
- Status: Accepted

  ADDENDUM (brand-auditor, pre-commit): the board card's dial chip is
  OUTLINED in link ink, not filled with --color-accent. Accent is the
  Won cue in both brands (B-Systems Signal Pink; ByteForce orange IS
  --color-stage-won-accent), so filling a chip that appears on every
  card in every column would have destroyed that cue and blown SPEC
  §4.3's 12% share on the densest view in the product — and white on
  either accent measures ~3.1–3.3:1 at 10px against AA's 4.5:1. The
  lead-detail Call button is --color-primary for the same reason: it is
  the page's one true action, and "Ready to close" already owns the
  page's pink. The displayed number carries direction: ltr +
  unicode-bidi: isolate (and dir="ltr"): a "+20 100 …" run reorders
  under RTL otherwise, and on this page the number IS the content.

## ADR-049 — 2026-08-17 — Permanent user deletion: destroy the login, preserve the business record
- Context: founder — "give me the ability to completely delete a user,
  not just deactivate it." V2 §11 already had a REVERSIBLE deactivate
  (Remove / Reactivate); the ask is a genuine hard delete. The schema
  was audited FIRST: every reference to User was enumerated with its
  actual ON DELETE clause before a line was written.
- Decision: deleteUser(userId, actor) — admin only (DELETE
  /api/b-systems/users/[id] behind requireBsAdmin), one transaction, and
  an EXPLICIT fate for every reference rather than whatever the FK
  happens to do:
  · owned LEADS — KEPT. ownerUserId → null, ownerType → "admin" (the
    unassigned bucket), one ActivityLog row per lead (trigger
    "owner_deleted"). The pipeline belongs to the company, not to the
    person; the FK's SET NULL alone would have left them in a dead
    "agent" bucket that no board renders.
  · agent profile (PortalRep) — DELETED (cascades from User); its CV
    Attachment is deleted FIRST and the stored FILE removed, because
    Attachment.portalRepId is SET NULL and would otherwise leave an
    orphan row and a stray file on disk for ever.
  · FollowUp.ownerPortalRepId — SET NULL by the FK; the follow-up
    survives its owner.
  · Partner.userId — NULLED. The partner COMPANY, its prospect, its
    referred leads and its commissions survive; only the login goes.
  · Statement.closerUserId — NULLED (there is no FK; it is a plain
    column). closerLabel is denormalised, so the MONEY TRAIL KEEPS THE
    NAME — a paid statement must never become anonymous.
  · LeadComment.authorUserId — SET NULL by the FK; authorLabel carries
    the name, exactly like the activity log.
  · Notification, UserRole — CASCADE.
  · UndoEntry — DELETED (no FK): their pending inverses die with the
    account.
  · ActivityLog — KEPT, UNTOUCHED. actorLabel is denormalised history;
    deleting the actor must not rewrite what happened.
  Guards: never yourself ("You cannot delete your own account"); never
  the pinned bootstrap admin admin@byteforce.com (bootstrap.ts recreates
  it on the next sign-in, so deleting it is meaningless). Anything this
  policy has NOT released raises a foreign-key error on the final
  user.delete, which aborts the whole transaction and REFUSES with
  "still referenced by records that cannot be released — deactivate it
  instead": nothing is ever half-deleted.
  NOT UNDOABLE, like every destructive path (ADR-045): it retires the
  acting admin's pending entries so the Undo button never offers
  something older instead. The deletion is itself activity-logged
  (entityType "user", trigger "user_deleted").
  UI: a "Delete" button beside the reversible "Remove", opening a
  two-step confirm that NAMES the person, lists what is kept and what is
  destroyed, says it cannot be undone, and points at Remove for anyone
  who only wants to block access. It is hidden for yourself and for the
  bootstrap admin (the server enforces both anyway).
- Alternatives considered: cascading the leads with the user — rejected
  outright: it would delete the company's pipeline to remove one login.
  Anonymising instead of deleting ("Deleted user" placeholder account) —
  rejected: the founder asked for the account to be GONE, and the
  denormalised labels already give history a readable actor. Deleting
  the ActivityLog rows — rejected: an audit trail that can be erased by
  deleting its actor is not an audit trail. Making it undoable —
  rejected: consistent with ADR-045, deletions are not undoable because
  the data is gone.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: a deleted agent's leads land in the ADMIN bucket, not
  back with whoever referred them — the admin redistributes them with
  the new "Assign owner" control (ADR-047), which is the intended pair.
  Statements keep paying out under a name with no account, which is
  correct: the obligation outlives the login. Deactivate remains the
  right tool for "block access, keep everything", and the confirm dialog
  says so.
- Status: Accepted

## ADR-050 — 2026-08-17 — Partners & Agents: one board, two card kinds, two Won gates

- Context: the founder — "I want the CRM of the partners to be the CRM of
  the partners and agents. So whenever I'm adding someone into the CRM,
  it could be a partner or an agent, each one with their specific
  fields, but they all appear as cards in the CRM so I can follow up
  with the partners and the agents at the same time. Whenever someone is
  applying and is waiting in the registration, they will be just waiting
  in the registration — they will not appear in the CRM. The agents that
  appear in the CRM are the ones I put. And once I put them Won, I have
  to create for them a user and a password — they will not apply, I will
  create for them a user and a password. And the partners as it is.
  We're just adding the agents." Clarified the same day: "the fields of
  adding an agent is the fields when he applies by himself."
  Until now the §7.2 board carried exactly one thing — a partner company
  on its way into the directory. Agents arrived only through the public
  signup form and the Registrations queue, so an agent the founder was
  courting had nowhere to live: no card, no follow-ups, no meetings, no
  cold-call recording, no pipeline at all.
- Decision: ONE board, TWO kinds of card, and the pipeline itself does
  not change. `PartnerProspect.kind` is "partner" | "agent" (default
  "partner", so every existing row keeps its meaning and its data).
  1. FIELDS ARE KIND-CONDITIONAL, IN ZOD, NOT IN THE DATABASE.
     companyName and businessActivity became NULLABLE and `address` +
     `speciality` were added, because one table now holds two shapes.
     Requiredness lives in `createProspectSchema`'s superRefine and in
     one shared `kindIssues()` helper the edit path re-runs, and the two
     kinds are DELIBERATELY ASYMMETRIC:
     · partner ⇒ companyName + businessActivity, exactly as before
       ("and the partners as it is" — not relaxed);
     · agent ⇒ NOTHING beyond the base name + number. Founder: "the CV
       should be optional. Everything is optional other than the name
       and the number... just to not confuse this one." The number, as
       one of the two mandatory fields, is held to the signup form's
       `isValidPhone` rule.
     Only the columns belonging to the card's kind are ever written; the
     other set stays null whatever the payload says. A future reader
     should not "fix" the asymmetry into symmetry — it is the founder's.
  2. THE AGENT FIELD SET IS THE SIGNUP FORM'S, not a set we designed —
     first name, last name, phone, email, address, speciality, CV —
     reusing dict/auth's `fields` and `signup` Msgs so the CRM form and
     the public form cannot drift apart. The same field SET, a laxer
     rule about which are required: the admin is usually opening the
     card mid-phone-call. Minus the password: at signup the applicant
     sets their own; here the ADMIN sets it at the Won gate, which is
     the founder's whole point.
     THE STRICTNESS MOVES TO THE GATE, which is what this pipeline's
     gates are for (PP-4 already blocks until the partner record is
     complete). `wonAgentSchema` requires firstName, lastName, address,
     speciality, email, password and phone — prefilled from the card
     where it has them, typed in at the gate where it does not. That is
     not merely tidy: `PortalRep.address` and `.speciality` are NOT NULL
     columns, so the gate is the last honest place to insist. Every
     message names its own field (and uses Zod's `error` option, not
     just `min`, so a MISSING field reads the same as an empty one
     instead of "expected string, received undefined").
  3. THE KIND IS CHOSEN ONCE AND IS IMMUTABLE. `updateProspectSchema`
     does not contain `kind` at all, and `updateProspect` re-validates
     against the STORED kind and writes only that kind's columns. The
     Won gate's behaviour hangs off the kind, so a card that could
     switch mid-pipeline could convert into the wrong thing.
  4. THE ENGINE IS PARAMETERIZED, NOT FORKED. `partnersConfigFor(kind)`
     returns the one partners config with the Won gate swapped:
     `won_partner`/`create_partner` or `won_agent`/`create_agent`.
     Stages, next actions, drag rules, same-stage records, PP-1/PP-2's
     numbers flow and every stage form are literally the same code, so
     an agent card follows up, misses calls, returns to Lead on a new
     number, meets, is lost — all of it — exactly like a partner card.
  5. PP-4a, THE AGENT WON GATE, MINTS THE WHOLE ACCOUNT IN ONE
     TRANSACTION: User (email + normalized phone, hashed password AND
     the `passwordPlain` admin-visibility copy, `active: true`,
     `registrationStatus: "approved"`), the `bsystems_agent` UserRole,
     and the PortalRep profile — the same three writes `signupRep`
     makes, minus the waiting. Approved from birth is the founder's rule
     stated positively: the admin created them, so there is nothing to
     approve. Duplicate email or phone is refused with the signup path's
     own message and nothing is written.
  6. THE CV SURVIVES THE JOURNEY. The card owns it as an Attachment of
     kind "cv" (the prospect's attachment relation is filtered by kind
     everywhere, so it never appears in the cold-call recordings
     player), optional at creation and addable later. At the gate it is
     RE-PARENTED onto the created PortalRep — moved, not copied — so the
     file is neither duplicated nor orphaned and the agent's profile
     shows exactly what a self-applied agent's would. It is optional
     EVERYWHERE — card and gate alike: an agent converted without one
     simply has no CV yet and can upload it from their own profile.
     Neither dropzone marks its input `required`, because the design
     system stars any required dropzone in accent and a star on
     "optional" copy contradicts itself.
  7. REGISTRATIONS AND THE BOARD STAY DISJOINT. No code path links a
     signup to a prospect; a signup still creates a pending user visible
     only in Registrations, and a test asserts it creates no card.
  8. THE SECTION IS RENAMED "Partners & Agents" / "الشركاء والوكلاء" —
     nav, eyebrow, h1, page titles, edit-modal eyebrow, the add button
     ("Add partner or agent"), the save button ("Save card") and the two
     To-Do row labels. This is a founder-directed English rename, so it
     is the ONE sanctioned exception to the byte-identical-EN rule
     (ADR-037); every e2e assertion that read the old wording was
     updated in the same commit. The ROUTE /b-systems/partners-pipeline
     is deliberately unchanged: no dead links, no redirects to maintain.
- Alternatives considered: a SECOND board/table for agents — rejected,
  it is the exact opposite of "they all appear as cards in the CRM so I
  can follow up with the partners and the agents at the same time", and
  it would have duplicated the whole pipeline. Making the agent columns
  NOT NULL with a discriminator per table (table-per-kind) — rejected:
  the shared pipeline is the feature, and every child record
  (FollowUp/Meeting/LostInfo/Attachment) already points at
  PartnerProspect. Enforcing requiredness in the DB with CHECK
  constraints — rejected: Prisma cannot express it and the error would
  reach the user as a constraint violation instead of a field message.
  Letting the kind be edited — rejected, see (3). Creating the agent
  account at CARD creation instead of at Won — rejected: it would put a
  live login in the world for someone who is still a prospect, and the
  founder tied the account explicitly to "once I put them Won".
  Auto-generating the agent's password — rejected: the founder says "I
  will create for them a user and a password", and the partner gate
  already works that way (ADR-034's supersession of the V2 §8 auto
  password). Splitting the card's single `name` into firstName/lastName
  COLUMNS — rejected as two columns earning nothing: the gate prefills
  from a first-space split and the admin confirms or corrects it before
  the profile is written.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: `PartnerProspect.agentUserId` is a new optional FK to
  User with ON DELETE SET NULL, so an agent whose account is hard-
  deleted (ADR-049) leaves the card converted with no account — the same
  policy Partner.userId already has. `deleteProspect` deletes an
  unconverted agent card's CV file with it, but a CONVERTED agent's CV
  has already moved to their profile and is untouched, which is right:
  the account outlives the card. The partners board has no FilterPanel
  today, so there is no Kind filter — the chip on every card plus the
  `data-kind` attribute carry the distinction; adding a filter later is
  the CRM board's existing searchParams pattern. `listAgentsDetailed()`
  is an unfiltered PortalRep query, so a converted agent appears in the
  Agents section with no change at all — and, since no Partner row is
  created, never in the Partners directory.
  brand-auditor on the diff returned FAIL and every finding was fixed
  before the commit. Two were real defects: the CV dropzone marked its
  input `required` while its own copy said "optional", firing the design
  system's accent required-star on a contradiction; and an agent card's
  subtitle is a PHONE NUMBER while the converted-agent line ends in an
  EMAIL — both Latin runs inside RTL prose with no isolation, the defect
  ADR-048 found on the call sheet. The fix generalises that one: a
  `.u-ltr { direction: ltr; unicode-bidi: isolate }` utility now carries
  every number and address on these pages (including the "·"-joined
  number lists, isolated per item rather than as one block), and
  `pProspect.agentAccountCreated` deliberately ENDS before the email
  instead of interpolating it — `formatMsg` is a plain substitution and
  cannot isolate what it inserts. The rest were reuse corrections: the
  kind chip now uses the board's own `.bcard-chips` + `.bcard-tag` (10px,
  in scale with every other chip on a card) instead of a hand-rolled
  flex row and the 12px table chip; the edit modal and the detail h1 use
  `badge badge--entity`, already the "what kind of record is this" badge
  in Registrations and Users; and `pCommon.address` / `pCommon.email` /
  `pPanel.password` — byte-identical clones of dict/auth's own labels,
  which this work put side by side in a single file — were deleted in
  favour of the auth dict. `nav.partnersAndAgents` now REFERENCES
  `pPipeline.title` rather than restating it, so the nav item and the
  page heading cannot disagree.
- Status: Accepted

## ADR-051 — 2026-08-17 — The data-entry role: two create permissions, no ownership

- Context: the founder — "I want to add a type of user called data entry.
  This user is just able to add leads or partners or agents. They can add
  in the CRMs — either the CRM of the partners or the CRM of the leads.
  They are just adding, and they will not be the owner of what they add.
  It will be with no owner until the admin decides which owner is these
  leads. But they are just adding leads." Every existing role owns
  something: admins own the company's pipeline, sales own the internal
  bucket, agents and partners own their own leads. This one owns nothing
  by design, which is a shape the system had no room for.
- Decision: `bsystems_data_entry`, a least-privilege role enforced
  SERVER-SIDE, never by a hidden button.
  1. THE PERMISSION SET IS TWO CREATE ACTIONS. `POST
     /api/b-systems/leads` and `POST /api/b-systems/partners-pipeline`
     (plus that card's CV upload, because the CV is part of adding an
     agent). Nothing else. The wall is built by CONSTRUCTION rather than
     by enumeration: every other B-Systems endpoint already names the
     roles it accepts, and none of them names this one, so a new
     endpoint written tomorrow refuses it by default. Only two guards
     mention it — `requireProspectCreator` (admin or data entry) and the
     lead-create route's list — and both are named for the ACT, not the
     role.
  2. OWNERSHIP USES THE STATE THAT ALREADY MEANT THIS. `bucketFor`
     returns `{ ownerType: "internal", owned: false }` and the route
     also strips any `salesRepId`, so the lead lands exactly where A-6's
     "unassigned" has always lived: internal bucket, no rep, no owner
     account. No new state, no new column, no new enum value. The admin
     hands it on with ADR-047's "Assign owner", which is the pair.
     A data-entry account is never itself assignable — `ownerTypeForRole`
     returns null for it and `listAssignableOwners` does not select it.
  3. THE QUEUE IS FINDABLE. A lead nobody owns is invisible in a
     board built around owner buckets, so the Leads sidebar (and the CRM
     board's matching control) gains an "Unassigned" owner choice —
     `{ ownerType: "internal", salesRepId: null, ownerUserId: null }`,
     special-cased in `listBsLeads` because it is the ABSENCE of an
     owner inside a bucket, not a bucket. And every entered lead
     broadcasts a `needs_owner` notification to the admins ("New lead
     added by X — needs an owner"), deep-linked through the existing
     `Notification.leadId`, exactly like the ready-to-close flag.
  4. WHO TYPED IT IN IS NOT WHO OWNS IT. `Lead.createdByUserId` and
     `PartnerProspect.createdByUserId` are new nullable FKs (SET NULL),
     stamped by `createLead`/`createProspect` on EVERY path — it is
     useful audit data whoever entered the record, and making it
     universal means the data-entry view is a query, not a special case.
     They are declared as real RELATIONS, not bare String ids, because
     IMPLEMENTATION.md's ADR-049 lesson is that a `userId` column
     without a relation is invisible to cascade planning.
  5. THEIR OWN PAGE, AND ONLY IT. `/b-systems/entry`: the two Add
     buttons and a read-only list of what THEY entered, with each row's
     state named from their point of view ("Waiting for an owner" /
     "Picked up"). Their nav has exactly one item, which is the honest
     picture of the permission set.
  6. THEY MAY CORRECT WHAT THEY TYPED, BRIEFLY. Fixing a typo a minute
     later is the same act as typing it; editing after someone has
     picked the record up is not. So `assertCanCorrect` allows a PATCH
     only when the row was created by this user AND is structurally
     untouched — a lead still in `new` with no owner, no rep and not
     archived; a card still in `lead` and not converted. Defined
     structurally, never by a clock. NEEDS FOUNDER CONFIRMATION.
  7. THE ONE-STEP UNDO STAYS, AND IS ALREADY BOUNDED. ADR-045's undo is
     personal (only its author may apply it) and `lead_create` only ever
     deletes a lead that still has NO child records — so a data-entry
     user can retract a lead they just typed by mistake, and can do
     nothing else with it. That is deliberately not the same permission
     as DELETE, which they are refused: undo retracts your own last
     keystroke, deletion removes the company's record. `createProspect`
     records no undo entry at all, so cards are not retractable this way.
  8. SIGNED-IN USERS NO LONGER BOUNCE TO THE SIGN-IN FORM.
     `requirePageRole` used to redirect any failure to `/login`. With a
     role that has one page, every other B-Systems URL would have looked
     like an expired session, so it now sends an AUTHENTICATED user to
     their own landing (`landingFor`, lifted out of the sign-in action
     into `lib/auth/landing.ts` so guards can share it) and keeps
     `/login` for genuinely unauthenticated requests.
- Alternatives considered: a new owner bucket or a "pending assignment"
  flag — rejected, A-6's unassigned state already means exactly this and
  a second way to say it would have to be taught to every filter, badge
  and metric. Giving them `bsystems_sales` with a narrower UI — rejected
  outright: that is hidden-button security, and sales own the internal
  bucket. Letting them see the boards read-only — rejected: the founder
  said "just adding", and read access to other people's leads is the
  thing least-privilege exists to prevent. Making the correction window
  time-based (e.g. ten minutes, like undo) — rejected: a clock says
  nothing about whether a colleague has started working the lead, while
  "still in intake, still unowned" says exactly that. Auto-assigning
  entered leads round-robin — rejected: "the admin decides which owner
  is these leads" is the requirement.
- Resolves: — (founder directive; no SPEC §11 A-#)
- Consequences: the role is scoped to B-SYSTEMS only, because the
  founder named "the CRM of the partners or the CRM of the leads", both
  of which are B-Systems; whether data entry should also add ByteForce
  leads NEEDS FOUNDER CONFIRMATION (`staffRolesForBrand` deliberately
  does not include it, so today the ByteForce API refuses it). A
  data-entry user has no notifications of their own and no access to the
  notifications endpoint, so the shell's bell is not rendered for them.
  Deleting a data-entry account leaves every lead and card they entered
  intact with `createdByUserId` nulled — the record is the company's,
  the same principle ADR-049 applied to owned leads.
  brand-auditor on the diff returned FAIL and every finding was fixed
  before the commit. The sharpest one was a permission that existed on
  the server and nowhere in the UI: `assertCanCorrect` grants the
  correction right to CARDS as well as leads, and `CorrectEntryButtons`
  already had the branch, but the cards table never rendered the button
  — a live capability sitting behind dead UI. It renders now (and the
  modal drops the company field for an agent card, which has none). It
  also caught a `card card-pad` wrapper around a form that renders its
  own card (both Add actions now sit in `.page-actions`, as they do on
  every other page), three column labels re-declared byte-for-byte
  instead of reusing dict/crm's `common` — including in the modal that
  edits those very cells — an Arabic drift between the nav item and the
  page heading (`nav.dataEntry` now REFERENCES `entryPage.title`, the
  same fix ADR-050 made for Partners & Agents), an unused string, a
  one-word CTA, and the phone/email INPUTS lacking the `dir="ltr"` their
  read-only cells already had.
- Status: Accepted

## ADR-052 — 2026-08-17 — Accounting module: rebuild-on-top architecture

- Context: the founder approved docs/INTEGRATION-PLAN.md with decisions
  §7.1–§7.8 — build BOTH satellite apps natively on the CRM stack, port
  nothing; admin-only; fresh start with a one-time upload of the old
  accounting app's own JSON export (no code ever reads Cloudflare KV);
  B-Systems keeps hiding Media Buying; client linking deferred to a new
  Phase 7; the CRM's current design system is the model. The reference
  SPA (D:\CRM\Accounting\public\index.html, gitignored) is the complete
  spec: its pure functions ARE the business rules and its migrate()
  function is an executable schema.
- Decision: eleven `Acct*` Prisma models (AcctIncome, AcctExpense,
  AcctRosterMember, AcctRosterSegment, AcctPayrollPayment,
  AcctTreasuryMove, AcctLoan, AcctLoanPayment, AcctMediaEntry,
  AcctTarget, AcctSettings), every row tagged `company`
  ("byteforce" | "bsystems", the existing Brand union — company is a
  FILTER on one admin screen set, not a tenant), registered in backup
  MODELS + resetDb() in the same commit as the migration. A pure,
  framework-free engine (src/lib/accounting/engine.ts) re-implements the
  SPA's arithmetic at Int piaster scale with "now" as an explicit
  parameter; src/lib/accounting/books.ts is the single DB→engine bridge;
  src/lib/accounting/import.ts accepts the SPA's own export (single
  company or the two-company "Export ALL" wrapper) behind admin-only
  POST /api/b-systems/accounting/import. The judgement calls, each
  mirroring the SPA rather than inventing:
  1. MONTHS AND DATES ARE STRINGS ("YYYY-MM", "YYYY-MM-DD"), not
     DateTime. The whole engine is lexicographic month arithmetic over
     calendar facts; instants would re-introduce timezone day-shift for
     zero gain. The wall clock enters only via cairoMonth()/cairoToday()
     (Africa/Cairo, SPEC §2).
  2. PAYROLL IS DERIVED, NEVER MATERIALISED. Only roster segments and
     approval marks (AcctPayrollPayment = the SPA's payrollPaid map as
     rows) persist; the engine re-derives salary rows every read, so the
     importer cannot under-count (the plan's ETL trap §5.3). A manual
     payroll expense LINKED via rosterId replaces that person's derived
     row for its month; unlinked rows add on top.
  3. MONEY IS INT PIASTERS (×100 on import — lossless; ADR-018), with
     the 50-piaster loan-settlement epsilon (the SPA's 0.5 EGP).
  4. THE IMPORTER MIRRORS migrate()'s TOLERANCE in Zod: collections
     coerced to arrays, pre-approval expenses become Paid, no-`since`
     members start this month, one target per period. Old uid() ids are
     re-minted as cuids with rosterId / payrollPaid-key / mediaRef
     REMAPPED through an id table; orphan references are dropped
     (arithmetically neutral in the SPA — nothing resolves them).
     Import REPLACES one company's books in ONE transaction
     (re-import = idempotent), writes an acct_books/import ActivityLog
     row, and consumes pending undo entries (money is never undoable,
     ADR-045). It returns the engine's derived reconciliation numbers
     (treasury now, month net, A/R, A/P, committed salary) for the
     founder's side-by-side check against the old dashboard.
  5. SPA-REVEALED FIELDS KEPT: expense `deduction`/`bonus` (read by
     expenseAmount(): payroll net = amount − deduction + bonus) exist in
     legacy data though the current form never writes them — carried as
     nullable columns. income.mediaRef → AcctIncome.mediaEntryId, a real
     relation (SET NULL), per the ADR-049 lesson on bare-id columns; so
     is AcctExpense.rosterId.
  6. UNKNOWN type strings survive import unvalidated (the SPA displays
     `MAP[t] || t`); the unions in src/lib/accounting/constants.ts
     constrain NEW rows (Zod at the routes), not history.
  7. LOG VOCABULARY extended add-only: acct_* entity types plus
     delete / approve / unapprove / import actions.
  8. tsconfig.json now EXCLUDES the two gitignored reference folders
     ("Data Managment System", "Accounting") — they are archives to
     rebuild from (§7.1), and sweeping them broke `tsc --noEmit` with
     ~484 alien errors from a different stack.
- Alternatives considered: DateTime columns (rejected — day-shift risk,
  see 1); materialising payroll rows on import (rejected — the plan
  names it the canonical ETL trap); per-company schemas or a tenant
  column set (rejected — founder folded both companies into one admin
  screen with a filter); Decimal money (rejected — ADR-018 piasters);
  validating type enums strictly on import (rejected — the export is
  history, not input).
- Resolves: INTEGRATION-PLAN Phases 1–2; founder decisions §7.1, §7.3,
  §7.4, §7.5, §7.8 cited above.
- Consequences: Phase 2 builds the eleven screens over this engine;
  Phase 3 (cutover) is a founder-run import + reconciliation; Phase 7
  will link client names to CRM Client records (kept free-text now).
  B-Systems media hiding is enforced in the UI/nav and route validation;
  imported B-Systems media rows (should any exist) still compute.
- Status: Accepted

## ADR-053 — 2026-08-18 — Data Vault module: rebuild-on-top architecture

- Context: INTEGRATION-PLAN Phases 4–5 under the founder's §7 decisions —
  rebuild the Vault app natively on the CRM stack, port NOTHING (the old
  codebase at "Data Managment System/" is reference/spec only); no S3
  anywhere — files ride the CRM storage abstraction + Attachment rows;
  ADMIN-ONLY (employees are assignee cards, never logins); start fresh;
  no reminder emails; the CRM design system is the model. The reference
  app's SPEC.md, schema.prisma and server modules (forms, sheets,
  documents, tasks/complete/lateness, archive, search, files) define the
  business rules re-implemented here.
- Decision: five `Vault*` Prisma models (VaultEmployee, VaultForm,
  VaultSheet, VaultDocument, VaultTask) + three vault FK columns on the
  shared Attachment model, registered in backup MODELS and resetDb() in
  the same commit as the migration. Services in src/lib/services/vault/*
  (constants, common, lateness, row-count, archive, employees, forms,
  sheets, documents, tasks, search), every mutation writing ActivityLog
  inside its own transaction. The judgement calls, each mirroring the
  reference or an existing house ADR rather than inventing:
  1. CALENDAR FACTS ARE "YYYY-MM-DD" STRINGS (deadline, sheet
     dateCreated, count as-of) — the ADR-052 §1 precedent. The reference
     used @db.Date columns for the same reason; strings keep the
     lateness rule pure day arithmetic on Cairo calendar dates with no
     timezone day-shift class of bug. computeLateness mirrors the
     reference lateness.ts exactly (late = completed after 23:59:59
     Cairo on the deadline date; deadline-day completion is ON TIME —
     the generous reading, since this is a performance record).
  2. EMPLOYEES ARE CARDS: name/title/company/active only. The reference
     Employee's email was its login + invitation identity — auth-adjacent
     — so it is DELETED with the rest of the auth layer, not carried.
     Cards deactivate (reference BR-13), never delete; deactivated cards
     take no new tasks but keep their history and frozen lateness.
  3. FILES: REPLACE = APPEND. The reference kept a StoredFile version
     chain (version int + replacesId). Here the vault FKs on Attachment
     are deliberately NON-unique: replacing a sheet/document file
     appends a new Attachment row, newest = current, predecessors stay
     servable through /api/files (which already refuses non-admins for
     unknown kinds by its default branch). Version history for free,
     and never-delete now covers the files themselves.
  4. TASK RESULT LINKS are a JSON-array column (resultLinks, house
     precedent: nonAnsweringNumbers/mentions) instead of a second
     attachment table; result FILES are Attachment rows (vault_attachment).
     The RESULT GATE re-checks inside the completion transaction: text
     OR ≥1 file OR ≥1 link, else 422 and nothing commits. completeVaultTask
     is the only path that sets status "completed"; lateness is computed
     there once and FROZEN (no recompute call exists anywhere — deadline
     edits never touch it). Reopen clears the trio, keeps the result, and
     logs the erased values in the trigger (provenance).
  5. SNIFFING UPGRADE, PLATFORM-WIDE: the reference's stronger content
     inspection is ported into storage sniffOk — OOXML ZIP discrimination
     ([Content_Types].xml + word//xl//ppt/ prefix, read uncompressed —
     no bomb surface), full 8-byte CFB signature for xls/doc, and a
     CSV/TXT text sniff (no NUL, no control soup, consistent delimiter).
     This CLOSED the pre-existing hole where any ZIP renamed .docx
     passed the cv rule on a bare "PK" check; the existing fixture test
     was updated to prove both directions.
  6. ROW COUNTING: CSV is auto-counted (the reference's RFC-4180 parse +
     header heuristic A-1 ported verbatim, pure code); XLSX/XLS are
     stored but NOT auto-counted — the reference used exceljs, and a new
     spreadsheet dependency is not worth an ADR-gated stack deviation
     for a nice-to-have. Those sheets keep the manual count with a
     REQUIRED as-of date (reference BR-03) — the exact path the
     reference itself used for legacy .xls (its DV-05). Revisit if the
     founder wants auto-counted XLSX.
  7. UNDO: one new kind, vault_archive — archive/restore of the four
     entity kinds are the vault's SAFE mutations and are undoable
     (snapshot-inverse {archived, archivedAt}; UndoEntry.entityType
     widened to the vault types; performUndo grew a generic vault
     branch with the same fingerprint discipline). Every OTHER vault
     mutation invalidates pending undo entries; task COMPLETION is
     explicitly NOT undoable — it freezes a lateness record, and reopen
     is the audited way back.
  8. LOG VOCABULARY extended add-only: vault_* entity types + archive /
     restore / complete / reopen / replace_file actions (archive verbs
     become first-class; leads keep their historical update+trigger
     encoding untouched).
  9. DUPLICATE-URL HANDSHAKE (reference FR-F08 "warn, never block") is
     an HTTP 409 naming the clashing form; the client re-submits with
     acknowledgeDuplicate=true to file it anyway. Archived forms do not
     clash.
  10. XOR (reference BR-02): sheet link-vs-file is a Zod discriminated
     union at the boundary AND a service assertion against the FINAL row
     state (422). Uploading a file to a linked sheet flips it to file
     mode and clears the url, keeping the invariant.
  11. NO PAGINATION on the vault lists this phase (fresh start, founder
     re-enters data; the reference paginated at 50/page for its 2,000-row
     NFR) — filters + DB-side search only. Flagged for revisit when
     tables grow.
  12. BACKUP: the five models joined MODELS (before attachment, FK-safe)
     and resetDb(); the pre-existing undoEntry OMISSION from MODELS —
     the exact silent-failure INTEGRATION-PLAN §5.5 warns about — was
     fixed in the same commit.
- Alternatives considered: porting the reference services (rejected —
  founder §7.1 binds to rebuild); a StoredFile-style version table
  (rejected — append-only Attachment rows give the same history with no
  new model); exceljs for XLSX counts (rejected this phase, see 6);
  DateTime deadline (rejected — day-shift, see 1); making completion
  undoable (rejected — it would silently erase a frozen performance
  record; reopen exists and is logged); per-entity createdBy columns
  (rejected — admin-only module, ActivityLog already carries the actor
  on every mutation).
- Resolves: INTEGRATION-PLAN Phases 4–5 (Phase 4 this commit; Phase 5
  the next); founder decisions §7.1–§7.4, §7.7, §7.8.
- Consequences: Phase 5 builds the vault screens over these services;
  employee self-service (if ever wanted) is a new role touching
  proxy.ts/landing/NAV per the plan's §6.1 warning; Phase 6 decommission
  of the port-3001 app happens founder-side (fresh start = no data
  migration).
- Status: Accepted

## ADR-054 — 2026-08-18 — Accounting & Vault as switcher modules, per-company brand, module import/export

- Context: four founder directives amending the ADR-052/053 integration:
  (A) "The data vault or the accounting are not pages — they should be
  treated as MODULES: like when we switch from B-Systems CRM to
  ByteForce's CRM, we can switch to Accounting (which includes both
  companies' accounting) and we can switch to Data Vault." (B) each
  module gets its own IMPORT and EXPORT button; (C) exports must match
  the ORIGINAL apps' behaviour — accounting emits the reference SPA's
  exact JSON shapes so files round-trip between old and new systems in
  both directions; (D) "ByteForce accounting with ByteForce branding,
  and B-Systems accounting with its branding as well." Plus one design
  amendment (founder, with a screenshot of the SPA's dashboard): "I
  like this dashboard design, so keep it from the original" — the
  accounting DASHBOARD keeps the original app's design language; the
  rest of the module stays on the CRM design system (§7.8 amended for
  that one screen). Delivered as three local commits.
- Decision:
  1. MODULES AT THE SWITCHER (commit 1). Two new top-level route groups
     — src/app/(accounting)/accounting/** and src/app/(vault)/vault/**
     — each with its own <html> root layout (both brands' font stacks;
     vault also loads the neutral scope) and its own app shell built
     from the SAME chrome components (app-header, ShellNav via the new
     AcctModuleNav / VaultModuleNav client wrappers, LanguageToggle,
     user cluster, logout, UndoControl; deliberately no notifications
     bell — the bell belongs to the CRM pipelines). EntitySwitch is now
     the four-segment MODULE switcher — BYTEFORCE | B-SYSTEMS |
     ACCOUNTING | VAULT — with the module segments rendered ONLY for
     bsystems_admin; every non-admin sees exactly what it saw before
     (a lone segment still renders nothing). proxy.ts gates /accounting
     and /vault to bsystems_admin (matcher extended); requireBsAdminPage
     in each shell + every page stays the real wall. APIs moved to
     /api/accounting/** and /api/vault/** (requireBsAdmin unchanged).
     The two items left the bsystems_admin NAV. The in-page tab strips
     (AcctNav/VaultNav) were RETIRED — the module's sections live in
     its shell header like every other app's; AcctModuleNav carries the
     ?company=&month= view on every link (client component — layouts
     cannot read searchParams) and still hides Media Buying under
     company=bsystems (founder decision §7.5). ShellNav learned to
     match active state on the PATH of a query-carrying href (not a
     fork — five lines in place).
  2. PER-COMPANY BRAND INSIDE THE MODULES (commit 2, directive D). The
     token scopes changed from `:root[data-brand=…]` to `[data-brand=…]`
     (branding/*/tokens.css, src/themes/neutral.css): custom properties
     re-resolve per element, so the NEAREST [data-brand] ancestor wins
     and a nested div can re-brand a subtree. The new ModuleBrandScope
     client component reads ?company= and stamps the brand on a div
     wrapping the ENTIRE shell (header + main + undo), re-applying the
     surface/ink/body-font utilities body normally carries. Accounting:
     byteforce (default — the SPA's default tenant) | bsystems. Vault:
     the company FILTER byteforce | bsystems dresses the module in that
     company's full brand; no filter ("all") wears the NEUTRAL scope —
     no single company may claim the all-companies view. ModuleLogo
     renders the active company's REAL mark (neutral: the platform's
     two-mark home lockup) beside the module wordmark. VaultModuleNav
     preserves ?company= across sections so the brand survives
     navigation.
  3. THE DASHBOARD DESIGN EXCEPTION (commit 2). One screen — the
     accounting dashboard — keeps the reference SPA's design: the
     full-width gradient hero (treasury balance · now, the corner
     geometry as an inline currentColor SVG) and the KPI cards with a
     3px inline-start accent edge, uppercase labels and COLORED figures
     (.acct-hero / .acct-kpi* in design-system.css, token-driven, so
     the company switch restyles it; logical properties — the accent
     edge flips under RTL). Token consequences, in-palette and minimal:
     · ByteForce --gradient-hero is no longer `none` — the founder's
       screenshot sanctions the SPA's orange→violet banner
       (100deg, --bf-orange → --bf-grad-mid #A24966 → --bf-violet) as
       ByteForce's hero-moments gradient. Its only consumers under the
       byteforce scope today are the accounting hero and the target
       meter's under-goal fill (the SPA's own progressfill behaviour).
     · --color-warning #B8860B joined BOTH brand files + neutral — a
       FUNCTIONAL amber, uniform across brands exactly like the
       ADR-014 danger red (the SPA used this same amber in both
       tenants). ADR-019 token parity holds (test green).
     · The KPI label keeps the SPA's sans (700 uppercase --font-body), a
       documented deviation from the mono .tile-label precedent — it is part
       of the kept design. The brand-colored page eyebrow (SPA style) renders
       Signal Pink under the B-Systems company — a multi-word pink run the
       B-Systems rules normally forbid; kept because the SPA's own bsystems
       tenant did exactly this, FLAGGED for founder confirmation in PROGRESS.
     · Figure tones map the SPA's semantics onto tokens, not hexes:
       income/owed-to-us → success (violet/indigo — the no-green
       rulings stand), expenses/A-P/negative-net → danger, on-hold/
       A-R/salary/clients-owe → warning, positive net → --color-link
       (which IS the brands' violet #53449B / indigo #1D267D pair, the
       SPA's C.violet per tenant), zero balances → muted.
  4. MODULE IMPORT/EXPORT (commit 3, directives B + C).
     · ACCOUNTING EXPORT (src/lib/accounting/export.ts + GET
       /api/accounting/export): emits the SPA's EXACT shapes — the
       single-company migrate() state document and the two-company
       "Export ALL" wrapper — with money as EGP numbers (piasters ÷100,
       lossless), optional fields omitted-when-null exactly as the
       SPA's own rows carry them, explicit nulls kept on collectedDate/
       paidMonth/paidDate, roster members carrying the legacy top-level
       salary/active pair (earliest segment — creation-time semantics),
       payrollPaid keyed "YYYY-MM:memberId" against ids in the same
       file, and the SPA's own filenames ({company}-accounting-
       {YYYY-MM-DD}.json / all-companies-{YYYY-MM-DD}.json, Cairo
       today). Ids are our cuids — the SPA treats ids as opaque
       strings, and every in-file reference resolves. Round-trip proof
       in vitest (export.integration.test.ts): old-file → import →
       export gives IDENTICAL engine dashboards for every month in
       scope (the parser mirroring migrate() is the referee), the
       orphan payrollPaid key being the one legitimate count delta;
       export → import → export is a fixpoint; and the founder's real
       all-companies file (backups/, gitignored) runs the same proof
       when present. The Export controls sit beside Import on the
       import screen (tab now "Import / Export").
     · VAULT EXPORT/IMPORT (src/lib/services/vault/backup.ts + GET
       /api/vault/export + POST /api/vault/import): the global backup
       pattern, module-scoped — the five Vault* tables, the Attachment
       rows whose vault FKs are set, and those files as base64; its own
       app marker ("…-vault") so global and vault files refuse each
       other. Import REPLACES the vault (rows in one transaction, ids
       preserved so relations and frozen lateness survive; blobs after
       commit), and the UI (a Data section on the overview) requires a
       ticked confirm box before the destructive import. Round-trip
       integration test included.
     · Both modules' import/export are admin-only, logged to
       ActivityLog (LOG_ACTIONS grew "export"; LOG_ENTITY_TYPES grew
       "vault_backup"; acct export logs on acct_books), and the
       destructive imports invalidate pending undo entries (ADR-045).
- Alternatives considered: keeping the modules under /b-systems with nav
  items (rejected — directive A names them switcher peers); stamping the
  brand via <html> mutation from a client effect (rejected — flash of
  wrong brand and fights the server render; the div scope is pure CSS);
  a new module-specific gradient token for ByteForce (rejected — the
  founder's screenshot IS a sanctioning of the brand's hero gradient;
  one token, hero moments only); per-brand distinct warning hues
  (rejected — warning is FUNCTIONAL like the danger red, and the SPA
  itself used one amber in both tenants); exporting piasters or new
  field names (rejected — directive C binds to the SPA's shape);
  comparing round-trip documents byte-for-byte (rejected — ids are
  re-minted by design; engine-derived equality is the meaningful
  contract); making the vault export SPA-shaped (not applicable — the
  vault's reference app had no export; the global backup pattern is the
  house precedent).
- Resolves: founder directives A–D (2026-08-18) and the dashboard design
  amendment; amends ADR-052 §Phase-2 placement, ADR-053 Phase 5
  placement, and §7.8 for the one dashboard screen.
- Status: Accepted

### ADR-054 — Addendum (2026-08-21, founder) — the accounting green, written down, and extended to the row ✓
Amends ADR-054's brand section; it stays Accepted. No new ADR: see "Why no new
ADR" below.
- The exception itself, recorded late. Commit 8fe9e05 ("accounting status chips
  wear the original app's colors", founder by screenshot) introduced
  `--color-acct-positive` #1B7A44 / `--color-acct-positive-tint` #E6F4EC across
  the three brand files (byteforce, b-systems, neutral) and spent them on ONE
  consumer, `.acct-chip--good` (Collected / Paid / Settled / Active / Deposit).
  **Correction (2026-08-21, reviewer finding).** In `branding/b-systems/tokens.css`
  that pair did not land in the `[data-brand="bsystems"]` block at all — it sat
  in the `.bs-mesh` rule further down the file. So the B-Systems SCOPE never
  declared it, and both consumers spend it through a bare `var()` with no
  fallback: under a genuine B-Systems root the background, border and ink are
  invalid-at-computed-value-time and NO green paints. It looked right only by
  inheritance — the accounting root layout stamps `data-brand="byteforce"` on
  `<html>` and `ModuleBrandScope` re-stamps only an inner `<div>`, so the
  byteforce value flowed through the B-Systems subtree. Moved into the brand
  scope here. Every guard was blind to it because every guard scanned the FILE:
  `brand-tokens.test.ts` now reads tokens out of the SCOPE (a brace-matching
  `scopeBody()`), for both the ADR-019 two-brand parity check and a new
  ADR-057-style three-scope check over `--color-acct-*`. That is a
  deliberate, accounting-only exception to the ADR-031-Resolution R4 ruling
  ("no green anywhere" in the B-brand, `--color-success` is in-palette) — the
  founder's own reference SPA coloured these pills green in BOTH tenants and he
  asked for that coloring back by screenshot. It shipped with a code comment
  (AcctHead.tsx) and a CHANGELOG line but no ADR; this addendum is its home.
  The fence has always been: the accounting module only, status-of-a-money-row
  only, those two tokens only, identical in both brands.
- The extension (this session). Founder, screenshotting the row action buttons:
  *"when I click on the right sign it becomes green"* — chosen behaviour: the
  ✓ BUTTON itself turns green while the row is settled, and clicking a green ✓
  returns it to the normal colour and puts the row back On hold. Decision: one
  new class `.row-toggle--acct-settled` in the accounting section of
  design-system.css, consuming the SAME two tokens (tint background, positive
  ink, border a color-mix of the positive ink like `.acct-chip--off` already
  does with warning). It replaces `.row-toggle--restore` on the settled state
  only, changes nothing but colour — so the button keeps its size, shape and
  place and the action column never reflows on a flip.
  · One shared `SettleToggle` (accounting/forms.tsx) now renders BOTH check
    toggles — income (`row.collected`) and expenses (`row.paid`, manual AND the
    derived AUTO payroll row, which is the row kind in the screenshot). State
    comes from the row truth the chip already reads, so button and chip can
    never disagree.
  · NOT BY COLOUR ALONE (this is the condition the exception is granted under):
    the toggle carries `aria-pressed`, and the two channels are split so they
    cannot contradict each other. The accessible NAME is the state the button
    represents and never moves — `Collected` on income, `Paid` on expenses — so
    `aria-pressed` is what says on/off; the flipping ACTION wording lives in
    `title` only, a hint for the sighted mouse user (and the accessible
    description, announced after the name). This is the WAI-ARIA APG rule for
    toggle buttons: a name that flips with the state announces "Mark pending,
    pressed" on a COLLECTED row, which reads as though pending is what is on.
    (First cut of this change did exactly that; reviewer finding, corrected
    before push.) The `markCollected` / `markPending` pair (EN + AR) still ships
    and is still exercised — it is the income title now, matching the
    `approveMarkPaid` ⇄ `markOnHold` pair expenses already had.
    `toggleCollected` is retired from use but KEPT in the dictionary — shipped
    English strings are never edited or removed (ADR-037).
  · The ✓ is `disabled` while its own request is in flight (a double click used
    to fire the reverse toggle behind the first one and land back where it
    started), and a failed toggle now says so: a `.row-error` beside the row's
    buttons, where before the failure was silent and the un-moved colour was the
    only — and misleading — feedback.
- Why no new ADR: the exception does not widen. Same two tokens, no new hue, no
  new token, no new scope, no new brand surface — one more consumer inside the
  same accounting fence, on the same money-row-status semantics the chip
  already carries. A new ADR would imply a new rule; there isn't one. What WAS
  missing is the written record of the original exception, which is why this
  addendum states it in full rather than only the delta. If a future request
  wants this green OUTSIDE accounting, that is the widening — and that needs its
  own ADR against R4.
- Contrast: #1B7A44 on #E6F4EC = 4.73:1, AA for normal text, and the pair is
  byte-identical in both brand files, so ByteForce and B-Systems accounting read
  the same (the module stamps `data-brand` per company, ADR-054 directive D).
- Two boundaries recorded on purpose, both raised in review:
  · **Un-settling an income row can move it out of the month you are looking
    at, and that is correct.** Income is cash-basis: a collected row lists under
    its issue month AND under the month its cash landed in. Clearing the
    collection clears `collectedDate` / `paidMonth`, so a row that was in the
    view ONLY on the cash basis leaves it and is pending again under its own
    month. Rejected the alternative (hold the row in the view): it would park an
    uncollected amount — and its Pending receivable — in a month it does not
    belong to, which is the one thing the cash basis exists to prevent. Covered
    now by an e2e leg that does the round trip from the cash month, not just
    from the issue month.
  · **The roster's ⇄ "Active from this month" is deliberately NOT a
    `SettleToggle`.** It flips the green `Active` chip, so it is inside the same
    green fence, but it is not a money-row settlement: it moves an effective-dated
    segment rather than approving a payment, its glyph is different, and it is
    the one accounting row action whose meaning is a date, not a state. It keeps
    its static title and no `aria-pressed`. If the founder asks for the buttons
    column to carry state everywhere, that is the row to revisit first.
- Alternatives considered: a green ring/dot beside an unchanged button (rejected
  — the founder was shown the choices and picked the button itself); tinting the
  whole table row (rejected — it fights the status chip and the row-hover); a
  new `--color-acct-settled` token pair (rejected — it would be the same two
  values under a second name, and every token must be maintained in three files);
  leaving the tooltip static (rejected — colour-only state); keeping the
  action-phrased accessible name and dropping `aria-pressed` (rejected — the
  pressed state is the non-colour cue the exception is granted under, so it is
  the half that must stay).
- Resolves: founder request 2026-08-21. Status: Accepted

## ADR-055 — 2026-08-19 — Assigning a To-Do = reassigning its LEAD; "take it myself" = the admin bucket
- Context: founder, looking at /b-systems/todo — "I can assign these to do
  as an admin or just take it myself." The To-Do page (ADR-041) is a
  read-only projection over records that already carry dates: lead
  follow-ups and meetings, partner/agent follow-ups and meetings, expected
  statements, due milestones.
- Decision: a to-do row is not a thing that can be owned — it is a VIEW of
  a lead's latest dated record. So "assigning the to-do" is defined as
  reassigning THAT LEAD's ownership, through the machinery ADR-047 already
  built. No task entity, no assignee column, no new endpoint.
  · todoFor() now carries leadId / ownerUserId / ownerName / ownerType on
    the two LEAD-backed kinds (follow_up, meeting) only. Partner-prospect,
    statement and milestone rows are admin-owned subsystems — there is
    nobody to hand them to — so their fields stay unset, and that absence
    is exactly what hides the controls on those rows.
  · TodoBody grows ONE optional prop (`assign`). It is passed only by the
    B-Systems page and only for role bsystems_admin; every other role and
    the ByteForce page render byte-identically to before. The wall is the
    server (the page decides) plus requireBsAdmin on the endpoint — the
    hidden button is cosmetics, not security.
  · The row reuses the lead detail's AssignLeadButton (same modal, same
    assignLead.* strings, same POST /api/b-systems/leads/{id}/assign) and
    adds one small ghost button, "Take it".
  · "TAKE IT MYSELF" = assignLeadOwner with the admin as target, which now
    resolves ownerType "admin". That is not a new state: bucketFor() gives
    an admin-CREATED lead exactly ownerType "admin" + ownerUserId = the
    admin, and OWNER_TYPES has carried "admin" since V2 §1. The fallback
    lives INSIDE assignLeadOwner, not in ownerTypeForRole(), so the
    derivation used elsewhere is untouched.
  · The assignable ROSTER still excludes admins (ADR-047: the admin bucket
    is where an unassigned lead sits, not a person's workload).
    Consequence: "Take it" is the only path into an admin's hands, which
    is precisely the founder's two options — hand it to someone, or take
    it yourself.
  · SELF-ASSIGN SENDS NO NOTIFICATION. Notification is "visible in his
    system" for someone ELSE; pinging your own bell about your own click
    is noise. The ActivityLog row ("assigned") and the ADR-045 undo entry
    ("lead_assign") are still written — history and reversal must not
    depend on who the target was.
  · B-SYSTEMS ONLY. The ByteForce To-Do gets no controls: ByteForce leads
    have no account ownership at all (salesRepId points at a SalesRep
    nameplate, not a login), so there is no "his system" to move work to.
    Flagged for founder confirmation in PROGRESS.
- Alternatives considered: a Task/Assignment table with its own assignee —
  rejected, it would invent a second, divergent answer to "whose work is
  this" beside Lead.ownerUserId, and the founder's sentence is about the
  lead's work, not about a note. Adding "admin" to ownerTypeForRole()
  itself — rejected: that function also expresses "who may be OFFERED a
  lead", and widening it would quietly put admins in the roster. Letting
  the roster include admins instead of a Take-it button — rejected: it
  reads as workload distribution and buries the founder's one-click
  intent. Notifying on self-assign for a uniform code path — rejected as
  self-noise. Assign controls on prospect/statement/milestone rows —
  rejected: those subsystems are admin-only by ADR-050/§4, so there is no
  one to assign them to.
- Resolves: — (founder directive, 2026-08-19; no SPEC §11 A-#)
- Consequences: assignLeadOwner accepts a bsystems_admin target, so the
  guard test that used to prove "admins are refused" now proves
  "data-entry and ByteForce logins are refused" — the roster test remains
  the proof that admins are never OFFERED. A lead taken by an admin leaves
  its previous owner's board and lists immediately (ownerUserId moves),
  and one undo puts it straight back.
- Review round (2026-08-19, same commit — three corrections to the above):
  · THE ROW WEARS THE APP'S OWNER CHIP, not a bare account name. The first
    cut rendered `ownerName ?? "Unassigned"` off Lead.owner alone, so a
    lead that IS assigned read as unassigned on the one screen whose job
    is deciding whom to hand work to: an internal lead with a salesRep
    (a card, not a login), a partner-sourced lead whose partner company
    converted without an email (Partner.userId null), or a lead whose
    owner account was deleted (user-delete parks it as ownerType "admin",
    ownerUserId null). todoFor now selects salesRep.name and
    partner.companyName and resolves ownerName in the app's established
    order (owner ?? salesRep ?? partner company); the label is
    `ownerTypeLabel(ownerType) · name`, exactly like the board, the Leads
    table and the lead detail. ADR-051's "Unassigned" wording is reserved
    for the state ADR-051 defines — internal bucket, no rep, no account.
  · TODOBODY STAYS BRAND-NEUTRAL. The `assign` prop made components/shared
    import the B-Systems `"use client"` lead-actions module, pulling that
    chunk (and the CRM dictionary) into the ByteForce To-Do route's client
    graph for a branch that can never render there. The controls moved to
    components/bsystems/TodoRowActions.tsx and TodoBody now takes a
    `rowActions?: (item) => ReactNode` render prop, supplied only by the
    B-Systems page. Same server-side wall, same rendering; the shared list
    no longer depends on a brand. The dead `selfName` field went with it.
  · "TAKE IT" RESOLVES THE ADMIN BUCKET FIRST. ownerTypeForRole() answers
    agent/partner/internal before it ever returns null, so an account
    holding bsystems_admin AND a second B-Systems role (the Users editor
    is a checkbox per role) was landing in the INTERNAL bucket — pushing
    the admin's own task onto every internal-sales board and To-Do.
    assignLeadOwner now checks bsystems_admin first, mirroring the
    precedence bsRoleOf/bucketFor already use everywhere else.
    ownerTypeForRole itself is still untouched, so the roster still
    excludes admins.
- Status: Accepted

## ADR-056 — 2026-08-19 — Drag by a handle on touch; layout arithmetic leaves viewport units behind
- Context: two founder reports on the same day, both about the SAME class of
  mistake — a layout rule written against a quantity that is not the one the
  browser actually uses.
  (A) On his phone: "the scroller of the columns and the CRM is not working —
  when I try to scroll using the cards it drags the card. I should have a
  button to drag the card, otherwise I'm just scrolling even if I'm touching
  the card... I cannot reach the leads under the column because I cannot
  scroll."
  (B) On his desktop: "when I zoom in and out the UI gets so scattered."
  (A) traced to `touch-action: none`, which dnd-kit requires on a drag
  activator, sitting on the CARD — and cards cover the whole board, so the
  column's inner scroll, the board's horizontal scroll and page-scroll chaining
  all died on the same rule. (B) traced to `.board`'s full-bleed breakout being
  written in `vw`: `100vw` INCLUDES the classic scrollbar, the space the page
  can actually use does not, and Chromium keeps that scrollbar at a fixed
  PHYSICAL thickness — 15/zoom CSS px. The `+8px` fudge cancelled it at exactly
  100% zoom and nowhere else.
- Decision, part A — DRAG BY A HANDLE ON TOUCH; A MOUSE STILL DRAGS THE CARD.
  · Every board card gains `<CardGrip>` (src/components/shared/CardGrip.tsx):
    a real `<button type="button">`, **26 x 44px centred on the card's inline
    end**, labelled by a NEW i18n key `common.dragHandle` ("Drag to move this
    card" / Arabic). It is the ONLY element in the app's own CSS allowed
    `touch-action: none`, and it is therefore BOUNDED IN BOTH AXES. It first
    shipped as a full-card-height rail; review round (below) showed that
    stacked cards turn a full-height rail into one unbroken 26px-wide
    no-scroll strip running the entire length of the column — on a 390px phone
    it begins at the horizontal centre of the screen and runs down the
    right-thumb zone, so a thumb landing in it still cannot scroll (the
    founder's own bug, at 12% of the width) and past the sensor's 6px it
    becomes an unasked-for stage move. 26 x 44 clears WCAG 2.5.8's 24px
    minimum on both axes, hits the 44px thumb target, and cuts the dead area
    by about three quarters.
  · The card is an ordinary surface again: `touch-action: manipulation`, which
    permits BOTH pans and pinch-zoom and only drops the double-tap-zoom delay
    on the card's tap-to-open. NOT `pan-y` — measured to kill the board's
    horizontal pan — and NOT `pan-x pan-y`, which would forbid the pinch-zoom
    the app's default viewport otherwise allows.
  · The card shell keeps dnd-kit's listeners but GATED TO A MOUSE
    (`useMouseOnlyListeners`): `pointerType !== "mouse"` returns before the
    sensor ever sees the event. Desktop behaviour is unchanged — whole-card
    drag, whole-card click-to-open, and the post-drop click suppression.
    PEN falls on the touch side of that gate deliberately: a pen obeys
    `touch-action` exactly like a finger, so letting it drag the whole card
    would re-create the founder's bug on a stylus tablet.
  · The grip lives inside each board's CardBody, not in the draggable shell, so
    the DragOverlay clone is pixel-identical to the card it replaces and nothing
    reflows under the finger at pick-up. The clone passes no `drag` prop: its
    grip is inert and `tabIndex={-1}`, so the `aria-hidden` clone adds no second
    button to the accessibility tree.
  · The card div no longer spreads dnd-kit's `attributes`, so it loses
    `role="button"` / `tabIndex=0`. That is a net a11y gain — a role=button div
    full of links and buttons was invalid, and the card had no key handler
    anyway; the `.bcard-name` link remains the keyboard path.
- Decision, part B — NO VIEWPORT UNITS IN LAYOUT ARITHMETIC THAT MUST AGREE
  WITH THE SCROLLABLE CONTENT AREA. Use container query units.
  · The four app shells wrap `<main class="page">` in `<div class="shell-body">`,
    which is `container-type: inline-size`. `.board`'s breakout becomes
    `margin-inline: calc(50% - 50cqw)` and
    `padding-inline: max(var(--page-pad), calc(50cqw - 640px + var(--page-pad)))`.
    `cqw` resolves against the container's CONTENT box, which EXCLUDES the
    scrollbar — the quantity `vw` cannot express. The ±8px fudge is deleted. The
    old vw pair stays ABOVE the cqw pair as a legacy fallback: an engine without
    container query units keeps today's behaviour instead of breaking.
  · MEASURED in real Chromium with real scrollbars (Playwright launched with
    `ignoreDefaultArgs: ['--hide-scrollbars']`), 1440 device px, before and
    after, at zoom 25/50/67/80/90/100/125/150/200/300%:
      page overflow  BEFORE +22 / +7 / +3 / +2 / +1 / 0 / 0 / 0 / 0 / +48
                     AFTER    0 at every step
      board.left     BEFORE −22 / −7 / −3 / −1.5 / −0.5 / +0.5 / +2 / +3 / +4 / +5.5
                     AFTER    0.00 at every step
      first column − page title
                     BEFORE 0 on the wide branch, −6 / −5 / −4 / −2.5 at 125-300%
                     AFTER    0.00 at every step
      and the board slid 15.0px sideways at 50% zoom (7.5 at 100%, 5.0 at 150%)
      purely because the page grew long enough to scroll. AFTER: 0.
  · Both visual intents survive: the board still fills the viewport, and its
    columns still start at the centered content edge.
- Decision, part C — THE COLUMN CAP IS DERIVED FROM THE CARD, NOT FROM vh
  ALONE. `.col-cards` was `max-height: min(62vh, 510px)` — the founder's "about
  five cards" written in viewport units against a fixed-px card. MEASURED, it
  showed 2.54 cards at 100% zoom, 1.26 at 200% and 0.83 at 300%: at high zoom a
  column could not display ONE whole card. It is now
  `clamp(2 tall cards + gap + padding, 62vh, 5 reference cards + 4 gaps +
  padding)` — a **429px floor and a 928px ceiling** with today's values. It is
  still a hard cap, so the endless column he asked us to kill cannot return.
  · THE TWO ENDS ARE SIZED FROM DIFFERENT CARDS, on purpose, because their
    directions of safety are opposite. Measured in Chromium on the shipped CSS
    at a 218px column, on the richest card in the app (B-Systems: name +
    company + owner chip + Call + WhatsApp + the meta row's two buttons):
    **186.3px** as it renders with a one-line name, **190.4px** with the name
    at its 2-line clamp, **202.4px** with a long key datum on top.
    `--bcard-h: 176px` sizes the CEILING and is deliberately SHORTER than any
    of those: a ceiling written against the tallest card would let the box
    grow to nearly six ordinary cards, i.e. weaker capping. `--bcard-h-max:
    204px` sizes the FLOOR, for the mirror reason — a floor written against a
    short card shows a sliver LESS than two whole cards the moment a name
    wraps, which is the common case. The first cut used one constant (176px)
    for both and called it "the richest card"; it was not — the seeded
    B-Systems card already measured 186.3px, so the floor delivered 1.94 cards,
    not two. Caught in review, measured, split.
    NOT a mathematical guarantee: `.bcard-meta` carries no line clamp, so a
    freakishly long key datum can still beat 204px.
  · THE MIDDLE IS "UNCHANGED" ONLY INSIDE A BAND — 62vh rules while the
    viewport is 692px to 1497px tall. The founder's 1440x760 monitor at 100%
    is inside it (62vh = 471px), which is the whole of the "nothing moves at
    your usual zoom" claim: it is about HIS zoom, not every screen. Outside the
    band an end takes over — the floor from roughly 1.1x zoom in, the ceiling
    only above ~1500 CSS px of viewport height, where the column IS taller than
    the old flat 510px ceiling (558px at 1440x900, 893px at 2560x1440). That is
    the fix and not a regression: 510px was 2.9 cards and he asked for five.
  · THE FLOOR IS A FLOOR ON THE COLUMN BOX, NOT ON WHAT FITS THE SCREEN. Past
    about 2x zoom the viewport is itself shorter than two cards (380px at 200%,
    253px at 300% on his monitor), so the second card is reached by scrolling
    the PAGE. Rejected in review: capping the floor to the viewport
    (`min(429px, 100vh − chrome)`). At 300% that resolves to well under one
    card and hands straight back the 0.83-of-a-card column this rule exists to
    delete — a strictly worse answer than the one it "fixes".
- Alternatives considered:
  · A LONG-PRESS to start a touch drag (dnd-kit TouchSensor + delay) instead of
    a handle — rejected: the founder asked for a button in words, a hidden
    250ms gesture is undiscoverable, and it still needs `touch-action: none` on
    the card, which is the actual bug.
  · Padding-relative bleed (`margin-inline: calc(-1 * var(--page-pad))`) —
    measured exact at every zoom and needs no wrapper div, but it caps the board
    at the 1280px content column: board.left 0.5 → 80 and width 1424 → 1280 on a
    1440 monitor, roughly 1280px of scroll rail lost on a 2560 monitor. Rejected
    — the founder explicitly asked for the opposite ("the board fills the whole
    page, not the centered column").
  · `container-type` on `body` in globals.css (zero layout edits, also measured
    correct) — rejected in favour of an explicit wrapper: an implicit
    whole-document query container is invisible to the next engineer.
  · `scrollbar-gutter: stable both-edges` on `html`, which would also remove the
    residual sideways shift of the CENTERED column (not just the board) when a
    page starts or stops scrolling — NOT SHIPPED. It permanently reserves
    15/zoom px on BOTH sides of every page at every width (a 30px dead strip at
    100% on a 1440 monitor) and is far too founder-visible to adopt unasked.
    Flagged for confirmation in PROGRESS.
  · DELIBERATELY LEFT, from the ranked zoom-fragility list, with reasons:
    (1) `.login-pane { padding: 56px clamp(32px, 6vw, 84px) }` in neutral.css —
    the sign-in gutter widens as the CSS viewport widens, which is the same
    responsive behaviour as the breakpoint ladder, on one screen, with no
    overflow and nothing to line up against. (2) `.nav-sheet` / its backdrop
    pinned at `top: 54px` with `max-height: calc(100vh - 54px)` — correct
    against the <=820px header height, but the ImpersonationBar sits ABOVE the
    header, so while impersonating the sheet covers the header instead of
    hanging off it. Real, not zoom-related, and unpicking the constant means
    threading a header-height custom property through all four shells; it would
    have put the burger sheet and the mobile-menu tests at risk inside a commit
    about zoom. (3) `.modal { max-height: 90vh }` — expected to clip its head or
    foot at high zoom, MEASURED at 100/150/200/250/300%: clippedTop 0 and
    clippedBottom 0 every time. Not a bug; do not "fix" it.
  · "Fixing" the responsive breakpoint ladder so zooming to 176% does not turn
    the desktop nav into a burger — DELIBERATELY NOT DONE. Browser zoom shrinks
    the CSS viewport, so crossing a breakpoint is the responsive system working
    exactly as designed, and suppressing it would break the founder's own rule
    that every feature stays reachable at any width.
- Resolves: — (two founder directives, 2026-08-19; no SPEC §11 A-#)
- Consequences:
  · A card is 22px narrower inside (a 34px inline-end gutter for the rail, and
    only on cards that HAVE a rail — `.bcard:has(> .bcard-grip)`, so the
    read-only mini board on the Agents page keeps its full width). Names and
    subtitles are already 2-line clamped and the chips row already wraps, so
    nothing overflows, but rich cards run one line taller.
  · The three existing mouse drag helpers that grab `card.width - 10` now land
    INSIDE the 26px rail, so they exercise the handle path; journey3 and the
    whole-card open tests grab `.bcard-rep` and exercise the mouse path. The new
    spec pins the rail's width so shrinking it cannot silently drop that
    coverage.
  · A missing `.shell-body` wrapper does not error — `50cqw` falls back to the
    viewport size, i.e. straight back to the old bug. e2e/zoom.spec.ts asserts
    the container per route (A10) precisely because that failure is silent.
  · Columns are TALLER than before at ≥110% zoom (a 429px floor against 236px at
    200%), so board pages that used to fit the window at high zoom now scroll
    vertically. That is the right trade: two readable cards beat one clipped one.
    They are also taller on a screen over ~1500 CSS px tall, where the ceiling
    (928px) sits above the old flat 510px one — see part C.
  · TESTS MAY NOT PIN THE CAP TO A LITERAL. `min(62vh, 510px)` made
    `clientHeight <= 520` true at every viewport height; `clamp(429px, 62vh,
    928px)` does not (62vh alone passes 520 above an 839px-tall viewport, and
    the suite already runs specs at 900px). e2e/byteforce-board.spec.ts derives
    the clamp from the `--bcard-h` / `--bcard-h-max` / `--bcard-gap` /
    `--col-cards-pad-b` custom properties the CSS itself declares, so it is
    viewport-independent; e2e/zoom.spec.ts A6 measures a LIVE `.bcard` and now
    seeds names that WRAP to the 2-line clamp, so its live oracle and the frozen
    px constant cannot drift apart in silence again.
  · The module switcher now leaves the header at ≤600px instead of ≤400px. It is
    a rigid 307px strip inside a `flex: none` cluster, so between roughly 400px
    and 555px the HEADER pushed the whole page sideways (+48px at a 480px
    viewport = 300% zoom on a 1440 monitor). qa-sweep samples 560 and 390 and
    stepped straight over that band. It rides into the sheet with Log out.
  · The nav slider's overflow test is measured off the items' fractional rects
    instead of integer `scrollWidth - clientWidth`, so a label clipped by under
    1px at a fractional zoom no longer hides the chevron.
- Status: Accepted

## ADR-057 — 2026-08-20 — The agent pipeline: its own stage vocabulary on the one shared engine
- Context: the founder, answering a question we had been holding open about the
  Partners & Agents board: *"agents stages : lead , contacted , didn't answer ,
  meeting settting , qualified , lost , when he is in qualified he becomes an
  agent and we create a user for hiim and fill in the data of him and I can
  assing leads for agents also"*.
  Until now BOTH kinds of card on `/b-systems/partners-pipeline` ran the partner
  stage set (ADR-050), whose point 4 promised the two kinds were "literally the
  same code" apart from the Won gate. That clause is superseded here.
- Decision 1 — THE AGENT STAGE SET, IN THE FOUNDER'S ORDER.
  `AGENT_STAGES = ["lead", "contacted", "didnt_answer", "meeting_setting",
  "qualified", "lost"]` (snake_case, the existing convention). The ARRAY IS THE
  BOARD'S COLUMN ORDER — Lead, Contacted, Didn't Answer, Meeting Setting,
  Qualified, Lost — exactly as dictated, and a unit test pins the order because
  it is a normative fact, not an implementation detail.
- Decision 2 — ROLE SLOTS, NOT A SECOND PIPELINE (CLAUDE.md rule 5).
  `contacted` plays the `followUpStage` role (it is the stage that carries a
  dated follow-up, and inherits T-1's context-per-origin rule verbatim);
  `qualified` plays the `wonStage` role; `terminalStages = [qualified, lost]`.
  Intake, meeting, didn't-answer and lost slots are unchanged and shared.
  `transition.ts` needed NO stage edits at all — the core was already fully
  slot-driven. What DID change is `configs/partners.ts`: `ACTIVE_ACTIONS`,
  `sameStageExtras`, the terminal guard and `attendedDestinations` were literal
  stage keys and are now derived from the config's own slots, so
  `partnersConfigFor(kind)` is a genuine parameterization rather than a fork.
  `SAME_STAGE_FORM_TARGET` (a flat literal map) is superseded by
  `SAME_STAGE_FORM_SLOT`, which names the SLOT — otherwise "log another
  follow-up" on an agent card would open the form of a stage he does not have.
  REVIEW ROUND: two literal comparisons survived the sweep in the very files it
  converted — `prospect.stage === "didnt_answer"` in `pages.tsx` and
  `stage === "meeting_setting"` in `ProspectEventPanel.tsx`. Harmless only
  because both kinds happen to share those two keys, which is exactly the
  accident this decision exists to stop relying on. Both now read
  `config.didntAnswerStage` / `config.meetingStage`.
- Decision 3 — QUALIFIED IS THE ACCOUNT GATE. The `won_agent` required group and
  the `create_agent` side effect move to `qualified` UNCHANGED. Nothing about
  what the gate collects, validates or creates is different: first/last name,
  phone, email, the admin-set password, speciality, address → User (active,
  `registrationStatus: approved`) + `bsystems_agent` role + PortalRep + the
  card's CV re-parented, all in one transaction. Only the column it hangs on
  moved. §7.2a in SPEC records the gate's field table.
- Decision 4 — THE PARTNER PIPELINE IS UNTOUCHED. Lead / Didn't Answer /
  Following Up / Meeting Setting / Won / Lost, the `won_partner` gate and
  `create_partner`. A dedicated describe block asserts its stage array, terminal
  set, `nextActions` for every stage and `attendedDestinations` are the EXACT
  arrays they were before the slot refactor, and that the agent vocabulary is
  rejected on a partner card (and vice versa).
- Decision 5 — §10.2a AND ITS OWN ROW IDS. SPEC gains §10.2a with PA-1…PA-5,
  each with a test named for it. The ids are parameterized onto the config
  (`PipelineConfig.triggers`, defaulted to the historic PP-* so nothing else
  moves), because a normative table whose rows are numbered identically to
  another table's rows cannot be asserted against. `portal_rep`'s create log
  keeps its `PP-4a` trigger — it names the ACCOUNT-CREATION row, is asserted in
  the integration suite and is quoted throughout ADR-050.
  ALTERNATIVE NOT TAKEN: reuse PP-1…PP-4 on agent cards. Zero new ids and one
  vocabulary in the ActivityLog, but the §10.2a rows would then have no distinct
  trigger to test, which weakens "every row implemented and tested".
- Decision 6 — THE BOARD RENDERS THE PIPELINE THAT MATCHES THE FILTER.
  Kind = Partners → the partner columns. Kind = Agents → the agent columns.
  Kind = All (the default) → BOTH boards STACKED on one page, a Partners section
  then an Agents section, each with its own columns, its own config and its own
  drag rules. A single kanban cannot honestly show two different stage sets, and
  dropping the All view would remove an affordance the founder uses.
  Mechanically: `PartnersBoard` became a dispatcher over `<ProspectPipeline>`;
  every piece of drag state (pending move, overlay, busy, error, click
  suppression) lives INSIDE each pipeline, each gets its own `DndContext` id,
  and droppables are namespaced `${kind}:${stage}` — four of the six stage ids
  are common to both sets, so a shared registry would drop cards onto the wrong
  board. A cross-board drop reports no `over` at all and is therefore a no-op
  (e2e asserts it). `.board` carries `data-pipeline`, which is also what keeps
  Playwright's strict mode honest now that `[data-stage="lead"]` appears twice.
  ALTERNATIVES FOR THE FOUNDER TO PICK INSTEAD, if he prefers:
  (a) DROP THE ALL VIEW — make Kind a required choice defaulting to Partners.
      One board, one scroll, no stacking; costs him the single glance at both.
  (b) TABS instead of stacking — Partners | Agents tabs above one board area.
      Same one-board-at-a-time honesty with a cheaper switch than the filter,
      but only one pipeline is ever visible, and tab state is another thing to
      remember per visit.
  (c) ONE SUPERSET BOARD of seven columns (Following Up AND Contacted, Won AND
      Qualified) with the irrelevant ones greyed per card. Rejected outright: it
      invents columns neither kind has and makes every drag rule conditional.
- Decision 7 — THE DATA MIGRATION (`20260819180000_agent_stages`). Production
  holds agent cards in partner columns, so a rename without a migration strands
  them: the board filters by stage, the engine rejects an unknown stage, and the
  card exists only in the database. The migration rewrites rows with
  `kind = 'agent'` ONLY — `following_up -> contacted`, `won -> qualified` — and
  is idempotent: every WHERE names the OLD value, which cannot exist after a
  successful run. REVIEW ROUND: that claim was true of statements 1 and 2 and
  FALSE of statement 3, whose only predicates (`consumedAt IS NULL`,
  `kind = 'agent'`) keep matching forever — a manual re-run days later would
  have eaten undo entries written since. Statement 3 now names the OLD stage in
  the undo SNAPSHOT (`payload->>'stage' IN ('following_up','won')`), which no
  post-migration entry can carry, so the header's claim holds for the whole
  file. The proof was strengthened to match: the suite now creates a pending
  entry BETWEEN the two runs and asserts it survives — a back-to-back re-run
  with nothing in between could never have caught this. `stage` is plain TEXT with no enum and no CHECK, and the only
  stage index is a self-maintaining btree, so this is a pure data statement; a
  converted agent keeps `converted`, `agentUserId`, its User, its UserRole, its
  PortalRep, its re-parented CV and every child record.
  It also rewrites `ActivityLog.fromStage`/`toStage` for those cards, so an
  agent's own History stops speaking the partner vocabulary. ActivityLog is
  append-only by policy and this is a deliberate exception, recorded here; the
  alternative was to leave it and accept that pre-change moves read "Following
  Up" / "Won" on a board that has neither.
- Decision 8 — THE TWO STRANDING VECTORS, CLOSED IN BOTH DIRECTIONS.
  (a) UNDO. Prisma's `@updatedAt` is CLIENT-side, so a raw-SQL migration does
      not bump it and undo's fingerprint check would still MATCH a snapshot
      written minutes earlier holding `stage: "following_up"`. The migration
      therefore retires (consumes, never deletes) those pending entries, AND
      `undoProspectEvent` now refuses outright to write back a stage that is not
      in the card's own `config.stages`. Belt and braces, because either alone
      leaves a hole.
      REVIEW ROUND — IT MUST RETIRE THE OWNER'S WHOLE PENDING SET, not just the
      offending row. `pendingUndoFor` / `performUndo` take the user's NEWEST
      unconsumed entry, and `recordUndo` does not retire the one beneath it, so
      a user can hold several. Consuming only the agent entry PROMOTED the entry
      under it — a lead move made a minute earlier — to the head of the queue,
      and the button then offered to revert something that was not the last
      thing the admin did, with a fingerprint that still matched. That is
      precisely ADR-045's `honesty` guard, which `invalidateUndo` enforces
      everywhere else. The statement now selects the affected users and retires
      their whole pending set; a second admin's entries are untouched.
  (b) BACKUP RESTORE. `importBackup` is `deleteMany` + `createMany` with ids
      preserved and no transformation, so restoring a pre-change export would
      re-insert `following_up` / `won` agent rows onto a migrated database. The
      import now runs the same normalisation inside its transaction.
      REVIEW ROUND — it ran only the two CARD rewrites, so a restored agent's
      History kept printing "Following Up" and "Won" (columns his board does not
      have) and his restored pending undos kept being offered though they could
      only ever fail. `importBackup` now calls one named
      `normaliseAgentStages(tx)` (exported from `services/backup.ts`) that
      mirrors the SQL statement for statement — cards, ActivityLog
      `fromStage`/`toStage`, and the undo retirement — and a test runs the
      SHIPPED SQL and the helper against identical fixtures and diffs the entire
      resulting world, so the twin cannot drift from the file.
- Decision 9 — THE TO-DO PROJECTION. `todo.ts` filtered prospects to
  `stage in (following_up, meeting_setting)`. An agent's follow-up now lives in
  `contacted`, so without widening that list every agent follow-up would vanish
  from the admin's To-Do with no error, no log and no empty state. The query is
  the UNION of both configs' follow-up slots plus the shared meeting slot, and
  the per-row branch reads `partnersConfigFor(prospect.kind).followUpStage`.
- Decision 10 — TWO NEW STAGE TOKEN FAMILIES, IN ALL THREE SCOPES.
  `--color-stage-contacted-*` and `--color-stage-qualified-*` are declared in
  `branding/byteforce/tokens.css`, `branding/b-systems/tokens.css` AND
  `src/themes/neutral.css`, bridged in `globals.css`'s `@theme inline` and bound
  in `design-system.css`'s `[data-stage-key="…"]` block. Contacted sits beside
  Following Up on each brand's ramp; Qualified is the agent's win, deliberately
  one step short of the loudest Won cue so Won stays the single strongest signal
  on the page.
  The ALTERNATIVE was to alias the two new stages onto the existing `following`
  and `won` design keys — zero new tokens and structurally impossible to break.
  It was rejected because the founder asked for the tokens and because the real
  hazard is now TESTED rather than avoided: `brand-tokens.test.ts` gained a
  three-way parity assertion (the previous test compared only the two BRAND
  files — neutral.css was never read, which is exactly the shape of the incident
  that reached production), a Tailwind-bridge assertion, and a coverage test
  that walks every stage of every pipeline and fails if `stageKey()` falls
  through to its `lost` default or if the returned key has no
  `[data-stage-key]` rule. Qualified painting as Lost is now a red test, not a
  screenshot someone has to notice.
- Decision 11 — COPY. `stageMsgs` gains `contacted` / `qualified` with real
  Arabic, which alone corrects the column titles, the next-action dropdown, the
  stage chips, the drag modal's eyebrow, the history from→to, the undo label and
  the terminal-card sentence (all of them interpolate `stageLabel`). No existing
  English string was edited: `terminalToastAgent`, `qualifiedAgentHint`,
  `cvOptionalHintQualified`, `kindLockedPipelines`, `sectionPartners`,
  `sectionAgents`, `noPartnerCards` and `noAgentCards` are NEW sibling keys, and
  the superseded ones stay in the file marked `@deprecated`.
  REVIEW ROUND — `stageLabel` was not the whole vocabulary. `HistoryPanel`'s
  `TRIGGER_PHRASES` mapped the LITERAL `"PP-2"` to §10.2's prescribed sentence
  "Returned to Lead — new number added", so the moment Decision 5 gave agent
  cards `PA-2` the pill vanished from every agent auto-return — and vanished
  INCONSISTENTLY, because the migration rewrote `fromStage`/`toStage` but not
  `trigger`, leaving pre-deploy rows still showing it on the same card. §10.2a
  row PA-2 makes the wording normative, so this was a miss, not a choice. The
  map moved to `src/components/internal/historyPhrases.ts` and is now BUILT from
  the pipelines' own `triggers.numberAdded` slots, so a future config cannot
  declare a row id and silently drop the prescribed wording; a test asserts the
  row id the ENGINE actually stamps resolves to the phrase.
- Decision 12 — "I CAN ASSIGN LEADS FOR AGENTS ALSO" was already true and was
  NOT rebuilt. `listAssignableOwners` filters on active + approved + one of the
  three roles, and the gate mints exactly that, so the new agent is in the
  roster on the next query. What was missing was PROOF for a gate-minted
  account: both an integration test (gate → roster → assign → his board → his
  To-Do → his notification, with no manual User insert anywhere) and an e2e that
  does the same through the UI and signs in as him.
- Consequences: agent and partner cards can never be dropped onto each other's
  board (by construction, not by validation). The Kind = All page is roughly
  twice as tall — the Agents section starts below the fold on a 760px monitor —
  so the seed now ships one agent card per agent stage and each section has its
  own empty state.
  REVIEW ROUND, three consequences of the stacked page that the first pass got
  wrong and are now fixed:
  (i)   THE SEED SHIPPED FIVE OF SIX. `qualified` — the founder's headline
        column and the gate itself — had no card, so a fresh install opened on
        an empty slab and never showed the Converted badge, the "Agent account
        created" link or the terminal panel. The seed now creates the agent
        analogue of `wonProspect`: a card at `qualified`, `converted: true`,
        wired to a real seeded User + `bsystems_agent` role + PortalRep, with a
        `PA-4` ActivityLog row — the state PA-4 actually produces.
  (ii)  TWO BOARDS, ONE TOAST SLOT. `.toast-wrap` is `position: fixed` at one
        coordinate and each pipeline owned its own `message`, so the partner
        board's "Won and Lost cards can no longer be moved." stayed on screen
        UNDER the agent board's "Qualified and Lost…" — two alerts in the same
        place, the older one lying. `message` moved up to the dispatcher; the
        newer message replaces the older. An e2e drags both seeded Lost cards
        and asserts one toast, carrying the agent sentence and NOT the partner
        one.
  (iii) AN EMPTY SECTION MUST SAY WHY. A search matching only agents left the
        Partners section reading "No partner cards yet." while partner cards
        existed — the page's own `activeCount` already knew a filter was on.
        `PartnersBoard` takes `filtered` and shows `noMatches` for a section
        emptied by the filter, keeping the "yet" copy for the genuinely empty
        case (the pattern `/b-systems/leads` already uses).
  And one consequence OUTSIDE the board: `/api/health` could not see this
  migration at all. `schemaProbe` selected one column added by migration 2 of
  12, so a DATA-ONLY migration that never applied left agent cards stranded
  behind `ok: true` — with `scripts/start.mjs` booting anyway after three failed
  `migrate deploy` attempts. The probe now diffs the committed migration folders
  against `_prisma_migrations` and drives the existing self-heal off that, so it
  is correct for every future migration with nothing to keep in sync; the
  response carries `pendingMigrations` and `e2e/health.spec.ts` asserts it is
  empty. `PP-4a` remains the portal_rep row id while the CARD's move
  is logged `PA-4`; that asymmetry is intentional and documented here.

## ADR-058 — 2026-08-21 — One month of a person's pay: a LINKED MANUAL EXPENSE that replaces the derived row, never a roster edit
- Context: the founder, on the accounting expenses screen: *"when I edit an
  expense of the type of payroll and it is being edited it doesn't automatically
  edit in the actual payroll roster because it can be because of a deduction or
  something"*. He wants to move ONE MONTH of one person's pay — a deduction for
  days missed, a bonus — and he had noticed the two do not connect.
  They must not connect. Editing the roster is the WRONG tool for this and the
  engine says so: `memberUpsert` writes an effective-dated segment and
  `memberAt` reads the latest segment whose `from ≤ month`, so a roster change
  made in March applies to March *and every month after it, permanently*. That
  is the right behaviour for a raise and the wrong behaviour for one month's
  deduction. The SPA's own Roster page already words it: *"A raise or removal
  applies from the month you set it — earlier months stay as they were."*
- Decision 1 — TWO PAYROLL PATHS, NAMED AS OPPOSITES, BOTH ON THE ROW.
  A derived salary row now carries both, side by side:
  · **"Edit in roster"** (unchanged text; the e2e asserts it byte-identically)
    — *"Changes the salary in the roster from this month FORWARD — this month
    and every month after it."* Only its `title` is new; a link takes its
    accessible name from its text, so nothing the suite reads moved.
  · **"Adjust this month only"** (new) — *"Add a deduction or a bonus for THIS
    MONTH ONLY. The roster salary, and every other month, stay exactly as they
    are."* It opens the expense modal PREFILLED to create the linked override:
    type payroll, that person, that month, the derived salary as the base,
    deduction and bonus empty, and the modal itself states, by name and month,
    which path he is in.
  **AND IN ARABIC TOO** (amended after review): the first cut opened both
  labels with the same word — «تعديل في كشف الرواتب» and «تعديل هذا الشهر
  فقط» — so in RTL the reader hit the identical verb first on each of two
  adjacent controls, while English separates them at word one. The override now
  leads with its distinguishing NOUN: «خصم أو مكافأة — هذا الشهر فقط». The
  English label is byte-identical to what shipped (an e2e reads it).
  The modal's two prefilled facts — the PERSON and the MONTH — are also the two
  the banner states by name, so they render LOCKED (`disabled`, with a hint
  saying why, and `.field-input:disabled` given a token-driven look in all three
  scopes). Leaving the month editable while the banner froze its value at open
  time let the banner describe the opposite of what the save did, and a Paid
  state carried over from the derived row would ride into a month nobody
  approved. Change the Type away from payroll and it stops being an override:
  the banner goes and both fields open up.
  This is not new vocabulary: the mechanism was already named by the original
  SPA, on the Person dropdown of this very form — *"Pick a person only if this
  should REPLACE their automatic salary for this month."* (index.html:1506,
  already in our dictionary as `acct.personHint` with real Arabic). The new
  button is a SHORTCUT to a concept the founder has already been shown, not a
  second concept. The original put both payroll paths on this row too
  (index.html:1443-1447), so the placement is the SPA's own.
- Decision 2 — DEDUCTION AND BONUS BECOME WRITABLE, FOR THE FIRST TIME IN
  EITHER APP. `AcctExpense.deduction` / `.bonus` have existed since the
  accounting migration and `expenseAmount()` has always netted them
  (`payroll net = base − deduction + bonus`), but NOTHING could write one: the
  form body carried ten keys and neither of these, so a deduction could only
  ever arrive by IMPORTING the old file. And the original had no field either —
  a full grep of `Accounting/` for /deduction|bonus/i returns four hits, two in
  the engine and two using the WORD "bonus" in prose. So this is NEW work, not
  parity work: there is no original layout to copy, and no migration to write
  (the columns predate this change; `migration.sql:35-36`).
- Decision 3 — THE ROW SHOWS ITS WORKING, IN THE ORIGINAL'S DENSITY.
  The SPA's amount cell printed the NET only, on every screen, with no
  breakdown anywhere; its one per-row annotation idiom is a small muted note
  beside the row. So the net stays the headline number and gains a muted
  second line — `Base EGP 5,000 − deduction EGP 200 + bonus EGP 50` — instead
  of a new multi-column layout. A salary line that disagrees with the salary
  must be able to say why. Flagged in PROGRESS as **needs founder
  confirmation**: the presentation is ours, because the original had none.
- Decision 4 — THE SINGLE-OWNER APPROVAL INVARIANT (the paid-state trap).
  A derived salary's approval lives in `AcctPayrollPayment` (the SPA's
  `payrollPaid` map, keyed `{month}:{memberId}`); a manual row's lives on the
  row. For any (person, month) the approval has **exactly one owner**: the mark
  while the salary is DERIVED, the covering linked expense's own `paid` while an
  override exists. The mark is therefore kept as a **shadow** of the covering
  expense for as long as one covers — written on create, on update, on the ✓
  toggle, and explicitly again on delete — so that the moment coverage ends the
  derived row that returns already carries the right approval **and its original
  approval date**, never today's. Ownership is transferred at every boundary,
  never dropped and never duplicated.
  **ONLY THE FOUNDER UN-APPROVES** (amended after review, same session): the
  shadow's delete branch fires on exactly two acts — the ✓ on the covering row,
  and its Status set back to On hold on a row that still covers the same
  person-month. Every other write ACQUIRES coverage (a create; a move onto a
  person-month) and must **park** whatever mark it finds, never delete it. The
  first cut deleted on acquire, and that was a money-losing regression: with
  "+ Add expense → Payroll → pick a person" shipping Status = On hold, one save
  destroyed that person-month's approval, and the delete could not rebuild it —
  a full salary left the month's paid spend and re-appeared as treasury cash
  (measured: paidExpenseIn 500,000 → 0, and 0 again after the delete). A parked
  mark is provably inert while covered (consequence v), so parking costs
  nothing and is the only state the release step can restore from.
  Consequences, each one tested:
  (i)   PAID auto → override: the modal prefills Status = Paid, so an approved
        salary cannot silently become On hold. The tile moves by the DEDUCTION,
        never by a whole salary.
  (ii)  Overriding a paid row *deliberately* as On hold un-approves the MONTH —
        the covering row owns the state and the month's paid spend drops on
        screen — but the mark is PARKED, not deleted: creating a row over a
        person-month is not an act of un-approval. Say it in as many words (the
        ✓, or Status → On hold on an existing covering row) and the mark goes,
        and stays gone through the delete.
  (iii) Deleting a PAID override returns the derived row PAID **with the date
        that person-month was approved on** — the parked mark's own date when
        one was already on record (the upsert re-asserts, it never re-dates),
        and the override's own `paidDate` only when the approval originated on
        the override. Deleting an UNPAID one returns whatever was parked, which
        is precisely the state the override interrupted.
  (iv)  Moving an override to another month, another person, or off payroll
        releases the old person-month carrying the state the override had, then
        shadows the new one — parking, never destroying, at the new end.
  (v)   NO DOUBLE COUNT is possible, and it is now ENFORCED rather than
        asserted. `autoPayroll`'s `covered` set drops the derived row entirely
        while an override exists, so a dormant mark contributes no row and no
        money (proven by comparing every total with and without the mark, to the
        piaster) — but `covered` is a Set of rosterIds and `monthExpenses`
        emits every STORED row, so TWO linked payroll rows for one person-month
        would each count a full salary (measured before the fix: 2 rows,
        paidExpenseIn 1,000,000 for one 5,000 EGP salary). `createExpense` and
        `updateExpense` now refuse the second one and name the row that already
        exists. The unlinked "extra payroll" row is untouched — it adds on top
        by design and claims nobody's salary.
  (vi)  NO ORPHAN MARK. The shadow writes only when the roster actually posts a
        salary for that person-month (`memberAt().active && salary > 0`). A paid
        override for a month the roster does not pay has no derived row to hand
        an approval to; a mark written there survives the delete and would make
        the salary materialise ALREADY APPROVED the day that person is made
        active over that month (measured: paidExpenseIn 0 → 500,000 with nobody
        having ticked anything).
  The SPA had **no transfer at all**: creating a linked row orphaned the mark,
  and deleting it resurrected the derived row from whatever the orphan last
  said, possibly months stale. This is a deliberate CORRECTION of the reference
  app, not a port of it.
- Decision 5 — A NEGATIVE NET IS REFUSED SERVER-SIDE, **ON BOTH PATHS**.
  `expenseAmount` has no floor, so a deduction larger than base + bonus makes
  the row's net negative: the month's paid spend goes DOWN, net profit UP, and
  the treasury GAINS cash from an expense — a typo would fabricate money.
  `expenseSchema` refuses it (*"A deduction cannot be larger than the salary
  plus the bonus."*), with a net of exactly zero allowed. The original had no
  guard here either.
  The IMPORT needed the same floor and did not have it (added after review):
  the import is the only path that has EVER populated these two columns, so it
  is the only path a negative net could ever have entered by — a file with
  `{amount: 5000, deduction: 9000}` imported cleanly and produced a paid
  expense of −400,000 piasters, i.e. one that ADDS EGP 4,000 to paid spend, net
  profit and the treasury. `zExpense` now refuses that line by name and month,
  **loudly and before the REPLACE transaction runs**, exactly as an
  out-of-range amount already is (`egpToPiasters`) — clamping would silently
  rewrite the founder's own historical totals, and the import's whole job is
  that its `verify` numbers reconcile against the old app. Individually
  negative components that still net ≥ 0 (`5000 − (−1000) + (−2000) = 4000`)
  import UNTOUCHED for the same reason: that is what the old app displayed.
- Decision 6 — CLEARING A FIELD STORES NULL, NOT 0. The exporter omits the key
  entirely when the value is null, and `export.integration.test.ts` asserts the
  key is never present-but-null. Writing 0 would start emitting
  `deduction: 0` on every payroll row and change the document shape the old app
  reads. The form reads optional money through `egpOrNull`, never `egp`, whose
  `|| "0"` fallback folds blank to zero. A typed 0 is still a real 0.
- Consequences:
  · `resolveExpenseData` now writes both keys on every create AND update, so an
    edit is AUTHORITATIVE. Until now a PATCH omitted them and Prisma left an
    imported deduction alone by accident. That makes the DTO and the modal
    prefill load-bearing: without them the first edit of an imported payroll row
    would silently zero its deduction and the month's cost would jump. Guarded
    by an integration test that imports the legacy row (deduction 100 /
    bonus 50) and PATCHes it with the exact body the modal sends unchanged.
  · The override prefill carries the derived row's `serviceLine`. It must:
    `departments()` buckets cost by that field, so an override created with a
    blank department would silently move a whole salary out of its department
    into shared Overhead and change every margin on the page. Tested by bucket,
    not just by total.
  · `dashboard().committedSalary` reads `memberAt()` off the ROSTER and
    deliberately does NOT move when an override exists. That is the proof the
    roster was not touched, not a bug to fix.
  · The prefill blanks the derived row's note ("Salary (from roster)") — that
    is exactly what the row stops being, and the blank is where the reason for
    the adjustment goes.
  · Non-payroll rows have both fields forced to null on write, so a stray value
    can never ride a rent row into the export.
  · The mark write is silent inside the expense's own transaction: the
    ActivityLog entry for the expense records the cause, and a second entry for
    a derived consequence would read as a second user action.
  · KNOWN, UNCHANGED: deleting a roster member cascades their marks
    (`AcctPayrollPayment.member onDelete: Cascade`) while `AcctExpense.rosterId`
    is `SetNull`, so an override survives as an unlinked extra payroll row and
    keeps counting. Existing behaviour, recorded here so it is a known answer.
  · DEFERRED: the SPA opened the roster form INLINE on the expenses page,
    pre-scoped to the viewed month (`asOf={month}`); our port links away to
    `/accounting/roster`. Closer to the original, but a separate change around
    the same code — logged, not bundled.

## ADR-059 — 2026-08-21 — ONE stage set for both prospect kinds, Waiting, and the login as its own action
- Context: the founder's written requirements list, section 1, plus his answers
  to three clarifying questions. Four sentences drive everything below:
  1.1 *"Add a new stage called Waiting. Order: Meeting Setting then Waiting then
  Qualified. Leads in Waiting must remain fully editable at any time."*
  1.2 *"Allow leads to be moved directly from Lead to Contacted. The system
  should not require any additional details or mandatory fields when moving a
  lead to Contacted. This applies to both Agents and Partners."*
  1.3 *"Allow leads to be moved directly to Qualified. Moving a lead to
  Qualified should not require creating or entering an email or password. This
  applies to both Agents and Partners."*
  2.1 *"Agents/Partners moved to Contacted should not automatically be treated
  as Follow Up tasks. Currently, Contacted leads are appearing in the To-Do List
  as Follow Up, which is incorrect. Contacted should only indicate that contact
  has been made unless an actual Follow Up task is required."*
  Asked whether partner cards and agent cards should keep the separate stage
  vocabularies ADR-057 gave them a day earlier, he chose **"Same stages for
  both."** This ADR therefore **REVERSES ADR-057's vocabulary split** while
  keeping the two card KINDS distinct. ADR-057's data migration is NOT reverted:
  agent rows already speak the shared keys, and partner rows now join them.
- Decision 1 — ONE STAGE ARRAY, IN THE FOUNDER'S BOARD ORDER.
  `PROSPECT_STAGES = ["lead", "contacted", "didnt_answer", "meeting_setting",
  "waiting", "qualified", "lost"]` replaces both `PARTNER_STAGES` and
  `AGENT_STAGES`, which are deleted rather than aliased (an alias is how the
  "one engine" rule rots). `contacted` stays BEFORE `didnt_answer` because that
  is the order he dictated for the agent columns and he chose that order for
  both kinds; `waiting` sits between `meeting_setting` and `qualified` exactly
  as 1.1 asks. A unit test pins the array and asserts
  `partnersConfig.stages === agentsConfig.stages` — the SAME array object, which
  is the cheapest possible proof that no fork exists.
- Decision 2 — THE TWO KINDS NOW DIFFER IN EXACTLY ONE THING: what Qualified
  does. `KindSlots` shrinks from seven slots to three
  (`wonRequiredGroup`, `wonSideEffect`, `wonTrigger`), and `stages`,
  `terminalStages: [qualified, lost]`, `wonStage: "qualified"` and
  `followUpStage: null` are hoisted into the shared body. A test walks every key
  of the two configs and asserts they are equal apart from those three.
  `nextActions` is now `stages.filter(s => s !== stage)` — the action set IS the
  column set, which is what makes "Waiting moves out in both directions" true by
  construction rather than by a hand-maintained list. One consequence, recorded
  because it is a real behaviour change: `lead` is now offered as a next action
  from the panel, not only reachable by drag or by PP-2's auto-return.
- Decision 3 — CONTACTED PLAYS NO ROLE AT ALL (founder 1.2 + 2.1).
  `followUpStage: null` on the prospect config, and `PipelineConfig.followUpStage`
  widens to `string | null`. `requiredGroupForTarget` guards the follow-up branch
  on the slot being non-null, so Contacted (and Waiting, and a drag back to Lead)
  fall through to `return null`: the move commits immediately, by action or by
  drag, for both kinds, with no Zod change anywhere. Two knock-ons had to be
  handled or the feature would have died silently:
  · `SAME_STAGE_FORM_SLOT.follow_up_again` resolves through `followUpStage`, so
    the "record a follow-up" form would have rendered EMPTY. The UI now asks the
    engine — `requiredGroupFor(config, fromStage, action)`, exported alongside
    `requiredGroupForTarget` — and both the board and the panel switch on the
    GROUP NAME rather than on a target stage. (Review round, Run 062:
    `SAME_STAGE_FORM_SLOT` is DELETED rather than left standing. It had no
    callers left, and a composer that resolves a now-nullable slot is a loaded
    gun for the next reader — its own doc comment still instructed them to use
    it. The two lead panels keep the literal `SAME_STAGE_FORM_TARGET`, which is
    correct for pipelines whose slots really do hold those keys, and its comment
    now points at `requiredGroupFor` as the general answer.) That is also what makes 1.2
    provable in the UI: `requiredGroupForTarget(config, "lead", "contacted")` is
    `null`, so the drag handler commits with no modal, and the rule is stated in
    ONE place instead of three.
  · the cancelled-meeting destinations were hardcoded in the core as
    `[followUpStage, lostStage]`, which with a null slot collapses to Lost alone
    — a cliff nobody asked for. `cancelledDestinations(role)` is now a config
    SLOT; the three lead pipelines return the identical pair they always did
    (asserted), and the prospect pipeline returns Contacted / Waiting / Lost.
- Decision 4 — HOW A FOLLOW-UP IS BORN NOW (founder 2.1). No stage implies one.
  The existing same-stage action `follow_up_again` is promoted: `sameStageExtras`
  offers it from EVERY active stage instead of only the follow-up slot. It
  already ran the whole persist/log/undo/To-Do pipeline, already had a form, an
  undo label and a group of `{follow_up, context: "initial"}`, so this is zero
  new engine concepts. The To-Do projection changes from "the card is in the
  follow-up stage" to "the card's newest child record is a FollowUp", over the
  active stages where a call is still meaningful — `lead, contacted,
  meeting_setting, waiting`. `didnt_answer` is excluded (its key datum is
  already "awaiting a new number") and so are both terminals, because otherwise
  a stale follow-up on a dead card would nag for ever. The card's "Next: {date}"
  datum moves to the same rule. The panel labels the action "Record a
  follow-up"; the SHARED `sameStageActionMsgs.follow_up_again` ("Log another
  follow-up") is left byte-identical for the two lead CRMs, where "another" is
  still correct.
- Decision 4a — WHERE THE FOLLOW-UP RULE ACTUALLY LANDED (amended in the review
  round, Run 062). Decision 4's first draft kept a COLUMN filter in the To-Do
  projection — `lead, contacted, meeting_setting, waiting` — while Decision 4
  itself offers `follow_up_again` from every ACTIVE stage. That left Didn't
  Answer offering the action and then swallowing the record, which contradicts
  SPEC §7.2c's normative sentence ("driven by the existence of the record, never
  by the column the card sits in") and PP-8's "puts the card on the To-Do".
  SPEC wins (CLAUDE.md): the projection is now every active stage, `didnt_answer`
  included, and only the two TERMINALS are excluded — a qualified or lost card
  owes nobody a call, and a stale follow-up there would nag for ever.
  The second half of the same reversal: because a follow-up can now be recorded
  from the meeting column, the two record kinds must stop competing. An arranged,
  unresolved meeting on a `meeting_setting` card emits its To-Do row on its own
  merits; the follow-up row stands BESIDE it instead of replacing it. (A meeting
  arranged AFTER a follow-up still supersedes that follow-up — the call became a
  meeting — but the reverse is not a supersession, it is two commitments.) The
  card carries one line, so there the meeting column keeps its own datum when a
  meeting is arranged and a recorded follow-up fills the line everywhere else.
- Decision 5 — QUALIFIED NEVER ASKS FOR CREDENTIALS (founder 1.3), so minting an
  account becomes its own explicit admin action (§7.2b, row PP-4a).
  · AGENT: `wonRequiredGroup` and `wonSideEffect` are both null, so the move is
    a pure stage change — no group, no side effect, nothing written. The
    `create_agent` side-effect kind is retired from the engine entirely.
  · PARTNER: `wonPartnerSchema` loses its `password` field and the
    `.refine(email ⇒ password)` that demanded one the moment an email was typed.
    Every OTHER completeness requirement is preserved verbatim. The directory
    Partner is still created by the move, now with `userId: null`.
  · The mint moves out of `applyProspectEvent`'s side-effect loop into
    `createAgentAccount(prospectId, input, actor)` and its partner mirror
    `createPartnerLogin`, behind `POST /api/b-systems/partners-pipeline/[id]/account`
    guarded by `requireBsAdmin()` — deliberately NOT `requireProspectCreator()`,
    which admits `bsystems_data_entry`, whose whole ADR-051 charter is two
    create actions and no ownership. Minting a login from a data-entry session
    would be a real privilege escalation, so it has its own e2e 403 row.
  · The writes are byte-for-byte what the transition used to perform, including
    the `PP-4a` trigger on the portal_rep log row, so historic account rows keep
    their meaning. Preconditions, all server-side: right kind, card already in
    Qualified, no account yet, email and phone free.
  · A QUALIFIED AGENT WITH NO LOGIN IS A LEGITIMATE STATE. `converted` stays
    false and `agentUserId` stays null, which is precisely what `converted` has
    always meant, so the UI shows the honest thing — "No login yet" on the card,
    "Qualified, no account yet" on the detail, and the Create-account button in
    the page actions. It cannot live in the action panel: that panel is replaced
    by the terminal sentence the moment a card is Qualified. The seed ships one
    agent in each shape so both are on screen at first login.
  · AMENDED IN THE REVIEW ROUND (Run 062): the same honesty is owed on the
    PARTNER half, and `converted` cannot carry it. PP-4 sets `converted` at
    qualification, long before an admin mints `Partner.userId`, so the board
    showed a converted partner with no way to tell whether a login was still
    owed. The "No login yet" chip is now computed for BOTH kinds from the same
    two conditions the detail's button uses (agent: no `agentUser`; partner: a
    directory row whose `userId` is null). SPEC §7.2b's "(card and detail)" is
    narrowed accordingly: the CARD carries the STATE, the DETAIL carries the
    ACTION. A form-opening button inside a card that is simultaneously a drag
    handle and a whole-card link would fight both.
  · ALSO AMENDED: the ONE board must judge each drop with the DRAGGED CARD's
    config. `PartnersBoard.onDragEnd` resolved `partnersConfigFor("partner")`
    once for the whole board — correct for `config.stages` (the same array
    object for either kind) but wrong for `requiredGroupForTarget`, which
    answers `{group:"won_partner"}` for a partner and `null` for an agent. An
    agent dragged into Qualified therefore opened a confirmation modal with no
    fields in it — the exact opposite of PP-6's pure move. The handler now asks
    `partnersConfigFor(card.kind)`, and the shared `config` is kept only for
    rendering the columns. An e2e row and a unit row pin both answers.
  · An agent's move to Qualified is now UNDOABLE — nothing irreversible happens
    any more — while the ACCOUNT action retires the actor's pending undo set
    itself (ADR-045). Without that, an agent could gain a live login while the
    Undo button still offered to walk his card back to Meeting Setting.
- Decision 6 — ONE BOARD AGAIN. With both kinds sharing one stage set, ADR-057's
  stacked two-board arrangement is redundant: it doubled the page height on a
  phone and duplicated the whole dnd-kit apparatus. `PartnersBoard` is one
  component again — one `DndContext`, one overlay, one modal, one toast slot —
  and the droppable ids are bare stage keys, because the namespacing existed
  only to keep two overlapping stage sets apart on one page. The Kind filter
  stays server-side and simply decides which CARDS arrive. Everything ADR-056
  fixed survives verbatim: the `PointerSensor` distance-6 constraint, the
  click-swallow ref, `useMouseOnlyListeners`, and `CardGrip` INSIDE `CardBody`
  so the drag overlay stays pixel-identical.
- Decision 7 — THE DATA MIGRATION, mirroring ADR-057's statement for statement
  with the predicate inverted (`prisma/migrations/20260821180000_unified_prospect_stages`).
  PARTNER rows walk the same two renames agent rows walked:
  `following_up → contacted`, `won → qualified`; their ActivityLog `fromStage`/
  `toStage` are rewritten (the deliberate exception to append-only that ADR-057
  established); pending UndoEntries whose SNAPSHOT names a dead stage retire the
  whole affected user's pending set. The predicate is `kind <> 'agent'`, the
  exact complement of `partnersConfigFor`, so a row carrying an unexpected kind
  is migrated rather than stranded in no column at all. `entityType =
  'partner_prospect'` on the log joins is load-bearing: internal LEADS still use
  `following_up` and `won` as LIVE stage names and must never be rewritten.
  The restore helper is generalised, not duplicated: `normaliseAgentStages` →
  `normaliseProspectStages`, kind-agnostic, because both keys are now dead for
  both kinds. The anti-drift test was EXTENDED, never bypassed — it executes
  BOTH shipped folders in committed order and diffs the SQL world against the
  TypeScript world on identical fixtures.
- Decision 8 — SPEC. §7.2 is rewritten as one seven-column section with the
  kind-conditional Lead field table, the Qualified gate table for PARTNER cards
  (Email "no", and no password row at all), plus new §7.2b (the account action
  and its own required-field table) and §7.2c (how a follow-up is created).
  §7.2a and §10.2a are superseded pointers. §10.2 becomes PP-1…PP-9 for the one
  pipeline; PA-1…PA-5 are retired and stored ActivityLog rows carrying them
  remain valid history. Trigger ids: PP-1/PP-2/PP-3 are shared by both kinds,
  PP-4 keeps its meaning (partner gate → directory Partner), and the agent's
  terminal row gets the NEW id PP-6 because PA-4's meaning changed completely —
  reusing it would have made old rows lie.
- Consequences:
  · `historyPhrases.ts` keys off the configs' `numberAdded` slot, which now
    yields ONE id, so `PA-2` is named explicitly as a LEGACY entry. Every agent
    card moved during ADR-057's two days carries it, and dropping the key would
    have silently removed their "Returned to Lead — new number added" pill.
  · `applyProspectEvent` now REFUSES a group payload on a move that requires
    none, instead of ignoring it. Silently accepting `won_agent` on a Qualified
    move would let a stale client believe it had minted an account.
  · Deprecated-but-kept dict entries (English values are never edited):
    `pPipeline.terminalToast`, `sectionPartners`, `sectionAgents`,
    `noPartnerCards`, `noAgentCards`, `pPanel.wonGateHint`, `qualifiedAgentHint`,
    `passwordHint`, `pDirectory.empty`, `pForms.kindLockedPipelines`,
    `cvOptionalHintQualified`. `terminalToastAgent` keeps its historical key name
    and is now the board's ONE terminal sentence.
  · The Waiting stage token family lands in all THREE scopes plus the Tailwind
    bridge and the `[data-stage-key]` binding, valued by
    DESIGN-APPLICATION-SPEC §1.3's stated DERIVED rule (the arithmetic RGB
    midpoint of meeting ↔ qualified, the Negotiation precedent). A guard test
    asserts `stageKey("waiting") === "waiting"` by name, because aliasing it
    onto an existing key satisfies every other assertion while painting the
    column with a borrowed ramp for ever.
  · NEEDS FOUNDER CONFIRMATION (SPEC §11 A-14): Qualified stays TERMINAL, as it
    always was. A card qualified by mistake can only be walked back inside
    Undo's 10-minute window, or deleted. That mattered less when qualifying
    minted an account; now that it is free, mis-qualifying is cheaper to do and
    just as hard to reverse.

## ADR-060 — 2026-08-22 — The roster locks from the expense row; campaigns become a real cost; B-Systems becomes a department; switching gets a phone bar; the saved app wears the real mark
- Context: the founder's written list, sections 3 and 4, five confirmed asks.
  (3.2) "Salary expenses should not be editable in the B-Roll Roster" — read
  and confirmed as: remove the "Edit in roster" shortcut from the expense row.
  (3.3) a "Media Buying / Campaigns" expense type that IS a real cost, in both
  companies. (3.4/3.5) "B Systems" as an option under Overhead and under
  Department. (4.1) switching between the modules must work properly on
  mobile. (4.2) the mobile app icon must be the official B-Systems logo.
- Decision, part A — THE ROSTER PATH IS LOCKED. The derived salary row on
  /accounting/expenses no longer links to the roster; a real salary change is
  made ONLY on the Payroll Roster page (module nav), from that month forward.
  The row keeps the approval toggle and the ADR-058 month-only override
  ("Adjust this month only"), and the `from roster` badge gains a hover hint
  (new dict key `fromRosterHint`, EN + real Arabic) saying where the salary
  lives — removing the link must not strand the user. The dict keys
  `editInRoster` / `editInRosterHint` were DELETED with the affordance the
  founder asked to remove; that is not a reword of a surviving string — every
  English string still on screen is byte-identical. (The original SPA's only
  non-approve control on that row was this same shortcut, and the SPA had no
  month-only path at all; we keep its rule that the roster is where a salary
  changes, drop its shortcut, and keep the override it never had.)
- Decision, part B — `media_campaign`, "Media Buying / Campaigns" /
  "شراء الإعلانات / الحملات": a NORMAL expense type, an ordinary cost that
  counts against profit, available under BOTH companies. It sits directly
  after "media" ("Media Spend (pass-through)") in the dropdown so the
  distinction is visible at the point of choice. `mediaHidden()` and both of
  its call-site gates stay STRICT EQUALITY on the literals "media" /
  "media_fee" — nothing hides the new type from anyone; a test pins this.
  DELIBERATE DIVERGENCE from the "unions mirror the SPA id sets exactly"
  invariant (constants.ts header, amended in the same edit): the old app does
  not know the id. Verified consequences: our export emits the id verbatim;
  the old app's import never validates type, adds the row up identically
  (its expenseAmount branches only on payroll), and renders the raw id as the
  label; its ONE hazard is the Type Select in its edit form, which renders
  unselected for an unknown id — an untouched Save keeps the value, but one
  stray click re-types the row (cost unchanged either way). Importing an OLD
  file is untouched — the importer has no enum on these columns. The
  founder's real books already contain two campaign expenses booked under the
  pass-through "media" LABEL (mediaLedger empty), which is exactly the gap
  this type closes; both are ordinary costs today, so a later re-type of
  those two rows would move no number.
- Decision, part C — `bsystems`, labeled "B-Systems" in BOTH languages (brand
  names stay untranslated — the dictionary's own precedent, acctCompanies):
  one new ACCT_DEPTS entry. The founder's 3.4 and 3.5 are ONE change: the
  "Overhead" he names is the expense modal's Department select, whose blank
  option reads "— Overhead —", and the "Department" is the roster modal's
  select — both (plus the income modal and the departments report) render
  from the same ACCT_DEPTS array. There is no separate Overhead control
  anywhere (verified: the only "Overhead" OPTION in src/ and in the SPA is
  that blank option). Money consequence, stated so it is not read as a bug:
  tagging a cost or a person to B-Systems moves it OUT of "Shared / overhead
  costs (untagged)" and into the B-Systems direct-cost line on the
  departments screen — net profit on the P&L does not move (pnl() never reads
  serviceLine). Old-app divergence: its departments report iterates its OWN
  dept list and counts overhead only for untagged rows, so a bsystems-tagged
  row would appear in NO line there (understated totalCost); recorded in
  IMPLEMENTATION as the one-way degradation.
- Decision, part C cleanup (same select, called out, not silent): the income
  modal used to render "Other" twice — DeptOptions skipped media_fee
  unconditionally in its map while the modal re-added media_fee and "other"
  by hand. DeptOptions now renders media_fee itself (income modal only, and
  never under a company that hides Media Buying) and the hand-added options
  are gone. Same values, same order rule ("Other" last), one fewer duplicate.
- Decision, part D — THE MODULE BAR. At 820px and below the rigid header
  switcher (~307px EN) leaves the header entirely (it measurably overflowed
  the 601–645px band by +44px — the ADR-054 four-segment strip moved
  BUG-010's band up, exactly between qa-sweep's sampled widths) and the four
  shells render EntitySwitch in a new "bar" variant directly under the
  header: a full-width strip of equal 1fr cells (mathematically unable to
  overflow any width or zoom), 44px-tall targets, one tap, current module
  inverted on the primary token. Single-entity users get no bar (the
  component still returns null below two segments). The header copy gets its
  own class (.switcher-entity) so the old 600px rule now governs only the
  LanguageToggle — the two share the .switcher class, which is why the hiding
  had to be untangled. The burger sheet keeps its own copy (every control
  reachable in the sheet), re-grounded on the light card: the indigo-header
  segment colors used to bleed into the sheet (it lives INSIDE the header
  element) and painted the sheet's switchers near-white-on-white — the same
  trap .nav-sheet-extras .nav-item had already fixed for Log out. The bar is
  deliberately NEUTRAL (surface-card ground in every brand) rather than
  indigo: the non-current segment ink token (--color-faint) is only
  guaranteed legible on light surfaces, and one look across all four shells
  beats a per-brand repaint. No new tokens; no new strings. qa-sweep now
  samples 601px permanently.
- Decision, part E — THE INSTALL IDENTITY. src/app/(home)/icon.svg (the login
  screen's and Add-to-Home-Screen's favicon) now embeds the OFFICIAL
  B-Systems mark (metadata-stripped, downscaled re-encode of
  public/brand/b-systems/logo-mark.png — about 9KB instead of the 82KB
  c2pa-laden original), replacing the generic gradient placeholder. New root
  metadata files: src/app/apple-icon.png (180×180, mark on a SOLID WHITE
  plate — iOS composites transparency onto black) and src/app/manifest.ts
  (name "B-Systems", theme #1D267D mirroring --bs-indigo, three PNG icons
  incl. a maskable 512 with the mark inside the safe zone). Root metadata
  conventions inject without a root layout (ADR-007's per-group html
  stamping untouched) — proven on the built app by e2e/app-icon.spec.ts.
  Every other route group's icon is untouched; accepted side effect: an iOS
  save made INSIDE the ByteForce CRM also carries the B-Systems mark (the
  root apple-icon is platform-wide; a ByteForce square mark does not exist —
  A-13).
- Alternatives considered: (A) keeping the roster link with a warning —
  rejected, the founder asked for the path to go. (B) reusing the existing
  "media" type with a new label — rejected, it would re-label pass-through
  client budget as own cost; a separate id keeps the two meanings apart.
  (B2) mapping the new id to "other" on export so the old app never sees it —
  rejected, it would silently re-bucket his P&L on every round trip.
  (C) a company-named department under ByteForce only — rejected, both
  companies may tag work to B-Systems. (D) un-hiding the rigid header strip
  on phones — rejected, that is the exact regression the CSS comment
  documents; also rejected: sheet-only switching (two taps plus a scroll on
  short phones, poor discoverability). (E) per-group apple-icons — kept as
  the fallback if root injection had failed on the built app; it did not.
- Resolves: —
- Status: Accepted
- Needs founder confirmation: (1) the DEPARTMENT named B-Systems sits beside
  the COMPANY filter named B-Systems — confirm he means a service line, not
  the company scope. (2) whether his two existing campaign expenses booked
  under "Media Spend (pass-through)" should be re-typed to the new
  "Media Buying / Campaigns" (no number moves either way). (3) the iOS save
  from inside ByteForce carrying the B-Systems mark (4.2 as written asks for
  exactly this; flag only if he objects).

## ADR-061 — 2026-08-23 — Follow-ups are date-only; a Today chip on the Following Up columns; the To-Do goes Today-only and drops partner tasks
- Context: three verbatim founder requests in one session. (1) "remove the
  time of the follow up just the date" — the agent light form already
  collected the day only (V2 §3), with `followUpDueAt` defaulting the slot to
  09:00 Cairo; every other role still asked for a time and every surface
  printed one. (2) "make a little filter in top of the follow up column
  called today when you can just see today's follow ups". (3) "remove all the
  overdue section in the to do section and also remove the partners tasks
  from the to do".
- Decision:
  - **Date-only follow-ups, no schema change.** `FollowUp.dueAt` stays ONE
    UTC instant; every follow-up form (ByteForce panel/board, B-Systems
    role forms, prospect panel, portal group forms) loses its time input and
    sends no `time`; the server-side `followUpSchema.time` stays OPTIONAL —
    never required — so API callers and old clients keep working, and the
    absent slot defaults to 09:00 Cairo in `followUpDueAt` (the V2 §3
    convention, now universal). Existing rows keep their stored instants and
    simply RENDER date-only: board key datums (Next/Response), stage records
    (GroupHistory, hence lead detail + call sheet), the prospect card line,
    and the To-Do rows (`withTime: false` on the two follow-up kinds).
    MEETINGS ARE NOT TOUCHED — a meeting genuinely has a time; every meeting
    and meeting-reschedule time input and display keeps it. Review
    hardening: `followUpDueAt` re-anchors one hour forward when the combined
    instant slips off the posted Cairo date (an API-posted 00:xx on Egypt's
    spring-forward day — the wall-clock does not exist and the solver lands
    on the eve), mirroring `startOfCairoDay`; a follow-up always stays on
    the date the caller posted.
  - **The Today chip.** A small toggle chip ("Today · N") in the Following Up
    column head of BOTH lead boards — B-Systems and ByteForce alike, per the
    ADR-042 parity rule. Client-side over the already-loaded cards (the board
    payload gains `followUpDueAt` on Following Up cards): no query knob, no
    URL state, default OFF, and it composes with the server-side FilterPanel
    by construction (it narrows whatever the server sent). "Today" is the
    CAIRO calendar day (utcToCairo day-strings — the `sameCairoDay`
    definition, never a local-timezone Date comparison), sampled after
    mount and re-sampled on every press rather than at render, so the
    SSR'd boards cannot hydration-mismatch or go stale across Cairo
    midnight (review; the shared `useTodayFilter` hook owns this). The
    chip is a real
    <button> with `aria-pressed`; colors ride the column's stage vars
    (tokens only — no new tokens, so the ADR-057 three-scope law is
    untouched). The droppable stays the whole column, so a filtered column
    still accepts drops, and the count pill shows what is actually rendered.
    A pressed chip with zero matches while cards are merely hidden says
    "No follow-ups due today" (new key, real Arabic), not the empty-column
    line (review).
    The PROSPECT board gets NO chip: since ADR-059 it has no follow-up
    column to put one on (follow-ups are records from any active stage).
  - **Today-only To-Do.** `todoFor` no longer computes or returns an
    `overdue` list, and no longer emits the `prospect_follow_up` /
    `prospect_meeting` kinds at all — removed at the SERVICE so the
    projection is honest, not hidden in the view. `cairoDayWindow` stays.
    TodoBody renders a single Today section. The MONEY kinds are not partner
    tasks and STAY: statements and milestones keep their due-before-end-of-
    today semantics (`expected < end` of today), so a payment expected
    YESTERDAY still shows under Today — money must not silently vanish.
    Consequence, deliberate and by the founder's instruction: an overdue
    follow-up or meeting no longer appears on the To-Do at all (the board
    cards still show it). This supersedes the earlier remain-visible-until-
    completed principle for overdue items (Entry 041/ADR-041 era) and is
    flagged under "Needs founder confirmation" in PROGRESS Entry 056.
- Alternatives considered: requiring a DB migration to a date column for
  follow-ups (rejected: the instant keeps sorting/windowing trivial and old
  data untouched); making `time` invalid server-side (rejected: breaks API
  callers for zero gain); a server-side `?due=today` query for the chip
  (rejected: the founder asked for a little toggle on loaded cards — a
  round-trip filter is heavier and fights the drag board); keeping overdue
  follow-ups in the Today list instead of dropping them (rejected: he said
  "remove all the overdue section", and the boards still show the date; the
  money exception is kept precisely because statements/milestones are not
  what he pointed at); hiding prospect rows in TodoBody only (rejected: the
  service must not emit rows no page may show).
- Resolves: —
- Status: Accepted

## ADR-062 — 2026-08-23 — To-Do completion: a projection plus one small table, keyed to the record, day-scoped
- Context: founder items 2.2/2.3 — "The To-Do List should be properly
  connected to CRM activity... The task can be completed in two ways:
  1. Automatically through CRM movement... 2. Manually: by marking the task
  as completed", with his example (a Follow Up completing when the lead
  reaches Meeting Setting) and "Add a checkbox next to every task... Completed
  tasks should be visually distinguished and removed from the active task
  list... move to a completed/done tasks section." The To-Do was already a
  pure projection (ADR-041) reshaped to Today-only (ADR-061): the AUTO half
  mostly happened — a resolved task simply left the list — but it vanished
  without a trace, and no manual completion existed at all.
- Decision:
  - **Auto stays derived; only MANUAL becomes state.** One new table,
    `TodoDone`: four nullable UNIQUE cascade FKs (followUpId / meetingId /
    statementId / milestoneId — the FollowUp dual-parent house pattern;
    exactly one set, service invariant), `dueAt` snapshot, `completedById`
    (SetNull) + `completedByLabel` (the label-survives-deletion convention),
    `completedAt`. A bare polymorphic (kind, recordId) pair was ruled out by
    the schema's own cascade-planning law — a column with no relation is
    invisible to cascade planning. All four FKs cascade, so `deleteLead`'s
    hand-deleted statements/milestones and the Lead→FollowUp/Meeting cascades
    retire marks at the database, with no service code knowing.
  - **The identity IS the record id.** The founder's complaint dissolves by
    construction: follow-ups are append-only, so a new follow-up on the same
    lead is a new row, a new id, and an unchecked checkbox — nothing is keyed
    to the lead or to a rendered string. The ONE record edited in place
    (Meeting on reschedule) is covered by the `dueAt` snapshot rule: the
    projection honours a mark only while the snapshot equals the record's
    current due instant, so a rescheduled meeting resets to unchecked with
    zero hooks in the reschedule path.
  - **A manual mark is valid for the Cairo day it was made.** The projection
    counts marks with `completedAt` in today's window only. For lead kinds
    this is free (yesterday's task is off the list anyway — ADR-061); for the
    MONEY kinds it is load-bearing: a checked-but-still-pending statement or
    milestone returns to Today unchecked tomorrow, preserving ADR-061's
    money-never-vanishes asymmetry. Checking again on a later day refreshes
    the stamp (upsert), so the hide is always a same-day decision.
  - **The Done section derives, today only.** Below Today, rendered only when
    nonempty (the ADR-041 Overdue precedent): the manual marks plus every
    record that carries TODAY's date but is no longer live — labelled with
    what completed it (moved to {stage} / superseded / meeting outcome /
    paid / milestone completed; money auto-dones window on paidAt/completedAt
    today so yesterday's payment does not resurface). AUTO WINS over a stale
    manual mark: the CRM reason is the truer one, and an auto row must not
    offer a restore that cannot restore. Manual rows uncheck back to Today
    (delete the mark); auto rows render the checkbox disabled — reversing the
    CRM is a CRM action, not a To-Do action.
  - **Walls re-derived from the RECORD, never trusted from input.** Two thin
    routes over one service (`/api/b-systems/todo/done`,
    `/api/byteforce/todo/done` — brand from the ROUTE): lead kinds resolve
    the record's leadId (a prospect-parented record 404s outright — ADR-061)
    and pass `requireLeadAccess`; the money kinds are `requireBsAdmin` and
    exist only on the B-Systems route. The service additionally refuses any
    record that is not a live task in today's window (wrong stage,
    superseded, archived, resolved, wrong brand), so `TodoDone` rows stay
    meaningful.
  - **Uncheck is the reversal — no UndoEntry.** The checkbox is its own
    two-way switch (the comments.ts precedent for a lightweight
    self-reversing action outside the undo system); money moves keep their
    existing invalidation semantics untouched because manual completion never
    mutates the underlying record. No ActivityLog either: a To-Do mark is a
    personal day-list gesture, not a CRM event — the completer's name lives
    on the mark itself.
  - **UI**: a native checkbox FIRST in each row (clear of the ADR-055 admin
    action cluster at the row end; RTL-correct by flex order), in a new
    string-free shared client component on the MilestoneCheckbox pattern;
    done rows are struck through + muted with a small reason label. Zero new
    tokens (the three-scope law is untouched); new i18n keys appended with
    real Arabic, every existing EN string byte-identical.
- Alternatives considered: materialising auto-completions as rows (rejected:
  double bookkeeping against ADR-041's projection philosophy — the CRM already
  knows); keying the mark to the lead or the rendered row (rejected: the
  founder's exact complaint — completion must be per-task); a (kind, recordId)
  string pair without relations (rejected: invisible to cascade planning,
  ADR-049); resetting rescheduled meetings via hooks in the reschedule path
  (rejected: the dueAt snapshot does it declaratively in one place);
  permanent manual marks on money tasks (rejected: overrides the deliberate
  money-never-vanishes rule for ever); making manual completion undoable via
  UndoEntry (rejected: the uncheck IS the undo, and consuming undo rows for a
  checkbox gesture would retire real pending reverts).
- Review hardening (folded in before shipping, same ADR — the shape did not
  change, four edges did):
  - **Auth before the lookup.** These are the one route shape that must read a
    record to find the lead it hangs off, so `leadIdOfTodoRecord` was running
    *before* the first guard — an anonymous POST got 404 for a made-up id and
    401 for a real one, a record-existence oracle with no session. Both routes
    now call `requireUser()` first and hand the caller down: `requireLeadAccess`
    takes an optional already-authenticated user, and `assertRole` (the role
    check split out of `requireRole`) does the money kinds' admin gate without
    a second session round-trip. Anonymous is 401 either way, with a
    byte-identical message.
  - **A DELAYED meeting is a MOVED task, not a completed one** (SPEC §5.8 now
    says so). T-7 nulls the outcome in the same transaction as the new
    datetime, so the row simply leaves today's window and returns to Today on
    its new date; delayed to later the SAME day it never leaves. The
    `doneMeetingDelayed` label is kept anyway, because the state is reachable
    on the undo path (BUG-013) and falling through to "Meeting attended" would
    be a lie.
  - **The Done section states its day scope on the page** (`doneScope` —
    "Completed today"), not only in this ADR: the founder is the one person
    guaranteed to tick a statement and meet it again tomorrow.
  - **The checkbox survives a dead network.** A rejected `fetch` (offline,
    server restart mid-request) is not a non-ok response; it was escaping the
    handler and leaving `busy` true, so the row's control died until a reload.
    try/catch/finally: the message shows, the control re-enables, the click
    can be repeated.
  - **§13's wall clause is now backed by tests.** `todo-done-routes.integration.test.ts`
    drives the REAL route handlers against the real Postgres with only the
    session stubbed (`vi.mock` on `@/lib/auth/index`) — sales/agent/partner/
    byteforce_staff/admin scope, uncheck under the same wall, brand both
    directions, the money kinds' admin gate, the ADR-061 prospect 404, a
    deactivated account, and the anonymous 401.
- Interpretations flagged — Needs founder confirmation (PROGRESS Entry 057):
  (a) a follow-up DUE today whose lead moved stage on an EARLIER day still
  lists under today's Done (windowing is on the task's due date; deriving
  "when the move happened" would need history scans) — it reads as honest, but
  it is an interpretation, not his sentence; (b) a manual tick on a money task
  hides it for TODAY only; (c) a meeting delayed to another day leaves Today
  with no Done row (above) — the alternative, giving it a "Meeting delayed"
  Done row, would need the pre-reschedule instant snapshotted, i.e. a schema
  column, so it is deferred until he says he wants it.
- Resolves: —
- Status: Accepted

## ADR-063 — 2026-08-25 — The follow-up time comes back OPTIONAL; one flag says whether it was chosen
- Context: founder, verbatim — "let's get the time back for the follow up but
  it's not mandtory". This REFINES ADR-061 (three days old), it does not
  revert it: ADR-061 removed the time input from all four follow-up forms,
  made every follow-up render date-only, and defaulted the stored slot to
  09:00 Cairo. The day-only default stays the norm; the time becomes an
  available extra. The server never stopped accepting it — `followUpSchema.time`
  has been `.optional()` throughout — so this is a client and a DISPLAY
  problem, plus the one thing the data cannot express.
- Decision:
  - **The display problem, stated.** `FollowUp.dueAt` is ONE UTC instant, so a
    blank submission (09:00 Cairo by ADR-061's default) and a deliberate 09:00
    are byte-identical. Simply turning the clock back on everywhere would print
    "9:00 AM" on every follow-up recorded during the date-only window — a time
    nobody chose. No formatting rule can fix that; the information is not in
    the row.
  - **One marker: `FollowUp.dueTimeSet Boolean @default(false)`.** Set TRUE
    only when a time actually arrived on the wire (`followUpDueTimeSet` in
    groups.ts — `input.time !== undefined`, next door to `followUpDueAt` so the
    slot rule and the marker rule cannot drift). A BOOLEAN, not a nullable
    "HH:mm" string: `dueAt` must stay the single source of the instant, and a
    second copy of the wall clock is a second thing to keep in sync (and to get
    wrong across DST). Migration `20260825093000_follow_up_due_time_set`.
  - **Backfill, honest and stated: 09:00 Cairo means date-only.** Existing rows
    are marked time-set exactly when their stored instant is NOT 09:00 on the
    CAIRO wall clock (`("dueAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Cairo')::time
    <> TIME '09:00'`) — those are the pre-ADR-061 rows, written when every form
    REQUIRED a time, so the user really picked it and their times come back.
    Rows at exactly 09:00 Cairo stay date-only: every row created during the
    date-only window, plus **the one accepted FALSE NEGATIVE — someone who
    deliberately typed 09:00 before ADR-061 loses that clock.** The rule errs
    toward showing LESS (a date the user certainly meant) rather than inventing
    a time, and the alternative — reading history to find which form was live
    when each row was written — is a scan with no better answer. Flagged for
    founder confirmation in PROGRESS Entry 058.
    The rule is re-runnable by construction (`WHERE "dueTimeSet" = false`, and
    every row left false is at 09:00), and `ADD COLUMN IF NOT EXISTS` keeps the
    DDL replayable at boot (scripts/start.mjs retries `migrate deploy`).
  - **`importBackup` carries the same rule.** A backup exported before the
    marker holds FollowUp rows with no `dueTimeSet`; `createMany` would restore
    them at the default and silently flatten every legacy chosen time. So
    `backfillFollowUpDueTimeSet` runs inside the restore transaction — the same
    twin arrangement ADR-057/ADR-059 use for `normaliseProspectStages`, and a
    parity test runs both against identical fixtures and diffs the result.
  - **…but ONLY for a pre-marker payload — the twin is GATED, and the stage
    twin is not.** (Review finding, fixed before push.) The two twins are not
    symmetric. A retired stage key can never be a legitimate value, so
    `normaliseProspectStages` is safe to run blind. `dueTimeSet = false` very
    much can be legitimate, and `exportBackup` calls `findMany()` with no
    `select`, so a POST-marker export states `"dueTimeSet": false` EXPLICITLY on
    every date-only row. Running the backfill over those would hand a follow-up
    a clock nobody chose — the exact failure this ADR exists to prevent, arriving
    through the restore door. A PRE-marker export has no such key at all, so the
    payload itself distinguishes the two eras: `predatesFollowUpDueTimeSet(rows)`
    (`rows.some(r => !("dueTimeSet" in r))`) decides, and only then does the
    backfill run. Rejected: bumping `BACKUP_VERSION` to gate on the number —
    the version has never tracked the schema in this repo (the vault, the
    accounting tables and ADR-062's TodoDone all landed at version 1), and
    raising it would make every older deployment reject a newer file it can in
    fact read. Proved with a round-trip test, red first: a `dueTimeSet = false`
    row at 10:00 Cairo came back `true` before the gate and `false` after.
  - **A seeded instant must state its intent.** (Same review.) The rule the
    backfill rests on — `dueTimeSet = false` ⇒ 09:00 Cairo — is an INVARIANT of
    every write path, and `prisma/seed.ts` was the one place breaking it: four
    demo follow-ups authored at 10:00 / 11:00 / 12:00 / 13:00 Cairo with no
    marker at all. Three now carry `dueTimeSet: true` (they read as chosen
    hours), and the partner-referred lead's moved to 09:00 Cairo and stays
    unmarked — so the demo database carries one honest example of EACH shape,
    and no write path in the repo produces a row the backfill would have to
    guess about.
  - **The spring-forward hour-shift becomes VISIBLE, and is accepted.** (Same
    review.) `followUpDueAt`'s re-anchor nudges a posted 00:00–00:59 forward an
    hour on Egypt's spring-forward day, because that wall clock does not exist:
    on 2026-04-24 a posted 00:30 is stored — and now PRINTED — as 01:30. Under
    ADR-061 no clock was printed, so the nudge was invisible; it is the same
    instant either way. No behaviour change: there is no instant that both keeps
    the posted DAY and shows 00:30, and the day is what a follow-up is about.
    Proved over every 2026 transition — 45 date×time cases, 45 keep their day,
    and those three are the only clocks that move. Noted beside the nudge in
    groups.ts.
  - **The field is optional and LOOKS optional.** The time input returns to all
    four follow-up forms (internal LeadEventPanel, bsystems roleForms — light
    variants included, partners ProspectEventPanel, portal groupForms) with NO
    `required` attribute, beside the date in the same two-column grid the
    meeting forms already use. The label reuses the house's optional idiom
    ("Department (optional)", "Label (optional)") as a SUFFIX —
    `optionalLabel(locale, followUpTime)` in labels.ts — so the four
    `followUpTime` keys ADR-061 left unreferenced are re-referenced verbatim,
    English byte-identical, rather than duplicated into four near-copies. One
    new Msg, `optionalSuffix` ("(optional)" / "(اختياري)").
  - **Every follow-up display becomes conditional; meetings do not.**
    `formatCairo(dueAt, dueTimeSet)` replaces the flat `formatCairoDate` on the
    B-Systems board key datum (Next AND the negotiation Response datum), the
    ByteForce board key datum, the prospect card line, and `GroupHistory` (one
    line that feeds the lead detail, the prospect detail AND the call sheet).
    `todo.ts` `withTime` is now PER ROW (`f.dueTimeSet`) on both the Today and
    the Done follow-up rows instead of the ADR-061 constant `false`. Meetings
    keep `withTime: true` and their required time inputs, untouched — a meeting
    genuinely has a time.
  - **The Cairo calendar day is untouched.** A time is a detail OF the day: the
    Today chip, `cairoDayWindow`, and the To-Do windows all still key on the
    Cairo day-string, and `followUpDueAt`'s spring-forward re-anchor still keeps
    a posted time on its posted date. Pinned at 23:30/23:45 and at 00:30 on
    Egypt's transition day, in both the integration and the e2e suites.
- Alternatives considered: a nullable `dueTime` "HH:mm" column (rejected: two
  sources for one wall clock — `dueAt` would still be the instant everything
  sorts and windows by, and the copy would drift across DST); inferring
  "chosen" from `dueAt` at RENDER time instead of storing a flag (rejected:
  that is the backfill's false negative made permanent — every future
  deliberate 09:00 would print as a date, for ever); making the time REQUIRED
  again (rejected: he said "not mandtory"); dropping the marker and printing
  the clock on everything (rejected: it invents a 9:00 AM on every historic
  row — the exact thing ADR-061 was asked to remove); a separate
  "date-only" checkbox in the form (rejected: an empty box already says it).
- Resolves: refines ADR-061 (display half); ADR-061's server default and DST
  re-anchor stand unchanged.
- Status: Accepted

## ADR-064 — 2026-08-25 — Meeting Setting is a diary: soonest first, with the Today chip; "didn't answer" becomes a tally
- Context: two founder requests, verbatim.
  1. "the column of meeting setting should be in time order always in order of
     these meetings taking place and also add the today filter on top"
  2. "make the didn't answer button a counter so we can know how many times we
     tried"
  Both are about a board card telling the truth at a glance: one column was
  ordered by the wrong clock, and one marker recorded THAT something happened
  without recording HOW OFTEN.
- Decision:
  - **The Meeting Setting column sorts by WHEN THE MEETING IS, always.** Every
    board column is `updatedAt desc` — right for a queue of work, wrong for a
    column of appointments. That one column now runs soonest-first, on all
    three boards (ByteForce, B-Systems, and the Partners & Agents board, whose
    unified pipeline has a `meeting_setting` stage since ADR-059). "Always"
    means it is a property of the column, not a toggle: there is no control to
    turn it off, because a diary out of order is not a feature.
  - **Where: server-side, in one pure function.** `orderMeetingColumn(cards,
    meetingStage)` in `src/lib/board-order.ts`, called by the three server
    components that BUILD the card lists, so a phone receives the board already
    ordered. It is deliberately NOT a second Prisma `orderBy`: the instant lives
    on a child row (`Meeting.datetime`, latest record wins) and only for cards
    in one stage, which no single relational sort expresses without re-ordering
    the other five columns. It sorts the meeting cards AMONG THEMSELVES and puts
    them back in the slots they already occupied, so every other column keeps
    its `updatedAt desc` byte for byte — pinned by a unit test that checks the
    untouched cards are still at their original indices.
  - **A card with no meeting datetime sorts LAST, and never vanishes.**
    "Meeting not arranged" is a real, common state of that column, and those
    cards are the ones still owing a decision — they belong under the diary, not
    scattered through it. Several of them keep their incoming order (the sort is
    stable, so the fallback is still `updatedAt desc`), and an unparseable
    instant is treated as "no datetime" rather than being allowed to poison the
    comparator with NaN (`Infinity - Infinity`; the comparator branches instead
    of subtracting).
  - **The sort key is the datum the card SHOWS.** `meetingAt` is computed by the
    same expression each board's `keyDatum` already uses — the latest meeting
    record's `datetime`, only while the card sits in that column — so the eye can
    verify the order against the line it reads. Neither the key datum nor the
    sort key consults `arranged` — both ask only whether a datetime is there —
    so a record with NO datetime sinks and every record WITH one is placed by
    its time. **Correction (review).** An earlier draft of this bullet said that
    rule "includes the `arranged = false` + datetime 'proposed slot' (V2 §3)".
    The shape is real in the schema and both expressions handle it, but no write
    path in the app can currently produce it: `persistGroup` stores
    `datetime: payload.data.arranged && date && time ? … : null`, so an
    unarranged meeting is always stored with a null datetime even when the agent
    typed a slot (the typed slot reaches the admin notification from the
    payload, never the row). Every card in the diary today is therefore an
    ARRANGED meeting, and unarranged ones sink. Persisting the proposed slot was
    considered and NOT done here: it would make the card print "Meeting: Oct 5,
    14:00" for a time nobody has agreed to and order the founder's diary by it,
    which is a pipeline behaviour change needing its own ADR and a founder
    answer, not a side effect of a sort.
  - **The Today chip is REUSED, not forked.** ADR-061's `TodayChip` +
    `useTodayFilter` (same component, same count, same `aria-pressed` button,
    same client-side Cairo-day sampling after mount, same "a filtered column
    still accepts drops") now rides five column heads instead of two. The hook
    was generalised by ONE parameter: it took `(leads, enabled)` and read
    `followUpDueAt` itself; it now takes `(items, at)`, where `at` is the
    instant accessor and `null` means "no chip on this column". Accessors are
    module-level consts on each board, because `at` is a memo dependency.
  - **The prospect board gains a chip for the first time.** ADR-061 wrote "the
    prospect board gets no chip: since ADR-059 it has no follow-up column to put
    one on" — an ABSENCE of a column, never a decision that the founder wanted
    less there. It has a meeting column, so it gets the meeting chip, with the
    same shared component and the shared `dict/crm` strings (the same precedent
    the drag-grip label already set: shared board strings are not duplicated
    into `dict/partners`).
  - **One new string, not a reused wrong one:** `noTodayMeetings` ("No meetings
    today" / "لا توجد اجتماعات اليوم"). The filtered empty state must not say
    "No follow-ups due today" in a column that holds no follow-ups.
  - **"Didn't answer" becomes a TALLY: `Lead.noAnswerCount Int @default(0)`.**
    Migration `20260825204500_lead_no_answer_count`, `ADD COLUMN IF NOT EXISTS`
    so it replays at boot (scripts/start.mjs retries `migrate deploy`). Backfill:
    an existing flagged lead starts at **1**, an unflagged one at 0 — once is all
    history can honestly claim, because the old column recorded that it happened,
    never how often. The backfill is guarded `WHERE "noAnswer" = true AND
    "noAnswerCount" = 0`, so a replay matches nothing and can never reset a lead
    that has since counted higher. Proved on a throwaway database: 2 flagged +
    1 unflagged in, 2 rows at count 1 + 1 row at count 0 out; a row manually set
    to 4 survived a second run of the same SQL unchanged.
  - **`noAnswer` is KEPT, and maintained as `noAnswerCount > 0`.** Dropping it
    was rejected outright: `exportBackup`/`importBackup` recreate rows verbatim,
    so removing a column breaks restoring every backup file taken before today —
    and the flag is read by the card badge, the detail headers, the call sheet,
    RBAC tests and any `where: { noAnswer: … }` query. The two fields are written
    together in every path, and that invariant is asserted on EVERY transition in
    the integration suite (a helper reads the row and fails unless `noAnswer ===
    count > 0`).
  - **…which means the RESTORE path needs the migration's twin, and this one is
    UN-GATED.** A backup exported before today holds Lead rows with no
    `noAnswerCount`; `createMany` gives them the column default while `noAnswer`
    is true, and a flagged card with a zero tally wears no marker at all — the
    founder's "we tried" would vanish on the way back in. So
    `backfillNoAnswerCount(tx)` runs inside `importBackup`'s transaction, the
    third such twin after ADR-057/059's stage normalisation and ADR-063's
    `dueTimeSet`. Unlike ADR-063's it needs no era gate: `flagged + 0` is not a
    state any write path can produce, so on a modern payload it matches nothing
    — the same reasoning that lets the stage normalisation run blind. Proved
    both ways: a pre-tally payload restores flagged-at-1, a post-tally payload
    carrying 5 restores at 5.
  - **Pressing "Didn't answer" is no longer idempotent — that IS the feature.**
    `setNoAnswer(brand, id, true, actor)` always increments; the early-return now
    guards only the clear-a-clear-marker case, which keeps ADR-039's "clearing an
    already-clear flag writes no third row". The wire is unchanged
    (`{ value: boolean }`, Zod-parsed server-side): `true` = one more attempt,
    `false` = the Answered press, which resets to 0.
  - **The board card now offers BOTH buttons.** It used to be ONE button that
    flipped its label, which made a second attempt unrecordable — the counter
    would have been unreachable past 1. "Didn't answer" is now always offered on
    an active card, and "Answered — clear flag" appears beside it once there is a
    tally to clear.
  - **ADR-039's auto-clear survives, and takes the tally with it.** Any stage
    move still clears the marker ("any move = contact made"); the count goes to 0
    with it, because the story moved on and the next attempt count starts fresh.
  - **Undo restores the PREVIOUS COUNT exactly, not merely the boolean.** The
    `lead_no_answer` payload carries `{ noAnswer, noAnswerCount }` as they were
    (never a value derived from the incoming `value`), read from INSIDE the
    write's transaction (see the review adjudication below), and
    `StageEventSnapshot`
    gains `noAnswerCount`, so undoing the 4th attempt leaves 3 and undoing an
    Answered press gives the number back. Entries written BEFORE this ADR carry
    only the boolean — the undo window is minutes, but a deploy can land inside
    one — so `noAnswerCountOf(count, noAnswer)` revives a missing or malformed
    count as the honest minimum (flagged means 1, clear means 0).
  - **The badge reads as attempts, and stays compact.** One `NoAnswerBadge`
    component for all five places the marker shows (both boards' cards, both lead
    details, the call sheet), so the number cannot disagree with itself. One
    attempt renders the same two words as always ("No answer" / "لم يرد") — a
    bare "· 1" is noise, and the badge being there IS the one attempt, which also
    keeps the existing English string byte-identical for the e2e that asserts it.
    From 2 up it renders "No answer · 3" in the Today chip's own `label · n`
    shape, already proved to read correctly right-to-left. The unambiguous
    sentence rides `title` + `aria-label`: "Tried once" / "Tried 3 times", and in
    Arabic "محاولة واحدة" / "عدد المحاولات: 3" — phrased count-agnostically on
    purpose, because "11 مرات" is not grammatical Arabic while "عدد المحاولات: 11"
    is. No new CSS: `.badge--noanswer` is unchanged, so nothing new to keep in
    three token scopes.
  - **Prospects get no equivalent.** `services/partners.ts` states that prospects
    carry no lead-style flag; the partnership pipeline has a `didnt_answer`
    STAGE, which is a different mechanism. This request is about leads.
- **Review adjudication (ship gate).** Seven findings were raised against these
  two commits; two pairs were the same defect twice, so five distinct ones. All
  five were verified against the code and schema and all five were FIXED — none
  needed refuting.
  - **(medium, ×2) The tally was a read-modify-write straddling the transaction
    boundary.** `setNoAnswer` read the row through `getLead` (outside the tx),
    computed `lead.noAnswerCount + 1`, then wrote that ABSOLUTE number inside
    the tx. Under READ COMMITTED two overlapping presses both read 2 and both
    wrote 3: two tries made, one recorded — precisely the number the founder
    asked the card to keep. The board's `busy` flag is per-component and
    serialises nothing across a second tab, a phone, or a second rep on a shared
    B-Systems board. Worse, the loser's undo entry snapshotted the count it had
    already lost while its `fingerprint` still matched the row it wrote, so the
    undo was ACCEPTED and rolled the tally further back than the press being
    undone. Fixed by making the write atomic — `noAnswerCount: value ?
    { increment: 1 } : 0`, i.e. `SET "noAnswerCount" = "noAnswerCount" + 1`, so
    the second press blocks on the row lock and counts from the committed value
    — and by taking the undo payload from inside the transaction: the counting
    press derives it from the row the update RETURNED (`fresh.noAnswerCount - 1`,
    with the flag following the number as everywhere else), and the Answered
    press, which resets to an absolute 0, from a read taken inside the tx before
    it. Two new integration cases press CONCURRENTLY against the real embedded
    Postgres: six racing presses must leave six attempts and six activity rows,
    and four racing presses must between them record priors 0/1/2/3 — asserted
    as a set, because the landing order is not deterministic but "every press
    names the number it truly replaced" is.
  - **(low) The ADR's own justification for the sort key cited a row no write
    path can produce.** Corrected in place above: `persistGroup` nulls the
    datetime whenever `arranged` is false, so the `arranged = false` + datetime
    "proposed slot" is real in the schema and handled by both the key datum and
    the sort key, but unreachable today. Persisting it was considered and NOT
    done — it would print a time nobody agreed to and order the founder's diary
    by it, which needs its own ADR and a founder answer.
  - **(low) `aria-label` on a bare `<span>` is prohibited by ARIA.** The badge's
    "Tried 3 times" sentence rode `title` + `aria-label` on an unroled `<span>`,
    which maps to `role=generic`, where ARIA 1.2 forbids a name — conforming
    assistive tech dropped it, so only the hover half of the documented contract
    worked. Fixed with `role="img"`, the standard role for a compound badge read
    as one thing; the e2e attribute assertions are unaffected.
  - **(low) A default drop into Meeting Setting vanished behind its own new
    Today chip.** The drop form defaults to "not arranged", an unarranged
    meeting stores no datetime, and the chip keeps only cards whose instant is
    today — so with the chip pressed the freshly dropped card rendered NOWHERE,
    and near-certainly, since it is the default rather than a choice. Fixed by
    releasing the filter when a card LANDS in that column: `useTodayFilter`
    takes a `landedHere` counter (0 = no drops, so boards that pass nothing keep
    the old behaviour) and each board bumps it for the destination stage on a
    successful commit. Applied to all three boards, which also retires ADR-061's
    latent version of the same papercut on Following Up.
  - **(low, ×2) The column height floor's measured constant went stale.** The
    comment sized `--bcard-h-max` against a card with "the meta row's two
    buttons"; a flagged card now carries three and a widened badge. RE-MEASURED
    in Chromium on the shipped CSS at the 218px six-column width: the richest
    unflagged card is 195.4px and the same card flagged is 235.5px — the badge
    wraps the chips row and the third button wraps the meta row, ~+40px, well
    beyond the ~16px a third button alone would cost. `--bcard-h-max` goes
    204px → **220px** (floor 429 → 461px), which covers every flagged card
    measured and is also the MOST the floor may take: 461px still sits under
    62vh on the founder's 1440x760 monitor (471px), so his column does not move
    — the whole point of the documented band. The four-way exotic stack (2-line
    name AND a company AND a tally AND a long meeting datum) still beats it,
    exactly as a freakishly long key datum always beat 204px; the comment says
    so with the real numbers. The e2e A6 fixture now FLAGS its last lead, so the
    live oracle is taken from the tallest card a rep can actually produce
    (measured 195.3px, two of which fit the new floor) instead of a card shape
    the board no longer shows.
- Alternatives considered: a client-side sort inside the board component
  (rejected: the card list is built server-side, and the client would then own an
  ordering rule the server contradicts); a `Lead.nextMeetingAt` denormalised
  column kept in sync by the meeting writes (rejected: a second source for a
  child row's field, for a sort over at most a screenful of cards); hiding
  datetime-less cards while the column is sorted (rejected: a card must never
  disappear from its own column); showing "· 1" on a single attempt (rejected:
  one attempt should not read as a clumsy 1); DROPPING `noAnswer` for the count
  alone (rejected: the backup/restore path recreates rows verbatim and every
  existing reader keys on the flag); incrementing on a dedicated
  `/no-answer/increment` route (rejected: the existing `{ value: boolean }` route
  already says "one more" vs "reset", and a new route would leave two ways to
  write one field); a separate Arabic plural form per count band (rejected: the
  count-agnostic phrasing is correct for every n, and plural rules belong in a
  real ICU layer, not in four hand-written keys).
- Resolves: extends ADR-061 (the chip, generalised) and ADR-039 (the marker,
  counted); ADR-039's auto-clear and idempotent-clear both stand.
- Status: Accepted

## ADR-065 — 2026-08-25 — An unread notification wears a POSITIVE mark; the installed app receives real web push, feature-flagged off until the host has keys
- Context: two founder requests, verbatim.
  1. "make a distict mark or a color for the un opened notifications"
  2. "also I want the website to sent actual notification so I installed the
     website as an app on my phone I want it to shoot me actual notifications"
  Both are about the bell finally being worth looking at: one about telling new
  from seen at a glance, one about not having to look at all. ADR-060 shipped
  the web manifest three days ago (`display: standalone`, the official
  B-Systems icons) and the founder has already saved the site to his home
  screen — which is the exact precondition iOS requires before it will deliver
  a web push at all.

### 1. The unread mark is a MARK, not the absence of a dimming
- **The defect, stated plainly.** `NotificationsBell` signalled read-ness with a
  single Tailwind `opacity-60` on READ rows. An absence only reads against a
  present neighbour: with every row unread — the common case for someone who
  has been away — the menu carried no signal at all, and the founder's own
  words ("make a distict mark") say he was reading it as one undifferentiated
  list.
- **Decision: four cues, none of which is colour alone.** An unread row now
  carries a tinted well (`--color-primary-tint`), a 3px bar down its LOGICAL
  inline start (`--color-accent`), a dot in that same accent, and a title at
  weight 700 instead of 500. Read rows keep the existing dimming, so the two
  states sit in one menu and are told apart without comparison.
- **The mark carries the WORD "Unread"** — `role="img"` + `aria-label` + `title`
  on the dot, the ADR-064 `NoAnswerBadge` precedent (a bare `<span>` maps to
  `role=generic`, where ARIA 1.2 prohibits a name, so conforming assistive tech
  drops it). Colour is never the only channel, and the e2e asserts the word
  rather than a computed colour.
- **NO NEW TOKEN, on purpose.** ADR-057's three-scope law has been broken twice
  in this repo's history, and the cheapest way not to break it a third time is
  not to need it. `--color-accent` is the SAME accent the bell's count badge
  already wears, so the "2" on the bell and the two marked rows beneath it read
  as one statement — ByteForce orange, B-Systems Signal Pink used exactly as
  the brand's 12% cue and never as a canvas. The hover state deepens the tint
  through `color-mix()` over two existing tokens rather than introducing a
  third: a plain `--color-surface` hover would have REMOVED the mark precisely
  while the pointer was on it.
- **The transparent bar is on every row.** `border-inline-start: 3px solid
  transparent` sits on read and unread alike, so marking a row costs no width
  and the text never shifts; `inline-start` puts the bar on the right in Arabic
  with no second rule, which the e2e asserts by reading the computed
  `border-right-width` under RTL.
- **`<p>` inside `<button>` became `<span>` while we were there** — phrasing
  content is what a button's content model allows, and the previous markup was
  invalid HTML. The visual result is byte-identical (`.bell-item-title` is
  `500 14px/20px`, which is exactly what `text-sm font-medium` was).

### 2. Real notifications = web push, a service worker, and VAPID
- **Decision: the standard web stack, nothing bespoke.** A `PushSubscription`
  table, a service worker at the origin root, VAPID keys held by the host, and
  a send hooked into the notification write. No third-party notification
  service, no native app, no polling daemon.
- **`web-push`, not hand-rolled crypto.** A web push is not an HTTP POST: the
  payload must be encrypted per RFC 8291 (ECDH on P-256 into HKDF into
  AES-128-GCM, `aes128gcm` content encoding) and the request signed per RFC
  8292 (an ES256 JWT). All of that is expressible with Node's WebCrypto — and
  all of it fails SILENTLY when subtly wrong: the push service returns 201 and
  the phone simply never buzzes. Nothing in CI can catch that, because CI has no
  push service and no phone. Hand-rolling was seriously considered and rejected
  on exactly that asymmetry. The dependency is imported DYNAMICALLY, from inside
  a configured send only, so it can never be traced into a client bundle and a
  missing module degrades to "no push" rather than a boot failure. Verified: the
  built client bundle contains zero occurrences of `web-push`, `vapidDetails`,
  `VAPID_PUBLIC_KEY` or `VAPID_PRIVATE_KEY`.
- **ONE central write, so no type can be missed.** There were THREE places a
  `Notification` row was created — `notifyAdmins`, `notifyUser`, and a
  `tx.notification.create` of its own inside `addLeadComment`'s mention loop.
  The brief assumed one; it was not one. All three now funnel through a private
  `writeNotification(client, input)` in `services/notifications.ts`, which is
  where `schedulePush` is called. `notifyUser` widened to carry `mention`, so
  the lead-chat path — which would otherwise have been the ONE type that never
  reached a phone — inherits the hook, and every FUTURE type gets it with no
  per-callsite work and nothing to remember. An integration test drives all six
  live types and asserts six rows and six pushes, each to the right device.
- **The push wall IS the bell's wall, by construction.** `pushRecipientsFor` is
  deliberately the same predicate `listNotifications` uses: an addressed row
  goes to that one account; a `userId: null` row is the admin broadcast and
  reaches B-Systems ADMINS only. Deactivated and unapproved accounts are
  excluded for the same reason `requireUser` refuses them — they cannot open the
  app, so they must not be told what is in it. A deleted account's devices
  cascade away with it.
- **THE PRIVACY RULE: a push carries the notification's own title and body and
  NOTHING else.** Those two strings are exactly what `listNotifications` already
  hands that same recipient. Nothing is looked up and added — no lead field, no
  money, no counterparty detail. The only computed value is a URL, which is a
  route and not data. A unit test asserts the payload has exactly four keys
  (`title`, `body`, `url`, `tag`) and that the recipient's user id never appears
  in the serialised payload.
- **Where a tap lands.** A `Notification` row does not record which APP it
  belongs to (the two bells solve that with a `leadPathBase` prop), so the brand
  comes from the LEAD when there is one. Without a lead the type is exact: a
  `mention` with a null `leadId` is a ByteForce lead BY CONSTRUCTION
  (`comments.ts` nulls the id only for that brand, precisely so a dual-role
  user's other bell cannot deep-link into the wrong app), `registration` is the
  Registrations screen, and anything else is a B-Systems broadcast whose lead
  has since been deleted — its app landing is the honest answer, never a link
  that will 404. `deepLinkFor` is pure and unit-tested, including the invariant
  that it only ever returns a relative in-app path.
- **One device, one row, keyed on the ENDPOINT.** The endpoint is the device's
  address at its push service and is unique across the world, so re-subscribing
  the same device refreshes its row rather than minting a second — and the
  unique constraint carries the ownership rule for free: a device that signs
  into a DIFFERENT account re-points to whoever is signed in now, so the
  previous account can never keep pushing to a phone it no longer holds. One
  person keeps as many devices as they sign in on; each is its own switch.
- **Pruning is on the push service's word, not a guess.** 404/410 is the only
  signal that a subscription is gone (uninstalled, wiped, expired), and only
  that raises `PushSubscriptionGone` and deletes the row. Every other failure —
  a 500, a timeout, a bad day at a push service — leaves the device registered,
  because a crash is not a goodbye. Both halves are integration-tested.
- **Nothing secret is in the database.** `p256dh` and `auth` are the BROWSER's
  public subscription material, useless without the endpoint they belong to. The
  server's VAPID private key is read from the environment on every send and is
  never written to a row, a log line or a backup.

### 3. The public key is read at RUNTIME. NEXT_PUBLIC was rejected outright
- **Why it had to be.** Production shape: the app is built INSIDE the container
  at deploy time, and the founder sets environment variables on the host. A
  `NEXT_PUBLIC_VAPID_PUBLIC_KEY` is INLINED into the client bundle at build
  time — which happens before he can set anything — so it would be baked as the
  empty string for ever and only a fresh build could ever change it. The Next.js
  PWA guide itself uses `NEXT_PUBLIC_`; for this deployment shape that guide is
  wrong.
- **Decision: `GET /api/push/public-key`,** brand-agnostic and session-gated
  (the `/api/undo` precedent), `force-dynamic`, `Cache-Control: no-store`. The
  browser asks when the bell menu opens; the service worker asks again when it
  has to re-subscribe itself after a browser-side rotation. The founder sets two
  variables, restarts, and it is live — no rebuild.
- **`key: null` is the honest "not configured" answer,** and the control simply
  does not render. It is ALSO the answer while an admin is impersonating
  somebody (see below), because the correct UI outcome is identical.
- The value is public by definition — every subscribed browser holds it. The
  session gate is house style, not secrecy.

### 4. FEATURE-FLAGGED, and the inert path is what actually ships
- **The rule: with no VAPID keys configured, the app is byte for byte what it
  was before this feature existed.** That is not an optimisation; it is the
  property that makes this safe to deploy to a host where nobody has set
  anything yet, which is exactly what production is the moment this lands.
- `pushConfigured()` reads `process.env` at CALL TIME. `schedulePush` returns on
  its first line before it reads a row, opens a connection or creates a promise.
  `deliverNotificationPush` checks again for callers that reach it directly.
  `PushToggle` renders `null` and makes no further request.
- **The service worker is registered ONLY on the press of the enable button.**
  Not on page load, not on mount. With no keys there is no button, so no service
  worker is ever installed at all — the strongest available form of "unchanged",
  and the e2e asserts it by reading `navigator.serviceWorker.getRegistrations()`
  and requiring it to be empty after browsing both apps. Registering eagerly was
  considered and rejected: an always-installed worker is a permanent new failure
  surface for a feature nobody has switched on.
- **The service worker caches NOTHING and has no `fetch` handler,** by design
  and asserted by the e2e reading its source. This app deploys from `main`
  several times a day; a caching worker is how a deploy gets stranded behind a
  stale bundle. It handles `push`, `notificationclick` and
  `pushsubscriptionchange`, and that is the whole file.
- The `subscribe` route deliberately does NOT check the flag: it is a device
  registry, and a browser cannot produce a subscription at all without an
  `applicationServerKey`, which it only has when the keys ARE configured. One
  fewer branch to get wrong.

### 5. The permission flow respects the platform, and says only true things
- **Asking happens on a real user gesture,** and `Notification.requestPermission()`
  is the FIRST statement after the click — every `await` in that handler comes
  after it, because iOS refuses a request it cannot attribute to a gesture.
- **Where: the foot of the bell menu.** There is no per-account settings page
  for an admin (`/b-systems/profile` exists for agents and partners only), and
  the bell is the one place every role that HAS notifications can reach on a
  phone without navigating. It rides both bells, so ByteForce staff get it too.
  It is sticky at the foot of a scrolling list, and it renders only when the menu
  is open — a closed bell makes no request, so no screen gains a poll.
- **Three honest states, plus two platform truths.** Not enabled (a pressable
  offer) · enabled on this device (with a Turn off) · blocked by the browser
  (which no button can undo, so it names the settings instead of offering one) ·
  an iPhone that is NOT a home-screen install (iOS delivers web push only there
  and exposes no `PushManager` in a tab, so it names the one step that would fix
  it rather than offering a button that could only ever fail) · anything else
  unsupported (render nothing, like the unconfigured case). The first three are
  e2e-driven with the key stubbed at the network edge, since no CI browser can
  hold a real push subscription.
- **iOS, concretely, so nobody is surprised.** iOS/iPadOS 16.4+; the site must be
  added to the Home Screen and OPENED FROM THERE; the manifest must declare
  `display: standalone` (ADR-060 does); permission must be granted from inside
  that installed app, per device. Safari in a tab on iOS will never deliver one,
  and no code in this repo can change that.
- **IMPERSONATION IS REFUSED, server-side.** `requireUser()` returns the person
  being acted AS, so an admin who pressed the button while impersonating would
  have attached their own phone to that person's account and started receiving
  that person's notifications — the one real leak this feature could produce.
  The subscribe route throws 403 on `impersonatorId`, and the public-key route
  returns `null` so the offer is not even made.

### 5b. Review adjudication (self-review + brand audit, before the gate)
Six findings were raised against the two commits. All six were verified against
the code and the rendered page, and all six were FIXED — none needed refuting.
- **(medium) The unread tint pushed the row's BODY text under WCAG AA.** The
  brand audit measured `--color-muted` on the B-Systems tint at **4.17:1** —
  under the 4.5:1 bar for 12.5px text — and **3.30:1** once the hover deepens
  it; ByteForce was a marginal 4.56:1 / 3.62:1. The regression landed on exactly
  the rows the feature exists to draw the eye to. Fixed with
  `.bell-item[data-unread="true"] .feed-text { color: var(--color-ink-soft) }` —
  a token that exists in all three scopes, at a selector specificity of (0,3,0)
  that also settles the cascade against the `text-brand-muted` utility on the
  same element. Turned into a permanent guard rather than a one-off measurement:
  `e2e/notifications.spec.ts` now computes the WCAG ratio from the LIVE painted
  colours and requires ≥ 4.5:1 for the title and the body, in BOTH brands.
- **(medium, self-review) A rotated keypair would have produced a LYING UI.** A
  `PushSubscription` is welded to the `applicationServerKey` it was created
  with. Had the pair on the host ever been rotated, the old subscription would
  still look healthy to the browser, every send against it would be refused with
  a 403 (not the 404/410 that prunes), and the control would have cheerfully
  read "Phone notifications are on" while the phone stayed silent for ever —
  precisely the dishonest state §5 forbids. Fixed by comparing the stored
  subscription's key against the server's current one (`boundToKey`): a mismatch
  reads as OFF at mount, and pressing enable unsubscribes and re-subscribes. The
  comparison's failure mode is deliberately benign — if it cannot read the key
  it answers "no", and the caller then does exactly what a first-time enable
  does.
- **(low) `.bell-item:hover` was invisible in B-Systems.** It hovered to
  `--color-surface`, which is Paper `#FAFAFD` against the menu's `#FFFFFF` card
  — a 5/255 delta, visible in ByteForce and imperceptible in B-Systems. Fixed by
  deepening the card with the same `color-mix()` the unread hover uses, so both
  hovers actually read.
- **(low) The read-row dimming was carried forward at a legibility cost it no
  longer earns.** `opacity: .6` composited the muted body line to ≈2.4:1. The
  dimming used to BE the read/unread signal; four positive cues carry that now,
  so it only has to soften a row it no longer has to distinguish. Raised to
  `.75` — in the very rule this change was rewriting, which is the moment to do
  it or never.
- **(low) The bell-foot buttons forked the button primitives.** `.bell-foot-btn`
  and `--go` reproduced `.btn-ghost` and `.btn-primary` token for token, down to
  the identical hover `color-mix`, so a future change to the primitives would
  have missed the bell foot entirely. Replaced with `btn-primary btn--sm` /
  `btn-ghost btn--sm` and the duplicate rules deleted; the foot also inherits
  the shared transition and `:active` feedback for free.
- **(low, self-review) The `web-push` ESM interop was betting on one shape.**
  `(await import("web-push")).default` is right under Node's ESM interop —
  verified directly: `default.sendNotification` is a function while the
  namespace's is `undefined` — but some bundlers hand back the namespace
  instead, and this is the one path CI can never exercise (no push service, no
  phone). It now accepts BOTH shapes rather than betting on one.
- **And one gap the audit found in the GUARDS rather than the code.**
  `brand-tokens.test.ts` enforced the identical semantic set between the two
  BRAND files only; `neutral.css` was machine-checked for the stage tokens and
  the accounting pair and trusted for everything else — a latent third instance
  of the exact failure ADR-057 exists for. The three scopes are identical today
  (90 tokens each, verified); a new case now keeps them that way. Note for
  whoever writes the next one: `neutral.css` declares stage tokens several to a
  line, so the ADR-019 pair-check's `^\s*` anchor sees only the first of each —
  a probe written that way reported 33 phantom omissions before the anchor was
  dropped.

### 6. Accepted tradeoffs, named
- **A push is fired and forgotten, and two of the three write paths are inside a
  transaction.** Holding a transaction open across a network round-trip to a
  push service would put someone else's outage on this app's connection pool, so
  `schedulePush` is deliberately not awaited. The cost: if such a transaction
  later rolls back, a phone may buzz for something that did not happen, while
  the bell — the record — correctly shows nothing. A short deferral plus an
  existence check was considered and rejected: it converts a rare phantom into a
  routine LOST notification whenever a commit takes longer than the delay. Push
  is the courtesy; the row is the truth.
- **No restore twin, and that is a decision rather than an oversight.**
  `PushSubscription` is added to `backup.ts`'s `MODELS` (after `user`, its only
  parent, with deletes running reversed) and to `src/tests/db-reset.ts`. It needs
  none of ADR-057/063/064's backfill twins: it is a brand-new table with no
  legacy shape to repair, and a backup taken before today simply has no
  `pushSubscription` key, which the existing `?? []` missing-table rule already
  handles — the same path ADR-062's `todoDone` took. The round-trip is asserted
  in `backup.integration.test.ts`, because the failure this table CAN have is
  falling out of `MODELS` entirely, which is exactly what happened to `undoEntry`
  once (INTEGRATION-PLAN §3).
- **The migration is hand-written with `IF NOT EXISTS` guards** (and a
  `pg_constraint` lookup for the foreign key, which Postgres gives no
  `IF NOT EXISTS` for), the house rule since ADR-064: `scripts/start.mjs` retries
  `migrate deploy` at boot, so a half-applied deploy must be replayable. Proved
  on a THROWAWAY cluster: deploy from empty (17 migrations), then again (no
  pending), then the file replayed by hand twice more with the data intact; the
  unique endpoint refused a duplicate with SQLSTATE 23505 and deleting a user
  cascaded their device away.
- **One `next.config.ts` header, scoped to `/sw.js` alone:** `Cache-Control:
  no-cache, no-store, must-revalidate`. Cloudflare caches `.js` by extension
  unless the origin says otherwise, and a stale service worker at an edge
  outlives the deploy that fixed it. `updateViaCache: "none"` at registration
  covers the browser's own cache; this covers the proxy in front of it. No other
  route's headers change.
- **`src/proxy.ts` needed no change** — its matcher is `/byteforce`,
  `/b-systems`, `/portal`, `/accounting`, `/vault`, so neither `/sw.js` nor
  `/manifest.webmanifest` nor `/api/push/*` was ever gated behind a sign-in
  redirect. Verified rather than assumed.
- Alternatives considered and rejected: a bundler-emitted service worker under
  `/_next/static` (needs a `Service-Worker-Allowed` header to reach root scope —
  `public/sw.js` gets it for free); a `NEXT_PUBLIC_` public key (baked at build,
  before the founder can set anything); a dedicated settings page for the toggle
  (most roles have none, and a phone user should not have to find it); a per-lead
  notification `tag` so repeats collapse (rejected — every row is a distinct
  thing he asked to be told; the tag is the notification id, which buys
  redelivery-dedup instead); refusing `subscribe` when unconfigured (unreachable,
  and a branch that can only be wrong); a green "on" tick (the founder's R4
  no-green ruling stands — the tick is the brand accent).
- Resolves: extends V2 §10 (in-app notifications) and ADR-060 (the manifest,
  which is what makes an iOS install — and therefore iOS push — possible).
- Status: Accepted

## ADR-066 — 2026-08-26 — Accounting and the Data Vault become PER-ADMIN: two flags on the account, never two roles, and the live database row is the wall
- Context: one founder request, verbatim — *"I want to have the ability to block
  some admins from acsessing accounting or data vault."* Since ADR-054 the two
  modules have been switcher peers of the two CRMs, gated on exactly one thing:
  `bsystems_admin`. Hold the role, hold both modules. The founder now wants a
  second admin who runs the CRM without seeing the books, or without the
  registry, or without either — and he wants the two decisions independent of
  one another.

### 1. TWO BOOLEAN COLUMNS ON `User`, not two new roles
- **Decision.** `User.canAccessAccounting` and `User.canAccessVault`, both
  `Boolean @default(true)`. Nothing else in the data model moves.
- **Why not roles.** A capability role (`accounting_user`, `vault_user`) is the
  obvious shape and the wrong one *here*. This codebase ITERATES the role union
  in a dozen places that have nothing to do with modules: `bsRoleOf` (picks ONE
  role to render a shell for), `landingFor` / `LANDING_PRIORITY` (answers "where
  does this person live"), `bucketFor` and `ownerTypeForRole` (decide who OWNS a
  lead), `listAssignableOwners` (the roster a lead may be handed to), the To-Do
  scope, `staffRolesForBrand`, `EntitySwitch`'s `BS_ROLES`, and the edge proxy's
  `allowed()`. A role meaning "may open a module" would have to be excluded from
  every single one of them — and an omission would not fail loudly; it would put
  a phantom person in the owner dropdown, or land somebody on a landing page
  that is not theirs. That is precisely the class of cross-cutting change that
  has cost this repo before: ADR-051 records the same lesson from the other side,
  where the data-entry role had to be carved OUT of five places one at a time.
  A flag is inert. It decides anything in exactly three files (`roles.ts`,
  `guards.ts`, `page-guards.ts`) plus the switcher and the Users form. Nothing
  that walks roles can trip over it.
- **Why the default is `true`, and why that IS the backfill.** Every account in
  the table — admin or not — comes out of the migration with both flags true.
  For an admin that is bit-for-bit the access he had a second before the
  migration ran; for anybody else it means nothing at all (see §2). No backfill
  script exists because none is needed, and no `UPDATE` in the migration means
  no way for one to be wrong.
- Alternatives rejected: a single `blockedModules` string/JSON column
  (unindexed, unqueryable, and "which admins are blocked from the vault" becomes
  a table scan through text); a `UserModuleAccess` join table (a whole model, its
  own backup entry, its own reset ordering, and a MISSING row that has to be read
  as "allowed" — a default expressed in code instead of in the schema); an
  `AcctSettings`-style singleton listing the allowed admins (inverts the default,
  so a NEW admin would arrive blocked, which is not what "block some admins"
  means).

### 2. The flag NARROWS `bsystems_admin`. It can never GRANT
- **Decision, stated once, in one pure predicate** — `canUseModule` in
  `src/lib/auth/roles.ts`:
  ```
  if (!user.roles.includes("bsystems_admin")) return false;   // the floor
  return module === "accounting" ? user.canAccessAccounting : user.canAccessVault;
  ```
- **This is load-bearing, not decorative.** `true` is the column DEFAULT, so
  every sales rep, agent, partner, data-entry account and ByteForce staffer in
  the table already carries `canAccessVault = true`. If the flag were read before
  the role — or instead of it — the migration itself would have handed the whole
  company the books. The role is checked FIRST, and the ORDER is pinned by a
  test that asserts the 403 body a non-admin receives is the ROLE message ("You
  do not have access to this area"), not a module message: swap the two checks
  and that test goes red even though the status code would not change.
- `requireModule` applies `assertRole(..., "bsystems_admin")` before the
  predicate for the same reason, so the refusal a non-admin sees is byte-for-byte
  the one that existed before this ADR.

### 3. The SERVER is the wall, and it reads the LIVE ROW
- **Decision.** `requireModule("accounting" | "vault")` — surfaced as
  `requireAccounting` / `requireVault` — replaces `requireBsAdmin` in **all forty**
  route files under `src/app/api/accounting` (18) and `src/app/api/vault` (22).
  `requireModulePage` — surfaced as `requireAccountingPage` / `requireVaultPage` —
  replaces `requireBsAdminPage` in **all twenty-one** page and layout files under
  the `(accounting)` and `(vault)` route groups. There were no server actions and
  no other auth entry point in either group: grepped, not assumed.
- **The flags are NOT in the JWT.** `requireUser` already re-reads `active`,
  `registrationStatus` and the roles from the User row on every request
  (ADR-017); the two flags ride along in that same query and cost nothing extra.
  A token is minted at sign-in and lives for days, so authorization state inside
  one means a revoked admin keeps the module until he happens to sign out. The
  founder's request is an act of REMOVAL, and removal that waits is not removal.
  A test signs in once, calls the module, has the flag flipped underneath it, and
  calls again on the same session: 200, then 403, with no re-login.
- **The hole this feature could have shipped with is forty files deep**, so the
  directory itself is the assertion.
  `src/lib/services/module-access.integration.test.ts` READS both API
  directories, requires every `route.ts` to call the module guard and to contain
  no `requireBsAdmin`, and does the same sweep over every page/layout in the two
  route groups. A route added tomorrow cannot silently miss the wall. The module
  UI is not the security boundary and is not treated as one.

### 4. The EDGE PROXY stays coarse, deliberately
- **Decision.** `src/proxy.ts` still gates `/accounting` and `/vault` on
  `roles.includes("bsystems_admin")` and was NOT taught about the flags.
- **Why.** It runs on the edge runtime: no database connection, no Prisma. The
  only authorization material available to it is the JWT — and putting the flags
  in the JWT is exactly what §3 refuses. So the proxy lets a blocked admin
  through and the page guard refuses him a millisecond later against the live
  row. The edge check remains navigation hygiene (it keeps a portal role out of
  an internal URL without a database round-trip); the server is the wall. The
  reasoning is written at that line in `proxy.ts` so the next reader does not
  "fix" it.

### 5. The refusal is a PAGE that names the module — `/no-access`
- **Decision.** A blocked admin who types `/vault` is redirected to
  `/no-access?module=vault`: a brand-neutral page that names the module, says
  plainly that nothing else about his account changed, tells him an admin can
  switch it back on from Users, and links him to his own dashboard.
- **Why not an existing bounce.** `requireBsAdminPage` sends a non-admin to
  `/b-systems/crm`; `requirePageRole` sends a signed-in stranger to
  `landingFor(roles)`. For a blocked ADMIN both are dishonest — his landing IS
  `/b-systems`, so the bounce would read as the link simply not working, over and
  over, with nothing on screen explaining why. ADR-051 already made this argument
  once (a data-entry user dumped on `/login` as if his session had expired); this
  is the same mistake with a different subject.
- **No loop is reachable.** `/no-access` lives in the `(home)` route group —
  outside the proxy's matcher, outside both module route groups — so no module
  guard runs on it. It asks only that somebody be signed in (anonymous →
  `/login`), reads no flag and grants nothing: the decision was already made by
  the guard that redirected there.
- **No new CSS and no new token.** It reuses the sign-in page's neutral shell
  classes (`.login-shell`, `.login-pane`, `.login-title`, `.login-foot`), which
  already exist in `neutral.css`. ADR-057's three-scope law has been broken twice
  in this repo's history, and the cheapest way not to break it a third time is not
  to need a token. The new i18n keys carry real Arabic.

### 6. NO SELF-LOCKOUT
- **Decision.** `updateUser` refuses `canAccessAccounting: false` or
  `canAccessVault: false` when `actor.id === userId`. It is the exact twin of the
  rule immediately above it in the same function ("You cannot remove your own
  admin access") and exists for the same reason: whoever is standing at the Users
  page configuring this must always be able to walk back into what he is
  configuring. Another admin may take a module from him at any time, and give it
  back.
- **Revocation only.** Saving the edit modal on your own row posts both flags as
  `true` (the boxes are locked at their current value), and that must keep
  working — the rule refuses a `false`, never a no-op. A test pins that
  distinction, because "reject any self-edit of the flags" would have broken a
  save the UI performs every time.
- The UI disables the two boxes on your own row and writes the reason under them.
  That is the courtesy. The RULE lives in the service, so the API route and any
  future caller inherit it whether they remember to or not.
- **The pinned bootstrap admin is NOT exempt** (`admin@byteforce.com`).
  `ensureAdminExists` heals `active`, `registrationStatus`, the roles and the
  password; it deliberately does not touch the module flags, and neither does the
  seed's `upsertUser` update clause. If either did, "block some admins" would
  carry a silent exception — and worse, a block applied on Monday would be undone
  by the next deploy. The consequence, recorded honestly: if a SECOND admin
  blocks the founder's own account, the founder needs that second admin (or a
  database edit) to get it back. He cannot do it to himself, which is §6's whole
  point.

### 7. IMPERSONATION honours the IMPERSONATED user's flags
- **Decision, and it required no new code — only a proof.** `impersonate()` mints
  a token for the TARGET, so the resulting session carries the target as
  `session.user.id`; `impersonatorId` merely remembers who to snap back to.
  `requireUser` reads the row at `session.user.id`, so the flags in force while
  impersonating are the impersonated account's — in BOTH directions: a full admin
  acting as a blocked one is refused, and a blocked admin acting as a full one is
  allowed. That is the honest reading of "you are that person right now", and it
  matches how `active`, `registrationStatus` and the roles have always behaved
  under impersonation. Two tests pin both directions so a future refactor of the
  session shape cannot quietly invert it.

### 8. The switcher hides what the server would refuse
- `EntitySwitch` now takes the whole bearer (`roles` + the two flags) instead of
  `roles`, and calls the SAME `canUseModule` predicate the guards call. The prop
  is REQUIRED, never optional: a caller that forgets it fails to compile, which
  is the only way this can never drift back into offering a door that refuses.
  One component still renders all three shapes — the desktop header pill, the
  ADR-060 phone module bar, and the burger sheet (which receives the switcher
  through `extras`) — so the three can never disagree.
- If fewer than two segments remain the switcher returns `null`, exactly as it
  already did for a single-company account. An admin stripped of both modules is
  simply a single-destination user; ADR-060's "no new furniture" rule needed no
  special case.
- The Users table prints a muted "No Accounting" / "No Data Vault" badge on a
  blocked admin's row (the existing `.badge--archived`, no new token), so the
  founder reads who is blocked without opening anybody.
- `EntitySwitch`'s two module segments were the ONLY links into `/accounting`
  and `/vault` anywhere in the codebase — grepped, not assumed. Notifications
  deep-link to leads only, and ADR-054 removed both modules from the nav, so
  there is no dashboard tile and no nav item to hide.

### 9. Backup / restore needs NO twin backfill, and that is a decision
- `user` was already in `backup.ts` MODELS and in `db-reset.ts`; two new columns
  on an existing model add no entry to either.
- ADR-057/059, ADR-063 and ADR-064 each needed a TypeScript twin of their
  migration's backfill, because `importBackup` re-inserts a legacy payload
  verbatim onto an already-migrated database and the column DEFAULT was the wrong
  answer for those rows. Here the default IS the answer: a pre-ADR-066 export
  carries no such keys, `createMany` lands every restored account on `true`, and
  `true` is exactly the access that export was taken under. A post-ADR-066 export
  states both flags on every row, so a blocked admin restores blocked. Nothing to
  repair in either direction. Written at the `user` entry in `MODELS` so the next
  reader does not go hunting for a missing twin.
- Resolves: extends ADR-054 (the two modules as switcher peers, admin-only),
  ADR-017 (authorization re-read from the database on every request) and SPEC §3
  (permissions are server-side).
- Status: Accepted
## ADR-067 — ONE CRM: the two company apps merge into a single shell, and the company lives in the URL
- Context: one founder request, transcribed verbatim — *"So I have a big edit on
  the system. I need to completely merge the systems and byte force CRMs, and I
  want the switching to be inside the CRM. So the CRM page, I can switch between
  it. But every other page, we do… we don't have the entire page for byte force.
  The entire interface changes and all of that. I don't need that. I don't want
  it. I just want the b systems CRM. I can have a switch button between b systems
  and byte force, and the entire boards change accordingly. The same thing with
  the to do. When I go to the to do, I can switch this and this between byte force
  and b systems. So make sure that this is there, and there is no confusion in
  it."*
  Asked how far the switch reaches, he was explicit that **everything** switches —
  not only the board and the To-Do but the Leads list, Won Leads / Clients and the
  rest. Asked what a ByteForce-only teammate gets, he was equally explicit:
  **the same app, locked to ByteForce**, shown no switch, and *"nobody gains
  access they do not have today."*

  This ADR covers the shell, the routing, the nav and the access rules. Two
  further pieces of the same request — the twelve-hour clock everywhere, and the
  negotiation response date getting its own To-Do row — are separate workstreams
  and get their own ADR.

### 1. ONE SHELL. The B-Systems shell becomes THE shell
- **Decision.** The `(byteforce)` route group is deleted in full: its root layout,
  its favicon, its app layout, its context and its eight pages, plus
  `components/internal/AppNav.tsx`, the ByteForce header. Every ByteForce screen
  is re-mounted under `/b-systems` in the merged shell.
- **Why.** He asked for exactly this, twice in one paragraph: *"we don't have the
  entire page for byte force… I don't need that. I don't want it."* A second app
  shell is precisely the thing he said he does not want.
- **Nothing was lost.** The ByteForce bodies were already brand-parameterized
  server components (`components/internal/pages.tsx`), so the merge is a
  re-mount, not a rewrite: the dashboard, the board (drag, drop-opens-form, the
  didn't-answer tally, the Today chips, search + type), the rep DIRECTORY with
  its Unassigned bucket and its per-rep archive tab, the lead detail, the call
  sheet, Clients and the To-Do all moved intact. The rep directory and Clients
  were the two most likely casualties — B-Systems' Leads is a flat table, not a
  rep directory, and Clients and Won Leads are different tables over different
  concepts — so both are kept as ByteForce-EXCLUSIVE routes rather than aliased
  onto a B-Systems screen that has no data for them.

### 2. THE CHROME STAYS B-SYSTEMS IN BOTH MODES — and this contradicts SPEC
- **Decision.** Switching company changes the DATA and never the skin. Same
  header, same mark, same colours, same `data-brand="bsystems"` on `<html>`. The
  merged shell does NOT re-stamp the brand per company the way
  `ModuleBrandScope` does for the accounting module.
- **Why.** It is the literal reading of *"The entire interface changes and all of
  that. I don't need that."* A company switch that repainted the app would be the
  interface change he rejected, arriving through a smaller door.
- **The SPEC conflict, named rather than glossed.** SPEC §4 defines "branded" as
  *"Every page of App A reads unmistakably as ByteForce … switching between
  /byteforce and /b-systems demonstrates the theming layer with no brand bleed"*,
  and CLAUDE.md rule 6 restates App A as the ByteForce-branded app. That is no
  longer achievable as written, because App A no longer exists as an app. **This
  is flagged for founder confirmation in PROGRESS**, along with its two visible
  consequences: a ByteForce-only teammate now sees B-Systems chrome at a
  `/b-systems/...` address, and ByteForce work carries the B-Systems browser tab
  icon (the same accepted trade-off ADR-060 part E already recorded for the iOS
  home-screen icon).
- **The BRAND is not retired — one SHELL is.** `branding/byteforce/tokens.css`
  is untouched and still consumed by the accounting module's per-company scope
  (ADR-054), so ADR-057's three-scope token law is unaffected and
  `brand-tokens.test.ts` still reads the same file. The company switch itself
  introduces **no new token**: it reuses `.switcher` / `.switcher-seg` and four
  variables that already exist in all three scopes.

### 3. THE COMPANY LIVES IN THE URL — `?company=`, mirroring accounting
- **Decision.** The merged CRM keeps the unchanged `/b-systems` prefix and the
  company rides the query string: `?company=bsystems|byteforce`.
- **Why this shape.** It is the idiom this codebase already chose for exactly
  this question. The accounting module puts its company in `?company=`
  (`lib/accounting/params.ts`), re-emits it on every nav href through
  `acctQuery`, and reads it in a CLIENT nav component because a server layout
  cannot see searchParams. Copying that gives the app ONE company idiom instead
  of two, and moves zero existing B-Systems addresses.
- **Alternative rejected — a path segment** (`/b-systems/byteforce/crm`). It has
  one real advantage: the shell layout could then be the single server wall,
  because a layout can read the path. It was rejected because it relocates every
  existing `/b-systems/*` address — breaking push deep links already delivered,
  every To-Do href, the notifications bell's click-through and some thirty e2e
  specs — to buy a guard convenience that §7 solves another way.
- **Alternative rejected — a per-user "last company" cookie.** It is the smallest
  diff and the worst answer: the same URL would show different things to the same
  person depending on history, and a link he sends somebody would not carry what
  he was looking at.
- **Alternative rejected — a canonicalising redirect on every bare URL** (bounce
  `/b-systems/crm` to `/b-systems/crm?company=bsystems` so every rendered address
  is explicit). It buys shareability that is already there — the switch, the nav
  and the filter forms all write the company, so any URL reached by clicking is
  explicit — and it costs an extra round trip on every landing plus a redirect
  branch on every page. Determinism is guaranteed the honest way instead:
  `defaultCompanyFor` is a pure function of the ROLES, so two accounts with the
  same roles resolve a bare URL identically, forever.
- **A bare B-Systems URL is never ambiguous, by construction.** `companiesFor`
  lists bsystems first, so every account that can render a B-Systems screen has
  bsystems as its default. Bare `/b-systems/...` links inside the B-Systems half
  are therefore correct as they stand and were left alone.

### 4. EVERY RETIRED `/byteforce` ADDRESS REDIRECTS — permanently, not transitionally
- **Decision.** `src/lib/crm/legacy-routes.ts` maps the retired prefix; the proxy
  applies it as its FIRST branch, before the sign-in check, cloning the incoming
  URL so the query string is preserved and `company=byteforce` is MERGED into it
  rather than replacing it. Ten rules, specific first, catch-all last:
  `/byteforce` → `/b-systems`; `/byteforce/{todo,crm,clients,leads}` →
  the same section; `/byteforce/leads/rep/:repId` (including the literal
  `unassigned`, and `?view=archived`) ; `/byteforce/leads/lead/:leadId`;
  `…/call`; `/byteforce/login` → `/login` with no company (sign-in stays
  consolidated, ADR-028); and anything else → ByteForce's home, so **nothing
  under the prefix can 404**.
- **This map is permanent furniture.** It is not a courtesy to bookmarks that
  fades: web pushes ALREADY DELIVERED to the founder's phone carry
  `/byteforce/leads/lead/<id>` and `/byteforce` baked into their payload at send
  time, and the service worker opens whatever URL it was given. Nothing can go
  back and rewrite them. Its own e2e file proves every rule, including the two
  id-bearing ones against a real seeded lead.
- **Redirect BEFORE the auth check**, so an anonymous visitor following an old
  bookmark is sent to the merged address first and only then asked to sign in —
  he arrives where he was going instead of being bounced from an address that no
  longer exists.
- **307, not 308.** A permanent redirect is cached by browsers indefinitely. Until
  the founder has confirmed the shell retirement (§2), 308 would be a one-way
  door with no cheap rollback. Promote it after he confirms.
- **`/api/byteforce/**` is NOT redirected** and must never be: it is the wall
  (§7).

### 5. THE SWITCH IS UNMISSABLE, AND THE COMPANY IS LEGIBLE IN WORDS
- **Decision.** `CompanySwitch` renders in the SHELL — inside `.page`, above the
  screen's own content — so it appears on every switchable screen and no page can
  forget it. It carries a text label that NAMES the company you are on
  ("Company · ByteForce"), marks the active segment with `aria-current`, and is
  labelled `Switch company` as a group.
- **Never colour alone.** The founder asked that *"there is no confusion in it"*.
  The inverted fill on the current segment is a reinforcement; the sentence above
  it is the statement.
- **It is not rendered at all below two companies**, exactly as `EntitySwitch`
  has always behaved for a single-entity account (ADR-060's "no new furniture"
  rule). A ByteForce-locked teammate and a B-Systems-only rep see nothing new,
  and an e2e asserts that NEGATIVELY on every nav destination and inside the
  burger sheet — a hidden-but-present switch would be a failure.
- **The href carries ONLY the company.** `owner`, `stage`, `sort` and `view` are
  B-Systems-shaped and mean nothing to the ByteForce bodies; carrying them across
  a switch would leave a board that looks filtered but is not, which reads as
  data loss rather than as a nav bug. Company-exclusive and id-bearing addresses
  fall back to the target company's Home, because their equivalent either does
  not exist or is about a record belonging to the other company.

### 6. THE MODULE BAR AND THE COMPANY SWITCH ANSWER DIFFERENT QUESTIONS
- **Decision.** `EntitySwitch`'s two company segments (`BYTEFORCE`, `B-SYSTEMS`)
  collapse into ONE `CRM` segment whose href is `landingFor(roles)`. The bar now
  reads CRM / ACCOUNTING / VAULT — three modules, one axis — and the company gets
  its own differently-shaped, differently-placed, LABELLED control.
- **Why not both on the bar.** After the merge the two CRMs are not separate
  destinations, so a four-cell strip would have been asking "which module" and
  "which company" in the same row of identical-looking cells. On a phone that is
  the two-competing-switchers failure the founder specifically asked us to avoid.
- **Why not the company in the header pill.** Five segments walks straight back
  into the 601–645px overflow band ADR-060 had to close.
- **ADR-060's invariant improves rather than survives.** The bar goes from four
  equal `1fr` cells to three, so every cell gets WIDER and the 320px ellipsis case
  gets easier; the desktop pill sheds a segment instead of gaining one. The two
  controls are never mistaken for each other: the bar is full-bleed chrome under
  the header, the company switch sits on the light page ground, inside the page's
  own width, under a text label.
- **`shell.switchCompany` finally sits on the control it names.** It was the
  MODULE switcher's group label, which was never what that strip did; the modules
  got a new `switchModule` key and this moved. No existing English string
  changed; the new keys carry real Arabic.
- **Exactly ONE instance of it, at every width (fixed in review, Run 080).** The
  first draft also passed `CompanySwitch` into `ShellNav`'s `extras`, following
  the house rule that "every control stays reachable from the burger sheet". That
  rule is about controls whose HEADER twin is hidden below 820px — the language
  toggle, the module strip, Log out, each with its own `display:none` in
  `design-system.css`. The company switch has no header twin: it lives in the
  page body, above `children`, on screen at every width (`module-bar.spec.ts`
  pins it under the bar at 390px with the sheet shut). So the sheet copy bought
  no reachability and cost a real defect — an account holding both companies got
  TWO live, identically-named `role="group" aria-label="Switch company"` controls
  and two `.company-switch-current` labels on one phone screen whenever the
  burger was open. Nothing hid either one. It is dropped from `extras`, and
  `qa-sweep.spec.ts` now asserts the sheet carries none and the screen carries
  exactly one — as a COUNT, because the old "is visible" assertion passed on both.

### 7. ACCESS IS SERVER-SIDE AND NARROWING ONLY
- **One pure predicate, `src/lib/crm/company.ts`.** `companiesFor(roles)` reads
  the roles an account already holds and reports which company each of them lets
  it see. There is no branch in that file that can hand anybody a company a role
  does not already carry, and `resolveCompany` can only return a member of
  `companiesFor(roles)` — asserted directly, over all 64 role subsets, in
  `company.test.ts`. This is ADR-066's `canUseModule` lesson applied to the
  company: state the narrowing rule ONCE, in a file with no next-auth and no
  Prisma, so services, guards, the shell and the tests all read the same answer.
- **The matrix.** `byteforce_staff` only → `[byteforce]`, no switch. Any single
  B-Systems role (admin / sales / agent / partner / data entry) → `[bsystems]`,
  no switch. Both → `[bsystems, byteforce]`, default **bsystems** (his own words,
  *"I just want the b systems CRM"*, and the same precedence `LANDING_PRIORITY`
  already gives `bsystems_admin` over `byteforce_staff`). Neither → refused
  before this file is reached.
- **Three page guards.** `requireCompanyPage` for the four addresses both
  companies share; `requireCompanySection(only)` for the twenty-one that exist
  for one company only; `requireBsAdminCompanyPage` for the admin-only B-Systems
  sections. A REAL company you do not hold is REFUSED — redirected to the company
  you do hold — rather than silently swapped behind the label you asked for. This
  is the one place the accounting precedent is deliberately NOT copied: there,
  any admin may see either company's books, so a silent fallback is honest; here
  the companies are a permission. Junk still falls back rather than 400s, because
  a page is not an API.
- **A LAYOUT CANNOT BE THE WALL**, and that is the structural cost of §3: a Next
  server layout can read neither searchParams nor the pathname. The layout
  enforces only "this account holds SOME company"; the per-company refusal lives
  in every page. A page that forgot would be the hole, so
  `page-company-guards.test.ts` reads the whole route directory and fails naming
  any `page.tsx` that does not call a company-aware guard, that reaches for the
  company-blind `requirePageRole` / `requireBsAdminPage`, or that calls the
  THROWING `bsRoleOf` before its company is pinned. The directory is the
  assertion — ADR-066's pattern, made cheaper (no database needed).
- **And the NAV table is checked against those same guards** (`nav.test.ts`,
  added in review, Run 080). Decision 6 says a link that would 404, bounce, or
  show the other company is never rendered; `nav.ts` claimed in its own header
  comment to be "unit tested against the guards' own section map", and it was
  not — the property was covered only by `e2e/company-switch.spec.ts`, which
  needs a database, a server and a login to say anything, so a maintainer
  editing `BYTEFORCE_NAV` or `BSYSTEMS_NAV` got no fast answer and a comment
  that promised one. The test now reads each nav href's page file, extracts the
  companies and roles the guard there actually admits, and asserts containment
  in ONE direction: every item `crmNavFor(company, role)` offers is a page that
  exists, whose guard admits that company, and whose guard admits that role.
  The converse is deliberately not asserted — a guard wider than the nav is
  normal (Users admits the four pipeline roles and bounces non-admins itself).
  Mutation-checked three ways: a B-Systems-only section added to the ByteForce
  nav, the ADR-051 data-entry account handed the CRM board, and an href with no
  page behind it each turn it red.
- **`bsRoleOrNull`**, a total twin of `bsRoleOf`. `bsRoleOf` throws for an account
  with no B-Systems role, which was fine while the B-Systems layout guard bounced
  such accounts first. Admitting `byteforce_staff` made fifteen page call sites
  reachable overnight, and a throw in the LAYOUT would have 500'd the whole app
  for the teammate whose own CRM it was rendering. Pages use the null-returning
  one and redirect; API routes keep the throwing one, whose throw is a 403. Past
  `requireCompanySection("bsystems")` the original is total again — holding
  `bsystems` is exactly holding one of the five B-Systems roles — which is why
  the exclusive pages could keep it, and why the sweep test checks that ordering.
- **THE API NAMESPACES DID NOT MOVE, AND THAT IS THE POINT.**
  `/api/byteforce/**` still refuses a B-Systems-only caller and `/api/b-systems/**`
  still refuses a ByteForce-only one, from the ROUTE and never from a parameter
  (`internalCrmHandlers(brand)`, `requireBrandStaff`, `requireLeadAccess`). **No
  route handler learned about `company`** — accepting a company from a request
  would be the single way this merge could widen access, so there is no such
  parameter to accept. The merged pages simply call the base that matches the
  company they are rendering.
- **The edge proxy widened, deliberately and coarsely.** `/b-systems` now admits
  `byteforce_staff`, because that prefix IS the merged shell. That is safe for
  exactly the reason ADR-066 wrote at the same line for the module flags: it is
  navigation hygiene, and the page guards narrow per section and per company
  against the LIVE User row a millisecond later. The proxy deliberately does NOT
  check `?company=` either: the edge has only the JWT, which is minted at sign-in
  and can be stale, so refusing a company on a stale token would turn a role
  change into a lockout.
- **The bell follows the company, and gains nobody anything.** Notifications carry
  no brand column; the two feeds are separated by the ROUTE, and "am I an admin"
  is decided inside the B-Systems route from the role alone. A ByteForce view
  polls `/api/byteforce/notifications` (which passes `isAdmin: false`, as it
  always has), so a ByteForce-only teammate cannot start seeing B-Systems admin
  broadcasts, and the founder in ByteForce mode does not either.

### 8. The confusion bug this merge could have shipped
- Three filter forms are plain `method="get"` submissions, which REPLACE the whole
  query string with the form's own fields. Applying a filter on the ByteForce
  board would therefore have dropped `?company=byteforce` and bounced the founder
  back to B-Systems — and it would have looked like data loss, not like a nav
  bug. All three now carry a hidden `company` input, and an e2e applies a filter
  in each company and asserts the company is still on the URL afterwards. It is
  written up here rather than buried in a diff because it is the exact failure
  mode he asked us to prevent.

### 9. What deliberately did NOT change
- **The two BOARDS stay two components.** Each is statically bound at module level
  to its own stage set — `INTERNAL_STAGES` (six columns) against
  `BSYSTEMS_STAGES` (seven, with Negotiation) — and that binding is a SAFETY
  property: a ByteForce card cannot be rendered into a negotiation column because
  the column does not exist in its module. Parameterising one board by config at
  runtime is how a negotiation column appears on a ByteForce board. CLAUDE.md
  forbids forking the ENGINE — which is already the one shared module, selected
  by `configForBrand` — it does not ask us to merge the views.
- **Clients and Won Leads stay siblings**, not one aliased screen. They share only
  their origin: a `Client` carries service / estimated value / collected /
  to-be-collected / retainer / technical owner; a `WonDeal` carries a commission
  percentage in basis points, milestones with sequential locks, attachments and
  statements. No ByteForce lead ever gets a WonDeal and no B-Systems lead ever
  gets a Client.
- **The Today chips reset across a switch.** They are component state, not URL
  state (ADR-061), and a company switch is a navigation. That is correct and no
  data leaks; it is written down so nobody "fixes" it into the query string.
- **Undo still crosses companies**, by design and unchanged: it is per-USER and
  brand-agnostic, so after a switch the pill can still offer your own last action
  in the other company. It is your own action, not a leak — decided deliberately
  rather than discovered in QA.
- **No schema change and no migration.** Nothing in this ADR touches the database.
### 10. THE COMPANY IS AN ARGUMENT, NOT A LITERAL — the data layer
- **The problem the merge created.** While each company had its own route group,
  "which company's rows is this screen showing" was answered by WHICH FOLDER THE
  PAGE LIVED IN, and the services could hold the answer as a literal. One merged
  shell ends that: the same `page.tsx` now renders either company, so the row set
  has to follow the company the guard resolved. Six queries were still deciding
  for themselves — `listBsLeads`, `listOwnLeads`, `adminHome`, `adminWonLeads`,
  `salesWonLeads` and `closerWonLeads`.
- **Decision.** `brand` is a REQUIRED FIRST POSITIONAL on all six, with NO DEFAULT
  VALUE, and every page passes the company IT resolved rather than a literal. The
  missing-default is the whole point: a default would let a forgotten argument be
  silently wrong instead of a compile error, which is the hole put straight back.
  This is ADR-066's required-`user`-prop lesson applied to the data layer — the
  compiler enumerated all thirty-odd call sites the moment the signatures changed.
- **One of them was not a latent risk but a live bug.** `closerWonLeads` — the
  screen with commission money on it — filtered on `ownerUserId` ALONE, with no
  company predicate anywhere in the query. It has returned the right rows only by
  accident: a ByteForce lead has never carried an `ownerUserId`, because
  `createLead` leaves it null and only `assignLeadOwner` sets it, which is
  B-Systems-locked. That is a property of today's WRITE paths, not a rule about
  this READ — and this merge puts an assign-capable screen one switch away from
  ByteForce work. The company is now in the WHERE.
- **The tests are written from the other direction.** Every case seeds a TWIN in
  the other company first and asserts on what is ABSENT, because a test that
  seeds one company passes just as happily against a query that filters by
  nothing — which is exactly how the above survived this long. Removing the
  company from the closer's query turns the commission test red.
- **This opens no new screen.** The argument exists to make the wrong answer
  REPRESENTABLE and therefore catchable, not to grow a ByteForce Won Leads page.
  Won Leads stays B-Systems-only (§9), and the only caller that ever passes
  `byteforce` is a test.

### 11. THE TO-DO SPEAKS EACH COMPANY'S OWN PIPELINE
- **Decision.** The To-Do projection and its completion marks derive their stage
  vocabulary from `configForBrand(brand)` — via new `datedStagesFor` /
  `followUpStagesFor` helpers — instead of the literal
  `["following_up", "meeting_setting", "negotiation"]` that appeared in four
  places in `services/todo.ts` and two in `services/todo-done.ts`.
- **Why it mattered.** The To-Do is shared by both companies and the two
  pipelines genuinely differ: B-Systems negotiates, ByteForce has never had that
  stage. A literal list is one pipeline's vocabulary imposed on the other. It was
  inert only because no ByteForce lead can reach a stage its own config has never
  heard of — and it would stop being inert the day either pipeline renames a
  stage, at which point one company's rows would quietly stop appearing with
  nothing failing anywhere. The list and the checkbox now read the SAME rule from
  the SAME place, which is also what keeps a Done row's judgement consistent with
  the row it came from.
- **`configForBrand` moved into the engine**, beside the two configs it chooses
  between, so a read-only projection no longer imports the whole lead write path
  to learn the name of a stage. `services/leads.ts` re-exports it; no caller moved.
- **The manual marks are scoped now too.** The projection used to fetch every
  `TodoDone` made today across BOTH companies and every owner, then discard what
  it could not match. Its OUTPUT was always right — marks are looked up by record
  id — but a mark carries `completedByLabel`, a colleague's NAME, so a ByteForce
  To-Do was reading B-Systems people to throw them away. The right rows leaving
  the database is not the same thing as the wrong rows never being asked for. The
  money marks now join only on the screens that show money.
- **That one is asserted against the QUERY, not the output**, because the output
  never showed the difference and never would have. It is the rare case where the
  read itself is the contract.

### 12. THE ACCESS AUDIT, RUN AFTER THE FACT (Run 081)
- **Why it exists.** Three adversarial reviewers were commissioned for this
  batch. Two ran and were adjudicated in Run 080. The THIRD — the ACCESS lens,
  the one asking whether anybody gained reach they did not have — died on a
  server error partway through and never reported, so the highest-risk property
  of the whole merge shipped to production with no independent review. Run 081
  is that review, run against live code at `4239dfa`, plus the findings three
  replacement access lenses filed afterwards.
- **The verdict: NOBODY GAINED ACCESS.** Walked, not assumed:
  - Every one of the 24 merged pages was diffed against its PRE-MERGE guard
    (`git show c98d856:<path>`). Every B-Systems page that took the four-role
    tuple still takes `BS_PIPELINE_ROLES`; `entry` still takes `BS_CRM_ROLES`;
    the four `requireBsAdminPage` pages now take `requireBsAdminCompanyPage`,
    which is that guard plus a company. Not one role set widened.
  - The five ByteForce pages were guarded by the deleted `(byteforce)` app
    layout alone (`requirePageRole("/login", "byteforce_staff")`). Each now
    carries `requireCompanySection("byteforce", …, ["byteforce_staff"])` in its
    own file — the same role, moved from the layout into the page, which is what
    the merge required since the shell can no longer speak for it.
  - The API claim was VERIFIED rather than believed: `git diff c98d856..4239dfa
    -- src/app/api/` touches exactly two files, both `todo/done`, and neither
    learned about `company` — the only change is ADR-068's enum. A grep for
    `company` across `/api/byteforce/**` and `/api/b-systems/**` returns only
    `companyName`, a lead FIELD. The two namespaces are still the brand wall and
    still derive the brand from the ROUTE.
  - Every merged page passes the RESOLVED `company` from its guard into the
    services (`listBsLeads`, `listOwnLeads`, `adminHome`, `adminWonLeads`,
    `closerWonLeads`, `todoFor`) — never the raw `?company=` string. The service
    signatures made that checkable by making `brand` a required first positional.
  - The proxy widening (`/b-systems` now admits `byteforce_staff`) is coarse
    navigation only, per ADR-066's split, and every page behind it refuses per
    company against the live User row.
- **Four real defects were found, none of them an access hole.** They are
  BUG-016 … BUG-019; three are in this batch and one (`public/sw.js`) is a file
  the batch did not touch but changed the meaning of underneath. The pattern
  worth keeping: the merge's dangerous moves were all made carefully, and the
  damage was in the things nobody re-examined once the URL shape changed — the
  sweep that checks the guards, the worker that opens the deep links, and the
  half of an endpoint whose twin had the wall.
- **The anti-hole sweep is now mutation-proof, and was proved so.** Six probes,
  six reds, each restored: a page with no guard; a page naming the guards only
  in a COMMENT; a page importing a guard and never awaiting it; an unguarded
  `route.ts` under the merged shell; a real page with `narrowRoles` removed; and
  a real page with `requireCompanySection("bsystems", …)` repointed. The last of
  those is the assertion that could not pass at all on a Windows checkout —
  see BUG-017.

- Resolves: supersedes ADR-028's two-app shell arrangement for the CRM only
  (sign-in was already consolidated); extends ADR-054 (the switcher's peers),
  ADR-060 (the phone module bar), ADR-066 (the narrowing-predicate pattern and
  the coarse-edge / live-row-wall split); conflicts with SPEC §4's definition of
  App A, flagged for founder confirmation.
- Status: Accepted (shell / routing / nav / access). The twelve-hour clock and
  the negotiation To-Do row from the same request are separate workstreams.

## ADR-068 — A twelve-hour clock everywhere, and the negotiation response date as its own To-Do row
- Context: the remaining two pieces of the same founder request ADR-067 covers.
  Transcribed verbatim, minutes apart:

  > *"Also, make sure that the response date is made in the to do list as see
  > their response or check their response or check with them in the
  > negotiations."*

  > *"Also, use the twelve hour timing, not the twenty four hour timing. And this
  > is through the entire system."*

  Both are surface changes with no schema behind them, and both are the kind of
  change that goes quietly wrong in exactly one place: the clock by leaking into
  storage, the To-Do row by being read off the wrong thing.

### 1. THE CLOCK IS ONE FUNCTION, AND IT IS A DISPLAY FUNCTION
- **Decision.** `formatCairo` in `src/lib/datetime.ts` renders twelve-hour, and
  it is the only clock in the product. Nothing else changed to make "the entire
  system" true — there was nowhere else to change.
- **Two layers in one file, and they are NOT the same thing.** `datetime.ts` also
  holds the WIRE layer — `cairoToUtc`, `wallClockParts`, `utcToCairo`,
  `sameCairoDay`. That layer is arithmetic: it speaks 24-hour `"HH:mm"` because
  that is what an `<input type="time">` submits, what `groups.ts`'s
  `/^\d{2}:\d{2}$/` accepts, and what every Cairo-day window, DST re-anchor and
  meeting sort is computed from. It did not move, and the file now says so at the
  line where it matters.
- **That prohibition is not decoration.** `wallClockParts` reads
  `get("hour") % 24`, which exists to normalise the `"24"` that `hourCycle: h24`
  emits at midnight. It cannot correct the `"12"` that `hour12: true` emits
  there. Flipping that one flag would make `cairoToUtc`'s offset solver converge
  twelve hours wrong for every midnight-hour write — silently, with a clean
  typecheck, surfacing days later as follow-ups landing on the wrong Cairo day.
  A round-trip test now pins it (`"00:00"` and `"12:00"` included), so the
  catastrophic edit fails one obvious assertion instead of corrupting data.

### 2. THE LOCALE IS A REQUIRED ARGUMENT
- **Decision.** `formatCairo(instant, locale, withTime?)`,
  `formatCairoDate(instant, locale)` and the new `formatCairoShort(instant,
  locale)` all take the reader's language as a REQUIRED parameter with no default.
- **Why no default.** A default of `"en"` would let a forgotten argument compile
  and print a latin AM/PM inside an Arabic page, on any of two dozen screens, with
  no test anywhere that would notice. Required turned "find every call site" into
  48 compiler errors — including the five sites that passed `withTime`
  positionally, where `boolean` stopped being assignable. This is ADR-066 §8's
  required-`user`-prop lesson and ADR-067 §10's required-`brand` lesson applied a
  third time; it is now the house rule for anything a screen can forget.

### 3. ARABIC IS RENDERED IN ARABIC — and that is a bidi decision, not a taste one
- **Decision.** Arabic formats through `ar-EG-u-nu-latn`: Arabic month name,
  Arabic comma (U+060C), LATIN digits, and CLDR's own markers — **ص** (from
  صباحًا) and **م** (from مساءً) — never a latin AM/PM. English keeps `en-GB`, so
  its DATE is byte-identical to what it printed before and only the clock changed;
  the marker is upper-cased, because `en-GB` emits `"pm"` and nobody writes that
  on a screen.
- **The alternative was to keep the English date and swap only the marker.** It
  is broken, and not subtly. `"20 Aug 2026, 6:30 م"` is a bidi-mixed string: in
  an RTL paragraph the Unicode bidi algorithm puts the lone Arabic character to
  the LEFT of the latin run, so it renders as `م 20 Aug 2026, 6:30` — the marker
  torn off the time and parked against the date. The usual fix, a CSS isolate at
  the call site, is unavailable here: the formatted value is routinely
  concatenated into a longer sentence (`"Next: …"`, `"Due … · Call"`) before it
  reaches the DOM, so there is no element to wrap. A natively Arabic string has
  no mixed run to reorder.
- **The honest cost.** Dates in the Arabic UI now read in Arabic. That is a
  visible change nobody asked for, and it retires a rule an existing spec comment
  recorded as deliberate ("the date itself renders through the one en-GB formatter
  in both locales"). It is flagged for founder confirmation. The alternative was
  not "leave Arabic alone" — it was a half-Arabic system where the To-Do heading
  says `29 Aug 2026` and the row underneath says `29 أغسطس 2026، 4:45 م`, which is
  worse than either consistent answer.
- **Latin digits, deliberately.** `ar-EG` alone would emit Arabic-Indic `٦:٣٠`.
  Every other number in the CRM is latin (`money.ts`, `groups.ts`, and
  `LeadChat`'s own formatter already used `-u-nu-latn`), so Arabic-Indic here
  would be the only place in the product that used them. Two DATE-only surfaces
  outside this change still use bare `ar-EG` and so print Arabic-Indic — the
  B-Systems dashboard's weekday heading and the accounting month label. They carry
  no clock, so they are out of scope; naming them here so the inconsistency is
  known rather than discovered.

### 4. THE STRING IS ASSEMBLED FROM PARTS, NOT TAKEN FROM `.format()`
- **Decision.** The output is built from `formatToParts`, normalising the
  separator before the day period to a plain U+0020 and upper-casing the English
  marker.
- **Why.** ICU ≥ 72 emits U+202F (NARROW NO-BREAK SPACE) before the day period in
  several locale/version pairs. Taken from `.format()`, a Node or base-image bump
  would turn every `"2:30 PM"` assertion in the suite red with no code change —
  and the failure would read like a spacing typo rather than an ICU upgrade. A
  unit test asserts the codepoint, so the guard is a test rather than a memory.

### 5. THE ONE PLACE A FORMATTED TIME IS STORED
- **Decision.** The meeting-request notification body in `services/leads.ts` no
  longer concatenates the raw form values (`"2026-09-20 14:00"`). It reformats
  from the INSTANT — `formatCairo(cairoToUtc(date, time), "en")` — so the Cairo
  and DST correctness of `cairoToUtc` is preserved rather than string-munged away.
- **English, deliberately.** That body never passes through `tFor`; it is a
  stored English sentence, and it is copied verbatim into the web-push payload.
- **It is not retroactive, and must not be.** Rows written before this change keep
  their 24-hour text forever, so the bell will show both shapes side by side while
  old notifications live. A notification body is a record of what was SENT, not a
  rendering of current state; a migration that rewrote it would be rewriting
  history.

### 6. WHAT WAS DELIBERATELY LEFT ALONE
- **Eleven `<input type="time">` fields.** The browser renders the picker in the
  viewer's OS locale, not the app's, and always submits `"HH:mm"`. A founder on a
  24-hour device will therefore type into a 24-hour picker and read a twelve-hour
  result. Hand-rolling a picker to "fix" that would break native mobile pickers,
  keyboard entry, autofill and screen readers, and would put a second time parser
  next to the wire regex. Accepted and recorded.
- **The wire regex** `/^\d{2}:\d{2}$/` in `services/groups.ts`. Relaxing it to
  accept `"2:30 PM"` because the UI now shows that would open a DST-ambiguous
  parsing surface and break `cairoToUtc`'s `split(":")`.
- **`formatCairoDate`'s date-only output in English**, byte-for-byte — the
  printable commission statement is entirely date-only and does not change at all
  in English.
- **Every `cairoToUtc` / `utcToCairo` argument and expectation in the tests.**
  Those are the wire, not a rendering. Two of them (`groups.test.ts`,
  `follow-up-time.integration.test.ts`) assert that a posted `00:30` on Egypt's
  spring-forward day is STORED as `01:30`; reformatting those to `"1:30 AM"` would
  have been a category error.

### 7. ONE CLOCK, ENFORCED BY THE DIRECTORY
- **Decision.** A sweep test (`src/lib/datetime.sweep.test.ts`) walks `src/app`
  and `src/components` and fails any file that renders a time of its own. The
  only legal home for a clock is `src/lib/datetime.ts`.
- **Why it earned its place immediately.** `LeadChat` had been carrying its own
  formatter, and — having never set `hour12` — printed 24-hour in English and
  12-hour in Arabic. One component, two answers, for months, with nothing able to
  notice. It now calls the shared `formatCairoShort`. This is the ADR-066 /
  ADR-067 sweep pattern a third time: make the directory the assertion, because
  "we changed it centrally" is only true until somebody adds the next screen.
- **It is enforced TWICE, because the first draft leaked (review, Run 080).**
  The original sweep was a single blocklist — "builds `Intl.DateTimeFormat`,
  `toLocaleTimeString` or `toLocaleString(`" AND "asks for `hour` / `hour12` /
  `hourCycle`" — and a blocklist of spellings only ever catches the ones its
  author thought of. Three real clocks walked straight through it, each
  confirmed by adding a probe component and watching the suite stay green:
  - `toLocaleDateString(locale, { hour: "numeric" })` — a real clock, and
    `toLocaleString(` is **not** a substring of `toLocaleDateString(`, so the
    formatter half never even fired. This is the exact API the codebase already
    uses at `b-systems/(app)/page.tsx`, so the hole was over the live case.
  - `{ dateStyle: "medium", timeStyle: "short" }` — renders `20 Aug 2026,
    14:30`, byte-identical to the 24-hour string the rule exists to keep out,
    while naming neither `hour` nor `hour12` nor `hourCycle`.
  - a bare `new Date(x).toLocaleString("en-GB")` — a clock with no options
    object at all, so no option-name rule can ever see it.
  Commit `c578558`'s message claimed "a sweep test now fails any screen that
  builds a clock of its own"; for those three that was false.
- **The fix is a pattern PLUS an inventory.** The hour rule stays (widened with
  `toLocaleDateString` and `timeStyle`, and it exempts nobody). Beside it sits
  an INVENTORY test: the complete set of files under the two roots that touch
  any date/time locale API must equal a short allowlist, each entry carrying a
  written reason. A new formatter fails until somebody either routes it through
  `datetime.ts` or adds itself on purpose — which is the only version of "make
  the directory the assertion" that survives an API nobody predicted.
- **What that surfaced.** The allowlist now holds exactly three files, and
  writing it down is itself the point: the B-Systems dashboard's weekday
  heading (a date with no clock — `formatCairoDate` offers no weekday — and one
  of the two bare-`ar-EG` Arabic-Indic surfaces §3 names as known), and two
  `Number.prototype.toLocaleString` money/counter sites that merely share the
  method name. The two number entries are pinned by a further assertion — they
  hold no `Date` at all — so an allowlist slot cannot quietly become a clock.
  §3's "known inconsistency" is now enforced by the suite instead of remembered
  by this document.

### 8. THE NEGOTIATION RESPONSE DATE GETS ITS OWN TO-DO KIND
- **Decision.** `TodoKind` gains `"negotiation_response"`, labelled **"Check their
  response"** / **"التحقق من ردّهم"**. It is emitted instead of `"follow_up"`
  when the follow-up record's stored `context` is `after_negotiation`.
- **No migration, and no new state.** `FollowUp.context` has carried
  `after_negotiation` since the founder's same-stage request — written by the
  `negotiation_follow_up` action, trigger `NEG-DUE`. The board already
  distinguished it ("Response due: …"); only the To-Do did not. The split is a
  LABEL over an existing record.
- **The discriminator is the RECORD's context, never the lead's CURRENT stage.**
  A response date is answered and the deal moves to Won or Lost the same
  afternoon. Reading the stage would make the Done row rename itself to
  "Follow-up" as soon as the deal moved — rewriting what the person actually did
  today. The context does not move, so the row keeps its name. Both the live
  projection and the Done derivation read it, and each site is independently
  covered (reverting either one alone turns a test red).
- **Which of his three phrasings.** He offered "see their response" / "check their
  response" / "check with them". "Check their response" was chosen as the one that
  is an instruction and still fits a chip; flagged for his confirmation.

### 9. THE NEW KIND GAINS NOBODY ANYTHING
- **Decision.** `keyFor` maps `negotiation_response` onto the SAME
  `{ followUpId }` unique key, and `setTodoDone` routes it through the SAME
  follow-up branch.
- **Consequences, all of them deliberate.** The today-window, archived, liveness
  and brand walls are INHERITED rather than re-implemented, so the new row cannot
  drift from the rule the projection uses. The checkbox writes the same row, so no
  second mark can exist for one record, and an older client still posting
  `"follow_up"` for one of these ticks exactly what it always did. The projection
  normalises the mark key the same way, so a row that was ticked does not reappear
  unchecked merely because its label changed.
- **`requireLeadAccess` is untouched**, so the wall is the wall it always was: an
  agent is still refused another owner's response row, and a B-Systems admin still
  cannot reach a ByteForce record through it.
- **ByteForce's endpoint refuses the word outright.** Its zod enum stays
  `["follow_up", "meeting"]`. That pipeline has no negotiation stage, so its To-Do
  can never emit the row — and a two-member enum is a permanent proof of it rather
  than a comment somebody has to keep true.

- Resolves: completes the founder request whose shell/routing/nav/access half is
  ADR-067; extends ADR-061 (the today-only window), ADR-062 (the checkbox and the
  Done section) and ADR-063 (the per-row clock, which is what makes a bare date
  and a chosen time distinguishable in the first place); applies ADR-066 §8's
  required-argument rule to the display layer.
- Status: Accepted. Two items flagged for founder confirmation in PROGRESS Entry
  064 — Arabic dates now render in Arabic, and the wording chosen for the
  negotiation row.

## ADR-069 — 2026-08-29 — The WhatsApp chip goes GREEN, and the mark is the RECORD's
- Context: the founder, verbatim and in one breath:

  > *"when I click on the WhatsApp button, it should turn to be green to signal
  > that I already sent WhatsApp to that prospect or to that lead, and it signals
  > not just for my user, for any user that we have contacted this lead through
  > WhatsApp. So it turns green or something. Just change its color. If it's not
  > green right now, turn it green to signal that we did our due diligence and
  > sent them WhatsApp message."*

  Read plainly this is a colour change. It is not: the sentence "not just for my
  user, for any user" makes it a shared, persisted fact about the record, and the
  word "green" collides with a standing brand ruling. Both halves are decided
  below, and a third question nobody asked but the change forces — what happens
  to the LINK while the mark is being written.

### 1. THE MARK IS ON THE RECORD, NEVER ON THE VIEWER
- **Decision.** Three columns on `Lead` and three on `PartnerProspect`:
  `whatsappSentAt`, `whatsappSentById` (a real `SET NULL` FK to `User`), and
  `whatsappSentByLabel`. Nothing per-viewer, nothing in `localStorage`, no
  join table.
- **Why not browser storage.** It is the fastest possible implementation and it
  is the one thing the request explicitly rules out: a mark in the founder's
  browser tells his team nothing, and disappears when he opens the CRM on his
  phone. "It signals not just for my user" is the requirement, not a nicety.
- **Why not a join table keyed by (user, record).** That answers "did *I* message
  them", which is a different question and would leave the chip's colour
  depending on who is looking — the exact confusion the request exists to remove.
- **Two record kinds, because two record kinds wear the chip.** The WhatsApp
  control sits beside every Call control: the CRM board cards (both companies),
  the lead detail, the phone-first call sheet, the partner/agent board cards and
  their detail, the partner directory and the Agents list. The first three read a
  `Lead`; the rest read a `PartnerProspect` (see §7 for the two that reach it
  indirectly). Those are all the records there are.
- **The name is stored beside the FK**, the `LeadComment.authorLabel` /
  `Statement.closerLabel` convention. ADR-049's permanent deletion releases the
  FK, and without the denormalised copy the chip would degrade from "WhatsApp
  sent by Omar on 3 Sep 2026" to "WhatsApp sent on 3 Sep 2026" the day Omar
  leaves — losing exactly the accountability the founder asked for. A test
  deletes the sender and asserts the words survive.

### 2. THE FIRST MESSAGE IS THE ONE THAT IS KEPT — AND THE WRITE TOUCHES NOTHING ELSE
- **Decision.** The write is CONDITIONAL — `whatsappSentAt IS NULL` in the WHERE
  — so a second press changes nothing, and the endpoint returns the FIRST record
  to whoever pressed second.
- **It is a RAW `UPDATE`, and that is load-bearing** (review gate, Run 083).
  Prisma applies `@updatedAt` CLIENT-side, so `updateMany` stamps
  `updatedAt = now()` on a record whose pipeline state this press never touched,
  and two things in this repo ride on that column: undo's integrity FINGERPRINT
  (`undo.ts` refuses an inverse whose `updatedAt` moved, so the founder's pending
  "Undo — flagged as no answer" would 409 for ever after he opened WhatsApp, and
  would keep being offered, because `performUndo` consumes inside the transaction
  that then throws) and the boards' `orderBy: { updatedAt: "desc" }` (the card
  would jump to the top of its column for a message we sent).
  `normaliseProspectStages` in `backup.ts` is raw for exactly this reason; this
  is the same discipline, and its comment states the hazard in the same words.
- **And therefore NO `invalidateUndo`.** ADR-045's honesty rule — a non-undoable
  mutation retires the actor's pending entries — exists so the button never
  offers an inverse that cannot apply. With `updatedAt` untouched the inverse
  still applies, the pill names the action it will revert, and no `undoLead`
  branch writes the WhatsApp columns, so undoing leaves the mark standing.
  Consuming the entry would have thrown away a working Undo as the price of
  opening WhatsApp. Two integration cases pin it: `updatedAt` unchanged on both
  record kinds, and a real `performUndo` applying after a press.
- **Why conditional and not read-then-write.** Two people on the same card, or
  one person on a phone and a laptop, are an ordinary Tuesday here. A
  read-modify-write lets the later press overwrite the earlier one, so the card
  would credit whoever pressed most recently — which is not what "we already
  sent them WhatsApp" means. The `WHERE … IS NULL` makes the loser match no row
  at all, which is the same discipline ADR-064 applied to the no-answer tally
  with `{ increment: 1 }`. A test races two presses and asserts the row is
  internally consistent (the id and the label belong to the same person) rather
  than merely non-null.
- **The most recent press IS tracked — in the ActivityLog, not in a second pair
  of columns.** Every press writes its own `whatsapp_sent` row with its own actor
  and instant, so "who messaged them last, and how many times have we" is
  answerable from the card's own History, which already renders it. Two more
  columns would have had to argue with the first pair for the chip's one
  sentence, and the chip has room for one answer. This is the cheaper half of
  ADR-064's lesson: keep the tally where a tally belongs.

### 3. THERE IS NO UNMARK, AND NO STAGE MOVE CLEARS IT
- **Decision.** Nothing removes the mark. A stage change does not clear it (the
  ADR-039 no-answer flag *is* cleared by a stage move; this is deliberately not
  that kind of flag), archiving does not clear it, and there is no button.
- **Why.** He asked for a signal that the due diligence was done. A signal that
  quietly erases itself is worse than no signal, because the team would stop
  trusting it and start re-messaging people. If an unmark turns out to be needed
  — a mis-click, a wrong number — it is a separate request with its own audit
  question ("who un-said it?"). **Flagged for founder confirmation.**
- **An ARCHIVED lead can still be marked**, which is the one place this departs
  from the house `assertNotArchived` habit. Archiving soft-hides a CARD; the mark
  records something that really happened. And the mark is fire-and-forget by
  design (§4), so refusing it here would be a silent no-op rather than a message
  to anybody.

### 4. THE LINK IS NEVER BLOCKED — THE MARK IS A SIDE EFFECT
- **Decision.** `preventDefault` is never called on any path. The anchor
  navigates natively exactly as it did before. The mark is dispatched with
  `navigator.sendBeacon`, falling back to `fetch(…, { keepalive: true })`, and
  every failure is swallowed.
- **Why sendBeacon and not a plain fetch.** Pressing this chip immediately hands
  focus to a new tab, and a browser is entitled to abandon an in-flight `fetch`
  from a page that is losing focus or being frozen. `sendBeacon` hands the
  request to the BROWSER, which delivers it independently of the page's life —
  which is the entire reason the API exists. `keepalive` buys the same guarantee
  where `sendBeacon` is missing, or where it returns `false` because its queue is
  full.
- **Nothing is awaited, and no `router.refresh()` fires.** A refresh would put a
  full server round-trip in the path of every WhatsApp press for a cosmetic gain,
  and it would RACE the mark: the refreshed render can easily be the pre-press
  one, which would un-green the chip under his hand. Instead the chip carries a
  STICKY optimistic state — once green in this tab it never goes back — and the
  who/when sentence arrives on the next real load.
- **That optimistic state is the RECORD's, not the element's** (review gate).
  It lives in a module-level set keyed by `markUrl` that every chip subscribes to
  (`useSyncExternalStore`), because one screen can print the chip more than once
  for one record — the prospect detail has the header chip and another beside
  every number it lists. Per-chip `useState` left the siblings plain until the
  next server render, which is §6's confusion reappearing inside §6's component.
- **The paint is OPTIMISTIC, and the code now says so.** `sendBeacon` returns
  true when the request is QUEUED and the `fetch` fallback is not awaited, so an
  offline press and a 500 both paint green; only a dispatch that fails
  SYNCHRONOUSLY leaves the chip plain. That is this section's trade, not a
  delivery guarantee, and the next real load shows the truth.
- **The honest cost, stated.** An offline press opens WhatsApp and records
  nothing. That is the correct trade: a missed mark is recoverable (press it
  again next time), a WhatsApp button that hesitates or throws an error is the
  founder's most-used control feeling broken.
- **A middle-click marks too** (`auxclick`, button 1 only — button 2 is the
  context menu, which opens nothing and so marks nothing). Without it the chip
  would "sometimes not turn green" for no reason a user could see.

### 5. GREEN — THE SECOND EXCEPTION TO THE NO-GREEN RULING, WRITTEN DOWN LIKE THE FIRST
- **The standing rule.** ADR-031-Resolution R4: *"REJECTED — the B-brand 'no
  green anywhere' rule stands"*; `--color-success` is in-palette in every scope
  (ByteForce violet, B-Systems indigo, neutral ink). The one exception is the
  ADR-054 addendum's accounting green, fenced to `.acct-chip--good` and
  `.row-toggle--acct-settled`.
- **Decision.** A new, separately-named pair — `--color-contact-made` /
  `--color-contact-made-tint` — declared in ALL THREE scopes
  (`branding/byteforce`, `branding/b-systems`, `src/themes/neutral.css`),
  identical in both brands, spent by exactly ONE class: `.wa-sent`.
- **Why not simply reuse `--color-acct-positive`.** Because that pair is fenced
  BY NAME to the accounting module, and the fence is load-bearing: the brand test
  asserts the `--color-acct-*` set is EXACTLY those two names, and the ADR-054
  addendum records the scope they may be spent in. Spending them on a CRM chip
  would quietly retire a rule that is currently doing work, and would tie the CRM
  chip's colour to any future change to the accounting pills.
- **Why the SAME VALUES (#1B7A44 / #E6F4EC).** The product should have exactly
  one green. Two greens would be a design accident nobody chose. So: one green,
  two fences, each named for its own domain, each independently revocable.
- **Contrast, in both brands.** #1B7A44 on #E6F4EC is **4.73:1** — AA for normal
  text, which the chip's 10px mono uppercase is. The pair is identical in both
  brands, so there is no second number to check; an e2e reads the PAINTED
  `background-color` and `color` off the live chip in both companies, which is
  the only check that catches the ADR-054-addendum failure mode (a token declared
  outside its `[data-brand]` block resolves to nothing and the chip silently
  stays grey with a green CI).
- **NEVER COLOUR ALONE**, which is the condition this exception is granted under,
  the same as the accounting one. The chip additionally: renders a ✓, takes
  `aria-label` = `title` = *"WhatsApp sent by Omar on 3 Sep 2026"*, and carries
  `data-wa-sent`. An UNMARKED chip's accessible name is byte-identical to what it
  was before this change ("WhatsApp" on the cards, "Message on WhatsApp —
  {number}" on the call sheet), so no existing string or assertion moved.
- **A MARKED chip COMPOSES where the rest label carries more than the sentence**
  (review gate). On eight surfaces the rest label is the bare word "WhatsApp",
  which the sentence already opens with, so the sentence stands alone. On the
  CALL SHEET the rest label is the only place the verb and the number are spoken
  — "Message on WhatsApp — 01001234567" — so swapping it for the state sentence
  told a screen-reader user the state and no longer told them what the button
  does. That surface names itself `restLabel — sentLabel`, and prints the
  sentence in VISIBLE words under the button as well: `title` is a hover tooltip,
  and this is the one screen built to be used on a phone.
- **The sentence is built SERVER-SIDE**, through `formatCairoDate`. ADR-068 §7's
  sweep makes `src/lib/datetime.ts` the only legal home for a rendered clock, and
  a chip that formatted its own date on the client would be the next `LeadChat`.
  Date only: the chip answers "have we done this yet", and the exact minute of a
  message sent three weeks ago is noise on a hover — the History has it.

### 6. ONE CHIP COMPONENT, BECAUSE E WAS THE POINT
- **Decision.** Every surface renders the same `WhatsappChip`; the variants
  differ only in the `className` they are handed (`card-dial` on the boards and
  the number rows, `btn-ghost` on the two detail headers, `call-cta call-cta--wa`
  on the phone-first sheet) and in their children. `.wa-sent` is a colour-only
  modifier that rides on top of whichever base class, so no card reflows when the
  mark lands.
- **Why one component rather than a green class sprinkled per surface.** "A chip
  that is green in one place and plain in another is exactly the confusion he is
  trying to remove." Nine call sites with the same three-line beacon dance would
  drift within a month; one component cannot.
- **The label builder lives in a separate, NON-client module**
  (`components/shared/whatsappMark.ts`). A plain function exported from a
  `"use client"` file cannot be CALLED by a server component — it arrives as a
  client reference — and every surface but the boards is a server component.

### 7. THE WALL IS THE READ WALL, SERVER-SIDE, DERIVED FROM THE SESSION
- **Decision.** Three endpoints, each behind exactly the guard that already
  governs READING that record:
  `POST /api/b-systems/leads/[id]/whatsapp` → `requireLeadAccess`;
  `POST /api/byteforce/leads/[id]/whatsapp` → `requireBrandStaff("byteforce")`
  plus the service's brand-scoped lookup;
  `POST /api/b-systems/partners-pipeline/[id]/whatsapp` → `requireBsAdmin`.
- **Why "anyone who can see it may mark it".** The person doing the messaging is
  the person looking at the card. A narrower rule would mean a sales rep messages
  a lead and cannot say so, which produces exactly the false "nobody has
  contacted them" the founder is trying to kill. It is not a widening: an agent
  still cannot touch another agent's lead, sales still cannot touch an
  agent-owned one, and `/api/byteforce` still cannot see a B-Systems row.
- **`requireBsAdmin`, not `requireProspectCreator`, on the prospect.** The
  data-entry role can CREATE a card but has no screen that displays one (ADR-051
  gives it two Add buttons and nothing else), so admitting it here would have let
  it mark records it cannot see — the widening this decision exists to avoid.
- **The actor comes from the session and the request carries NO BODY at all.**
  There is therefore nothing for a client to claim, and no Zod schema — an
  empty-body parse would 400 the very `sendBeacon` shape the endpoint exists to
  receive. A test posts a body naming somebody else and asserts it is ignored.
- **The two indirect surfaces, and the one honest gap.** A partner directory row
  has exactly one card behind it (`Partner.prospectId` is required and unique),
  so the directory reads and writes that card's mark and the two screens can
  never disagree. An AGENT in the Agents list is reached through
  `User.agentProspect` — which exists for every agent minted from a board card
  (PP-4a) and **does not exist for an agent who signed himself up**, because
  `signupRep` creates a `User` + `PortalRep` and no card. Those agents' chips
  stay plain links with nothing to mark, because there is no record anywhere to
  carry the mark. **Flagged for founder confirmation:** extending the mark to the
  agent profile itself is the fix, and it is a third record kind.

### 8. THE MIGRATION, AND WHY IT HAS NO BACKFILL
- Six nullable columns, two indexes over the new FKs (the ADR-051
  `Lead_createdByUserId_idx` precedent — without them every permanent account
  deletion sequentially scans both tables), two `SET NULL` foreign keys. Every
  statement is `IF NOT EXISTS` / catalogue-guarded, the house rule since ADR-064,
  so `scripts/start.mjs`'s retried `migrate deploy` can replay a half-applied
  deploy.
- **No UPDATE, deliberately.** NULL means "nobody has messaged them", which is
  the honest answer for every row that exists: the system had no way to record a
  WhatsApp message before today. ADR-063's and ADR-064's migrations both carried
  backfills because an older column's meaning had to be carried forward; there is
  no older column here, and a backfill would be inventing due diligence that
  never happened.
- **Backup/restore therefore needs NO restore twin** — the ADR-066 reasoning, not
  the ADR-063/064 one: the column DEFAULT *is* the right answer for a pre-ADR-069
  payload. Both cases are pinned by tests (a modern round-trip preserves the
  mark; a payload with the keys stripped restores as "never messaged"). No entry
  is added to `MODELS` or `resetDb` because no TABLE is added; `whatsappSentById`
  is a `User` FK and `user` is already the first entry in the restore order.
- Proved on a THROWAWAY database (never `.pgdata/dev`): applied to a virgin
  cluster, `migrate deploy` run twice, the migration file itself replayed by hand
  twice with the catalogue then showing exactly one FK and one index per table,
  and `prisma migrate diff` reporting **No difference detected** against the
  schema.

- Resolves: the founder request above. Extends ADR-054's addendum (the green
  exception pattern, now applied a second time), ADR-049/ADR-051 (FK + label
  survival), ADR-064 (atomic writes over read-modify-write), ADR-066 (default-is-
  the-answer, so no restore twin), ADR-067 (both companies' boards render the
  same chip through one merged shell) and ADR-068 §7 (the one clock).
- Status: Accepted. Two items flagged for founder confirmation — no unmark
  exists, and a self-signed-up agent has no record to carry the mark.

## ADR-070 — 2026-08-29 — The Data Vault gains a LINKS section: a saved URL is a Form with two more fields

- Context — the founder, in Arabic, faithfully:

  > The Vault today is split into sections — Sheets, Forms, Archive and others.
  > I want a NEW section for saving the important, repeated links we keep
  > needing to find again: a portfolio, a content calendar, a video used over
  > and over, a Google Drive folder or Sheet, a document, an image, a website, a
  > reference, or any other URL. Call it **Links**, or **Resources** if that
  > reads clearer.
  >
  > Adding a link shows a simple form with five fields: **Link Name** (a clear
  > name — "ByteForce Portfolio"), **URL**, **Company** (ByteForce or B
  > Systems), **Category** — with ready SUGGESTIONS to help me classify it
  > (Portfolio, Content Calendar, Reference, Social Media, Marketing, Project,
  > Assets, Other) *and the ability to type a new category when none of the
  > suggestions fits* — and **Type**: what is behind the link (Video, Image,
  > Document, Sheet, Form, Folder, Website, Other).
  >
  > After adding, the link appears in the section as a card or row reading
  > something like: Link Name — Company — Category — Type — Open Link, so I can
  > open it straight from the Vault. I must also be able to **Edit, Delete and
  > Open**.
  >
  > The purpose: so the Vault is not only a place for Sheets, Forms and Archive,
  > but also a central place to keep any important or repeated resources and
  > links we use constantly, instead of hunting for them every time.

  Read plainly this is a sixth section on a module that already has five, and
  most of it is: the shape he describes already exists here. `VaultForm` is a
  company-tagged named URL with an http/https rule, a duplicate-URL handshake,
  notes, and archive-not-delete. Four things in the request are NOT already
  answered, and each gets a section below: the NAME, the word **Delete**, the
  free-text **Category**, and the fact that a stored URL is untrusted input
  rendered into a live anchor.

### 1. IT IS NAMED **LINKS**, AND *RESOURCES* IS ONE WORD AWAY
- **Decision.** The section, the route (`/vault/links`), the API namespace
  (`/api/vault/links`), the model (`VaultLink`) and the tab all read **Links** /
  **الروابط**.
- **Why, of his two.** Both are reasonable and he offered both. *Links* is
  literal: every row in this table is a URL and nothing else, so the name
  describes the contents exactly and can never drift. *Resources* is the wider
  word — it would fit a section that also held uploaded files, which is what
  Documents and Sheets already are, so choosing it would blur a boundary the
  module currently keeps sharp.
- **Renaming is cheap, deliberately.** Every visible string is `vault.tabLinks`
  / `linksTitle` / `linksSub` in one dictionary; the route and the table name are
  not visible to him. If he prefers *Resources*, it is an edit to three Msg pairs
  and nothing else. **Recorded here so the choice is his to reverse.**

### 2. HE WROTE "DELETE". IN THIS MODULE THAT WORD HAS MEANT **ARCHIVE** SINCE ADR-053
- **Decision.** The row action is **Archive**, identical to the one on Forms and
  Sheets: it leaves every list and count, keeps every field, appears in the
  Archive tab under its own **Links** heading, and restores in one click. There
  is no hard delete for a vault link and there must never be one.
- **Why this is not us overruling him.** ADR-053's rule is *"nothing in the vault
  is hard deleted, anywhere"*, and **Archive is one of the sections he himself
  listed** in the first sentence of this very request. A link that vanished for
  good would be the only record in the module that could, and the founder who
  asked for "a central place to keep the things we use constantly" is not well
  served by a button that destroys one.
- **It is SAID, not substituted quietly.** The CHANGELOG says it in his words,
  the commit message says it, and PROGRESS Entry 067 carries it as
  **Needs founder confirmation**. If he meant destroy-for-good, that is a
  separate decision with its own audit question (who deleted it, and can anyone
  tell it ever existed) and it is one line of service code away.
- **Consequences that came free.** `vault_link` joins `VAULT_ARCHIVE_KINDS`, so
  it inherits the whole archive apparatus without new code: the shared
  `setVaultArchived`, the read-only-when-archived rule (ADR-043 hardening), the
  activity log's archive/restore verbs, and **undo** — archiving a link is
  undoable exactly like archiving a form, through the same snapshot inverse.

### 3. THE MODEL IS `VaultForm` WITH TWO COLUMNS ADDED, ON PURPOSE
- **Decision.** `VaultLink` = company, name, url, **category**, **type**, notes,
  archived + archivedAt, timestamps, and the same two indexes (`[company,
  archived]`, `[url]`) plus one for the new filter (`[category]`).
- **Why not something cleverer.** The founder's mental model is "another kind of
  thing in the Vault", so a Links row must land where a Form row lands: same
  company filter, same newest-first order, same duplicate-URL warning, same
  Edit/Archive pair, same guard, same brand behaviour under `?company=`. Copying
  the neighbour is what makes it feel built-in rather than bolted on, and it is
  why this ADR is short: almost every question was already answered next door.
- **The duplicate-URL HANDSHAKE is inherited verbatim** (the reference app's
  FR-F08): the same URL on another LIVE link answers **409 naming the clash**,
  and re-submitting with `acknowledgeDuplicate` files it anyway. A warning, never
  a block — one page legitimately lives under two names ("Portfolio" and "What we
  send clients"), and an ARCHIVED link never blocks anything.
- **`notes` is carried over even though it is not one of his five.** Every other
  vault record has it, the global search reads it, and it is optional — so it
  costs him nothing and keeps the section's shape identical to its neighbours'.

### 4. **CATEGORY IS HIS WORDS.** THE EIGHT ARE SUGGESTIONS, AND HIS WORDS ARE NEVER TRANSLATED
- **Decision.** `category` is free TEXT, stored as typed. The eight defaults are
  offered through a native `<datalist>` — the idiom already used in this codebase
  (`roleForms.tsx`, `LeadEventPanel.tsx`) — so he picks one or types a new one in
  the same box, with no bespoke combobox, no keyboard trap and no ARIA of ours.
- **Why not an enum with an "Other → free text" escape.** That is the shape that
  looks tidy and answers the wrong question: it makes his own categories
  second-class, buries them all under one label, and cannot filter by them.
  He asked for the ability to type a new one in the same breath as the
  suggestions, which means the typed one has to be a first-class value.
- **A STORED CATEGORY IS NOT TRANSLATED, IN EITHER DIRECTION.** The eight
  SUGGESTIONS carry Arabic (they are ours, offered while he chooses), but the
  moment a value is stored it is HIS text, and it renders **verbatim** in both
  languages — in the row, in the filter, in the search results. Anything else
  would be the system putting words in his mouth: we cannot translate "Investor
  Deck Q4", and a half-translated list is worse than an untranslated one. The
  corollary is honest and stated: a category he types in Arabic stays Arabic on
  the English screen. An e2e asserts both halves on one page.
- **ONE liberty, and only one: near-duplicate FOLDING.** Whitespace is trimmed
  and inner runs collapsed, and a category that differs from one already on file
  only by CASE adopts the spelling on file ("portfolio" the week after
  "Portfolio" is the same category to a human and two rows to a database, and a
  filter offering both is exactly the hunting this section exists to end). A
  genuinely new word is stored exactly as typed. The first spelling wins — the
  scan is ordered by `createdAt`, so the list cannot churn.
- **The fold is done in JS, NOT with Prisma's `mode: "insensitive"`.** That
  compiles to `ILIKE` on Postgres, where a `%` or `_` inside a category HE typed
  would silently become a wildcard and could adopt an unrelated spelling. A
  read-only FILTER can live with ILIKE; the write path that decides what gets
  stored cannot.
- **Archived rows still own their spelling** (the canonicalise scan reads every
  row) while the OFFERED list reads live rows only — so archiving the last link
  in a category retires the category, and restoring it later cannot split the
  word in two.

### 5. THE URL IS UNTRUSTED INPUT, AND THE SERVER IS THE WALL
- **Decision.** The stored address must be `http:` or `https:`, validated
  SERVER-SIDE by the module's existing `zHttpUrl` — the same atom Forms, Sheets
  and task result links already use. `javascript:`, `data:`, `ftp:` and a
  scheme-relative `//host` are all refused before anything is written.
- **Why the existing rule and not a new one.** A second URL rule in the same
  module is a second thing to keep correct; the reference app's BR-01 is already
  here, already tested, and already the thing every other vault URL passes.
- **Why it matters MORE here than on Forms.** This section's entire purpose is
  that he clicks these links, often, from a page he trusts. A `javascript:` URL
  rendered into an `href` is a cross-site-scripting payload with a click on it.
  The browser's `type="url"` is a convenience and nothing more — an integration
  case posts `javascript:alert(1)` straight at the route and asserts 400 with
  nothing written.
- **Every rendered link opens in a NEW TAB with `rel="noopener noreferrer"`**, so
  the opened page can never reach back through `window.opener`.
- **The HOST is printed under every name**, and the full URL is the anchor's
  `title`. He should be able to see where a link goes before he presses it —
  "drive.google.com" under a name he wrote six months ago is the difference
  between confidence and a leap.

### 6. THE WALL IS THE VAULT'S WALL — ADR-066 INCLUDED, AND PROVED
- **Decision.** The page sits behind `requireVaultPage()`; all three routes sit
  behind `requireVault()`. Nothing new was invented.
- **Which means the per-admin block applies with no extra code**: an admin whose
  `canAccessVault` is false is redirected from `/vault/links` to
  `/no-access?module=vault` and gets **403 naming the Data Vault** from all three
  endpoints, on his very next request, because the flag is read from the live
  User row (ADR-066).
- **Two directory sweeps already guard this by construction** — the ADR-066
  `module-access.integration.test.ts` walks `src/app/api/vault/**` asserting every
  `route.ts` calls `requireVault()` and none calls `requireBsAdmin`, and walks
  `src/app/(vault)/**` for the page guard. The three new routes and the new page
  were covered the moment they were written. On top of that, the wall is proved
  DIRECTLY: an integration case calls all three routes as a blocked admin, and an
  e2e makes a blocked admin through the real Add-user form and walks him into it.

### 7. USEFUL AT FIFTY LINKS, WHICH IS THE WHOLE POINT
- **Decision.** Search (name, category, notes, URL) plus three filters —
  company, category, type — in the neighbours' filter card, with a Clear that
  appears only when something is filtered, and two empty states: *"No links
  yet…"* when the section is empty and *"No links match these filters."* when it
  is not. An empty section and a filtered-to-nothing section are different facts,
  and telling him "no links yet" while he holds two filters would be a lie.
- **The CATEGORY FILTER is built from what is on file**, not from the eight, so
  it only ever offers categories that will actually return something.
- **Links join the vault-wide search box and the overview tiles**, so the module's
  one search reaches them and the landing page counts them. The section is part of
  the Vault, not a room off the side of it.

### 8. THE MIGRATION
- One `CREATE TABLE IF NOT EXISTS` and three `CREATE INDEX IF NOT EXISTS`, the
  re-runnable house shape since ADR-064 (`scripts/start.mjs` retries `migrate
  deploy`). No backfill and no other table touched: a brand-new table with no
  legacy shape to repair.
- **No restore twin in either backup**, the ADR-066/ADR-069 reasoning: a payload
  taken before today simply has no `vaultLink` key, which the `?? []`
  missing-table rule already handles. The entry is added to `MODELS` (global) and
  `VAULT_MODELS` (module) so the table is EXPORTED at all, and to `resetDb`. It
  has no relations in either direction, so the FK-safe ordering in all three
  places is indifferent to where it sits.
- Proved on a THROWAWAY cluster (never `.pgdata/dev`, never the vitest/e2e
  ones): virgin `migrate deploy`, deployed twice, the file replayed by hand
  twice, the catalogue then showing exactly one `VaultLink` and its three indexes
  plus the primary key, an Arabic category round-tripping through a real INSERT,
  and `prisma migrate diff` reporting **No difference detected**.

- Resolves: the founder request above. Extends ADR-053 (the Vault module and its
  archive-not-delete law), ADR-054 (the module shell, its nav and its own
  export/import), ADR-043 (archived records are read-only), ADR-045 (archive is
  the undoable mutation) and ADR-066 (the per-admin module wall).
- Status: Accepted. Two items flagged for founder confirmation — his "Delete"
  became the Vault's Archive, and the section is named Links rather than
  Resources.

### ADR-070 — Addendum (2026-08-29, review round) — what the fold owed him, and where the URL rule stopped being true

Eight reviewer findings against the two Links commits. Six were real and are
fixed below; the numbering follows the sections above. Nothing here changes a
decision — each item is the section's own rule made true in a place it was not.

**§4a — OUR OWN EIGHT ARE ONE CATEGORY IN TWO LANGUAGES, NOT TWO.**
`canonicalise()` folded by raw string, so the two halves of a suggestion pair
never met: with `Portfolio` on file, picking the Arabic suggestion `بورتفوليو`
stored a *second* category, the filter offered both, and each held half his
links. The language toggle sits on this very page, so this was one click away —
and it was **our vocabulary** producing the exact near-duplicate the fold exists
to end, which the commit message had promised it would not. Fixed by matching
the suggestion **pair**: if the typed value is one of our eight in either
language, whichever half is already on file is adopted; only when neither is
does the half he picked get stored. This does **not** touch §4's never-translate
rule — that rule is about **his** words, which we still cannot translate and
still fold only within one spelling. These eight are ours, and the honest
consequence is stated: an Arabic screen may show `Portfolio` on a row filed in
English, because the alternative is his portfolio links split across two filter
entries.

**§4b — A CATEGORY'S FIRST SPELLING WAS A LIFE SENTENCE.**
The fold scan ran identically on create and on update, and on an update the
spelling "already on file" is **the row's own**. So editing a link to re-spell
its own category — `investor deck q4` to `Investor Deck Q4` — folded onto the
old spelling, answered 200, closed the modal, and left the row reading exactly
what he had just corrected. With archived rows counted in the scan and no hard
delete in this module, there was **no state in which a typo could ever be
fixed**. Fixed in two parts: the row being edited is excluded from its own scan,
and a deliberate re-spelling (same fold key, different spelling, and **not** one
of our eight) renames the **whole fold group** in the same transaction —
archived rows included, because a row that kept the old spelling would restore
months later and split the category in two, which is the bug the fold prevents.
One category may wear one spelling; a rename is the honest way to change it, and
`portfolio` typed over `Portfolio` is still normalised to ours because those
eight are the system's vocabulary and not his.

**§4c — THE ILIKE CAVEAT APPLIES TO THE READ FILTER TOO.**
§4 said the fold is kept off the write path because `mode: "insensitive"`
compiles to `ILIKE`, and accepted it on the read filter as "a filter matching one
row too many". Measured against a real cluster, that concession was too
generous: Prisma emits `category ILIKE $1`, so `?category=Q4_2026` also returned
`Q4x2026`, and **`?category=%` returned every link in the vault** while the
filter box claimed to hold one category. Not one row too many — all of them. The
filter value is now escaped to a literal (`\`, `%`, `_`), which keeps the
case-insensitivity that is the point of the mode. Proved both ways in the
integration suite and on the page.

**§5 — THE URL RULE WAS TRUE OF THE THREE DOORS, NOT OF EVERY WRITE PATH.**
§5 states the http/https rule absolutely. It holds at all three REST routes —
but a vault backup **import** `createMany`s the rows of a file verbatim without
re-running the schema, so a hand-edited export could seat any string in
`VaultLink.url`, and this is the one page whose entire purpose is that he clicks
them. React refuses to navigate a `javascript:` href on its own, but the rule is
ours to keep and not React's. The anchor is now rendered only for an address
that really is `http:`/`https:`; anything else shows as **not openable** instead
of offering a link that goes somewhere else. The import gap itself is
module-wide (VaultForm and VaultSheet URLs have it too) and is recorded as a
trap rather than fixed here — it is an admin importing a file they chose, and
narrowing it belongs to a decision about the backup format, not to this section.

**§7 — THE FILTER MUST SHOW WHAT IT IS DOING.**
The category select was built from live rows while its `defaultValue` came from
the query, so a filter that is applied but no longer on file — archive the last
link in a category and the page re-renders on the same URL — left the browser
falling back to the first option. The page then read **Category: All** over *"No
links match these filters"*, with only the Clear link to explain it. The applied
value is now rendered as an option of its own: what the box shows is what the
query is doing.

**A11y — THE ACCESSIBLE NAME NOW BEGINS WITH THE VISIBLE WORDS.**
Every Open anchor carried `aria-label="Open {name} in a new tab"` while showing
*Open link*, so the visible label was not contained in the accessible name and
"click Open link" activated nothing by voice (WCAG 2.5.3 Label in Name, Level
A). Recorded at the time only as a Playwright query nuisance. The name now reads
*"Open link — {name} (new tab)"* / *"فتح الرابط — {name} (تبويب جديد)"*: it opens
with what he can see and still says which of fifty links it opens.

**Refuted, with the reason.** Nothing was refuted outright — two of the eight
findings were duplicates of two others (the EN/AR category split and the stale
filter select were each reported twice), and the ILIKE finding, which the earlier
notes had accepted as harmless, was checked against a live cluster before it was
believed.

- Status: Accepted. The two founder-confirmation items above are unchanged.

---

## ADR-071 — 2026-08-31 — THE CALENDAR: the CRM's meetings and each person's own time on one grid, where everybody else's hours read only as BUSY

- Context — the founder, verbatim:

  > The calendar is a page, a new page, which takes all the meetings that is
  > from the meeting settings in the CRM and put it in a calendar, with the
  > ability for every single user to add their own schedule on the calendar.
  > So let's say whenever X is sitting a meeting and Y has to be with in this
  > meeting, the X will look at the calendar and see if Y has any other
  > meetings other than the CRM. It's a personal stuff. It's another offline
  > meeting or something. So all of these meetings could be added individually
  > through the portal or through the calendar, and it is automatically getting
  > every single meeting from the meeting setting column in the CRM.

  And, on the look of it:

  > Sample calendar UI, using also the brand and everything, but nothing crazy.
  > Just the sample UI, good looking, creatively sound, but not that crazy. And
  > of course it has to be functional with the buttons and everything.

  The ask contains a collision the CRM has never had to answer. **SPEC §3 is a
  hard, server-side rule** — an agent or partner may never read another's leads,
  and the To-Do, the boards and every list have enforced it since v1. A calendar
  that put every meeting on one screen would repeal that rule on one page while
  every other page still kept it. But refusing to show a colleague's time would
  refuse the founder the one thing he actually asked for: *is Y free at three?*

  Four decisions were put to him before a line was written. He took the
  recommended option on all four.

### 1. What X sees of Y's day: BUSY BLOCKS, never detail he does not already hold

Every entry carries a **detail level**, decided in `services/calendar.ts` and
never in a component:

- **`full`** — the viewer's EXISTING scope already reaches this record. The same
  wall as `requireLeadAccess` and the To-Do's `leadWhere`, not a second one:
  admin all, sales the internal bucket, agent/partner their own, ByteForce staff
  every ByteForce lead.
- **`busy`** — a time and a name. No title, no href, no note, no lead id, no
  mode, no outcome.

A busy entry is **built**, not stripped: `busyMeeting` and `busyPersonal`
construct the object with those fields null, so a field that has to be REMOVED —
the kind that survives the day somebody adds a new call site — does not exist
here. `calendar.integration.test.ts` asserts the negative directly, and every
case seeds somebody ELSE's record first: a test that seeded only the viewer's
own rows would pass just as happily against a service with no scope predicate at
all, which is exactly the bug worth catching.

**Nobody gains a byte.** The calendar reads the same records under the same
wall and answers a narrower question about the ones it may not show. Same shape
of argument as ADR-067's `companiesFor` ("NARROWING ONLY — never a grant") and
ADR-066's `canUseModule`: the interesting property is what the function CANNOT
return.

### 2. A personal entry is PRIVATE by default, with a per-entry toggle

`CalendarEvent.shared` defaults to **false**. A colleague reads *"Busy ·
Ahmed"* until Ahmed deliberately ticks *"Let the team see what this is"*, which
names the entry — and only names it. **The note is never published**: the
founder described the toggle as saying what an entry is, not as opening the memo
inside it, so `note` comes back only to its owner.

Default-private is the only default whose wrong guess is merely unhelpful. The
other direction publishes a doctor's appointment to the whole company and cannot
be taken back.

The flag round-trips to the owner's edit form (`shared: boolean | null` — the
value for an entry you own, null for everybody else's). Without that, a form
that could not read the current value would re-submit the default and quietly
un-share an entry every time its owner fixed a typo in it.

### 3. Who may open it: every CRM role EXCEPT data entry, company-scoped

`CALENDAR_ROLES` is declared once and imported by BOTH the page guard and the
API routes, so the screen and the endpoint cannot drift into disagreeing about
who is allowed in. ADR-051 gave `bsystems_data_entry` exactly one destination,
and a capability it never had must not arrive through the side door of a new
page.

The page follows ADR-067 exactly: one address, `/b-systems/calendar`, the
company on the URL as `?company=`, and — because `nav.test.ts` reads this file
and would catch its absence — an explicit `company === "byteforce"` branch, so a
ByteForce teammate is never dropped into the B-Systems role narrowing that does
not include him.

**The month is a URL too** (`?y=&m=`), not client state: a month is
bookmarkable and forwardable, and the server re-queries rather than the grid
holding a second copy of the calendar. Only the selected day and the person
filter are client state — both are ways of looking at data already on the page,
and a round trip for either would make the grid feel broken.

### 4. "ALSO BLOCKS" — the half that makes X and Y actually work

Until this existed a meeting could only ever occupy its **lead's owner**, so the
one case the founder described — checking the colleague he needs — was the one
case the calendar could not answer. `technicalSupport`, sitting on the same
form, cannot be it: it is free text, and a typed name is not an account.

So `MeetingAttendee` is a table, and the Meeting Setting form grows an optional
picker under Technical support. Deliberately **checkboxes, not a
`<select multiple>`**: a native multi-select needs a ctrl-click to add a second
name and silently drops the first without it, which on a form that submits once
is a mistake you discover on the day of the meeting.

`attendeeUserIds` is **optional** in `meetingSchema` and sent as `undefined` when
empty, so every existing caller, test and stored payload stays valid
byte-for-byte. The ids are **narrowed where they are written**, inside the same
transaction as the meeting: only active accounts holding a role in that
record's company survive, so a stale tab cannot make a B-Systems meeting occupy
a ByteForce-only account. Unknown ids are dropped rather than rejected — the
meeting is the thing being saved, and failing a whole stage transition over one
stale name in a picker is the wrong trade.

### What the calendar deliberately does NOT show

- **Unarranged meetings.** SPEC §6.2's line between an agreed meeting and the
  agent flow's merely proposed slot. A proposal is not yet anybody's commitment
  and must not make a person look busy.
- **The partner/agent funnel.** ADR-061's exclusion, inherited rather than
  re-litigated: prospect meetings project onto neither the To-Do nor this grid.
- **Archived leads**, and **the other company's meetings**.
- **An out-of-scope meeting that occupies nobody.** A hatched block against no
  name tells the viewer nothing and would leak only that the company had a
  meeting at all.

### Smaller decisions, recorded so they are not re-guessed

- **`CalendarEvent` has no company column.** A dentist appointment is not a
  B-Systems record, and a company-scoped personal entry would make the same hour
  read free under one label and busy under the other. The company decides WHOSE
  entries you are shown — the roster of the company you are switched to — never
  whose time is real.
- **A personal entry is HARD-deleted**, the one place this codebase parts
  company with ADR-053's "nothing is ever deleted". There is no audit question
  about somebody's private appointment, and an entry its owner removed must stop
  occupying their time on everybody else's screen — which a soft-hidden row
  would keep doing unless every reader remembered the flag.
- **A meeting has no duration**, so the grid draws every one as the same nominal
  hour (`MEETING_BLOCK_MINUTES`). Nothing reads it back. Inventing a column SPEC
  §6.2 never asked for would put a field on his form he has to fill for no
  reason.
- **Editing or deleting somebody else's entry answers 404, not 403.** A 403
  confirms the id exists and tells an enumerating caller which of its guesses
  were real. There is **no admin override**: an admin may see that a colleague is
  busy — that is the calendar's whole job — but may not rewrite or delete private
  time.
- **The week starts on SUNDAY.** Egypt works Sunday–Thursday, so a Sunday-first
  grid puts the five working days first and the weekend in the last two columns.
  (`ar-EG`'s CLDR first-day is Saturday — that is the civil week, not the working
  one, and it splits the weekend across both edges of the row.)
- **The month cells are buttons; the chips inside them are inert spans.** An
  anchor inside a button is invalid HTML and traps keyboard users, so every link
  and action lives in the day panel below — which is also the only place with
  room to say what a thing is.
- **`startOfCairoDay` moved from `services/todo.ts` to `lib/datetime.ts`.** The
  month window needs the identical midnight-DST clamp, and two copies of a DST
  correction is two chances to fix only one of them. Same body, same behaviour,
  same call sites.
- **`/api/calendar/**` is its own namespace**, not `/api/b-systems` or
  `/api/byteforce`. Those two exist to refuse a caller from the other company —
  the wall is the ROUTE, never a parameter — but a personal entry has no company,
  and a company-namespaced endpoint would have forced an answer to a question
  this record does not ask. The owner is taken from the session inside the
  service; there is no `userId` on the wire for a caller to set.

- Consequences: one new page, two new tables, three new endpoints and one new
  optional field on an existing group schema. No transition row in SPEC §10
  changes, no existing string changes, and no role gains access to anything it
  did not already hold.

- Status: Accepted. **Needs founder confirmation (four):**
  1. **Availability does not cross the company switch.** Someone holding BOTH
     companies (today: the founder and any dual-role admin) reads free under one
     label while busy under the other. Showing busy blocks across both would leak
     only "this person is occupied at this hour" and nothing about either
     company's data — but it IS new information crossing a wall this codebase
     treats as a permission, so it was not taken without him.
  2. **Partner/agent pipeline meetings are absent**, inheriting ADR-061. Those
     are real commitments for availability purposes even though they are not
     To-Do rows, and including them is a one-line change to the projection.
  3. **The picker is on the B-Systems meeting forms only.** The ByteForce
     internal form (`components/internal/LeadEventPanel`) and the portal/agent
     form still submit no `attendeeUserIds` — valid, since the field is optional,
     but a ByteForce meeting can therefore only ever occupy its lead's owner.
  4. **"Added through the portal"** was read as the CRM shell, not App C. Agents
     and partners get the calendar inside the merged shell, which is where they
     already work; a second surface under `/portal` is a separate route, guard
     and e2e set.

---

## ADR-072 — 2026-08-31 — POSTPONE / NOT ANSWERING: a holding column a lead can come back OUT of, and a popup that always asks why

- Context — the founder, verbatim:

  > We need to add a column in the CRM called postpone slash not answering for
  > all the leads that are filling out or falling out of the CRM, not answering,
  > not attending the meeting, we are no showing. All of that will be there.
  > When we move the lead there, the pop up will be as he not answering at all,
  > or is he no show in the meeting? Or is he not interested right now at all?
  > these will be the three options and will be the the option as other will be
  > written with the user, but these will be the three main options. And, of
  > course, edit in the CRM across the entire system.

  Three decisions were put to him before a line was written, because each one
  changes what gets built rather than how it looks. He took the recommended
  option on all three.

### 1. It is an ORDINARY ACTIVE STAGE, not a second Lost

A lead parks there and comes back out. That single choice is what the whole
implementation turns on, and it costs almost nothing to express: `postponed` is
simply **absent from `terminalStages`**, and the core already offers every
active action from any non-terminal stage. Reversibility is not a feature here —
it is the absence of a carve-out.

It matters because the alternative was available and would have been simpler.
"Postpone" that you cannot leave is Lost wearing a different name, and the
product would have grown a second dead-end column while the founder believed he
had a shelf. The engine test that earns its place is therefore the one asserting
the way OUT, not the way in.

**Where it sits in the column order:** immediately before `won` and `lost`, on
both internal pipelines. That is structural, not aesthetic — every active stage
precedes the terminal pair in these arrays, the array IS the board's column
order, and putting an active stage after the terminals would be the only place
in the file where that is true. (A `transition.test.ts` case asserts the
ordering property directly rather than the literal index, so the next stage
anybody adds inherits the rule.)

### 2. The "Didn't answer" COUNTER stays, and the column does not eat it

ADR-039 gave cards a "didn't answer" marker; ADR-064 made it a **tally** —
"make the didn't answer button a counter so we can know how many times we
tried". The two look like the same idea and are not: the counter says how many
times we tried, the column says where the lead went once we stopped trying for
now. He was asked and chose to keep both.

That decision exposed a real conflict, and it is the most interesting thing in
this ADR. ADR-039's addendum says **any stage move clears the marker and its
tally** — "any stage move signals the client was reached". That reasoning is
sound for every destination the product had until today, and it is exactly
backwards for this one: the first of the founder's three reasons IS *"not
answering at all"*. Clearing the tally on the way in would erase *"we tried him
five times"* at the precise moment that number becomes the reason the lead is
being parked — destroying what ADR-064 exists to record, silently, on the only
path where it matters most.

So `applyLeadEvent` carves out exactly one destination:

```ts
const stillUnreached = config.postponeStage && result.toStage === config.postponeStage;
const clearNoAnswer = fresh.noAnswer && !stillUnreached;
```

Every other destination behaves exactly as it did. An integration case pins it
by parking a lead with `noAnswerCount = 3` and asserting the 3 survives.

### 3. Both internal CRMs; the partners funnel and the portal do not get it

`postponeStage` is a config SLOT, absent on the pipelines that do not have it —
the same shape `negotiationStage` and `didntAnswerStage` already are. The
partners/agents board already carries **Didn't Answer** and **Waiting**; a third
near-neighbour there is a column somebody has to explain. A test asserts the
funnel never gains it, in both directions (not in `stages`, not in
`nextActions`).

### The popup, and the one rule inside it

`PostponeInfo` is built in `LostInfo`'s image, one column wider: a closed
`reason` (his three, plus `other`) and the free text `other` carries.

**The note is REQUIRED when the reason is `other`, and optional otherwise.**
The requirement lives in Zod — one `.refine`, so it holds for the form, the API
and anything else that ever posts this group; the database column is plain
nullable, because a conditional requirement is not something a column can
express. An "Other" carrying nothing records only that somebody pressed a
button, on the one column whose entire purpose is being able to work back
through it. The three named reasons are left free: a no-show is fully described
by its name, and forcing a sentence there is how `asd` ends up in the record.

**A move into the column can never happen without it.** `requiredGroupForTarget`
returns `{ group: "postpone" }` for the stage, so a bare transition is refused
by the engine before anything is written — the founder described the popup
before he described the column, and a park with no reason would make it a place
leads vanish into.

**It is a TABLE, not two columns on `Lead`**, for the reason SPEC §5.2 gives for
every field group: history accumulates. A lead parked, revived and parked again
keeps both rows, so *"he went quiet twice before he bought"* stays answerable.
And it is **not merged into `LostInfo`**: postponed is active and lost is
terminal — one row says "not now", the other says "never" — and a shared table
would reduce that distinction to reading the lead's current stage.

### What came for free, and what did not

The boards and both dashboards iterate the stage arrays (`INTERNAL_STAGES`,
`BSYSTEMS_STAGES`), so **the column and its per-stage counts appeared with no
UI change at all**. That is the pipeline engine's design paying out.

What did NOT come free was the colour, and the way it failed is worth recording:
`stageKey`'s default branch is **`"lost"`**. A new stage with no case simply
resolves there — no error, no warning — and paints a lead that is merely paused
in the colour of a lead that is gone, which is the exact confusion the column
exists to end. `brand-tokens.test.ts` already guarded this shape for ADR-059's
`waiting`; the same guard now names `postponed`, and it is the only kind of test
that could have caught it.

The stage's own tokens are built on the **functional amber** both brands already
share for "on hold" (`--color-warning`), not on either palette — the meaning is
brand-neutral in exactly the way the functional red is (SPEC §4 R2). All three
scopes carry them, including `neutral`, which the token test enforces.

- Consequences: one new table, one new stage on two pipelines, one new field
  group, one carve-out in an existing rule (§2 above), and a new column that no
  role gains or loses access to — a parked lead is scoped exactly as it was.
  No SPEC §10 row changes meaning; two rows WIDEN by one destination each
  (T-8's cancelled pair), which is recorded in the regression net by name.

- Status: Accepted. **Needs founder confirmation (three):**
  1. **A no-show reaches the column through the CANCELLED meeting outcome.** He
     named "no show in the meeting" as a reason, and the product records a
     no-show as a cancelled meeting — so `cancelledDestinations` grew from
     `[following_up, lost]` to `[following_up, postponed, lost]`. An ATTENDED
     meeting still cannot land in Postpone, because attending is the opposite of
     what the column means.
  2. **The column sits before Won and Lost**, not after them. Reasoned above,
     but it is the one choice here that is purely about where his eye lands, and
     it is one array entry to move.
  3. **A postponed lead still projects nothing onto the To-Do** and its arranged
     meetings still appear on the calendar. The To-Do falls out for free (it
     requires the lead to be in the matching stage); the calendar is deliberate —
     a meeting keeps its slot until it is given an outcome, whatever the lead's
     stage. If parking a lead should also clear its diary, that is a separate
     rule and a separate decision.

---

## ADR-073 — 2026-09-01 — MINDOO: a THIRD company, and what a third value breaks that a second one never did

- Context — the founder: *"we need to add a third CRM called Mindoo with the
  exact same switch mechanic and the exact same info and details."*

  Four decisions were put to him first, because "the same as the other two" is
  not a specification — the two are not the same as each other. He chose: **a
  copy of B-SYSTEMS** (its pipeline, not ByteForce's) · **one staff role**,
  `mindoo_staff`, the shape `byteforce_staff` has · **CRM only**, no Accounting
  and no Data Vault · **no brand of its own**.

### 0. What the architecture already got right, and what it did not

`company` is spread across 114 files, and the honest expectation was a long
grind. It was not: only **seven** places branched on the company as a binary,
because ADR-067 had made the rest table-driven. The switch itself needed **no
change at all** — `CompanySwitch` already renders `companies.map(...)`, so a
third segment appeared for free. The boards and both dashboards iterate the
stage arrays, so Mindoo's columns and counts appeared for free too.

What did NOT survive is the shape of those seven branches, and this is the
lesson of the ADR: **`a === "x" ? p : q` is total with two values and a trapdoor
with three.** Every one of them would have compiled, and every one would have
silently given Mindoo B-Systems' answer:

| Branch | What falling through would have done |
|---|---|
| `configForBrand` | Mindoo runs the B-Systems config — *nearly right*, and therefore the worst kind of wrong (see §1) |
| `staffRolesForBrand` | Mindoo's API namespace admits B-Systems staff and refuses Mindoo's own |
| `rolesForCompany` (calendar) | every B-Systems agent appears on Mindoo's calendar; Mindoo's staff does not |
| `mentionableUsersFor` | a Mindoo lead's chat offers B-Systems' admins and agents |

All four are now `Record<Brand, …>` tables, so the **compiler demands an answer
for every company that exists** and the fourth company is noticed rather than
inherited.

### 1. The silent hole a faithful copy would have shipped

The B-Systems pipeline config is **role-aware**: Won is reserved for
`bsystems_admin` and `bsystems_sales`, because agents and partners must never
close a deal themselves (SPEC §3). Mindoo copies that pipeline — so the obvious
implementation is to point `configForBrand("mindoo")` at `bsystemsCrmConfig` and
be done.

That produces a board with the right eight columns, the right field groups and
**no way to win anything**. `mindoo_staff` is in neither reserved list, so the
Won action is simply not offered — no error, no empty state, just an option
missing from a dropdown in the middle of a pipeline that otherwise looks
complete. `mindooCrmConfig` therefore exists, and the one thing it changes is
the role gate.

The reservation had nothing to protect in Mindoo: it exists to keep external
agents from closing deals, and Mindoo has no external agents. **A copied
permission is only faithful if the thing it was protecting against also came
along.**

### 2. Three things a third value made newly necessary

- **`requireCompanySection` takes one company OR several.** Won Leads belongs to
  B-Systems *and* Mindoo (both win the same way and write a Won Deal) while
  ByteForce must still be refused (its win writes a Client, so the page would
  have nothing to show it). A section belongs to the companies it belongs to,
  which is not always exactly one and is never all of them — that last case is
  what `requireCompanyPage` is for.

- **`crmEngineRole(company, user)`.** The engine's configs are role-aware, so
  handing one "the account's role" stopped being well-defined once an account
  can hold roles in several companies. A person who is a B-Systems admin *and*
  Mindoo staff, looking at Mindoo, must be judged as Mindoo staff — otherwise
  Mindoo's config sees `bsystems_admin`, finds it in neither list, and offers no
  way to win a deal that person is fully entitled to close. It translates only;
  the company has already been resolved and refused by the page guard, so it can
  never grant.

- **`crmRolesFor(company)`.** The five shared pages each narrow to a different
  role set per company. With two companies that was an `if` and an implicit
  else; with three it is a table — and a table is the only shape `nav.test.ts`
  can check without parsing branches out of source. The test now **calls the
  function the pages call**, which is strictly stronger than the hand-written
  ByteForce special case it replaces.

### 3. A cross-company hole that ADDING a company opened

`checkMilestone` / `uncheckMilestone` looked a milestone up **by id and nothing
else**. That was safe while exactly one company had milestones: the route's
`requireBsAdmin` was the whole test. Mindoo wins the same way, so it has
milestones too — and an id stopped being proof of anything. A B-Systems admin
could have checked a **Mindoo** milestone through `/api/b-systems`, and Mindoo's
staff a B-Systems one through its own namespace.

Neither route could have caught it; only the record's own company can. Both
functions now take a required `brand` and answer **404** — not 403 — on a
foreign company's milestone, so one company cannot enumerate another's records.
`brand` is required rather than optional because an optional wall is a wall the
next call site forgets, and the compiler naming both existing callers is the
cheapest audit available.

**This is the general hazard worth remembering: adding a tenant does not only
require new walls, it can invalidate the reasoning behind old ones.** The
comment on those functions said "ADMIN ONLY at the API layer", which was true
and had quietly stopped being sufficient.

### 4. Two components had a pipeline baked in

`BsBoard` and `BsEventPanel` imported `bsystemsCrmConfig` directly — true while
that board served one company. Both now take a required `company: Brand` and
resolve through `configForBrand`. Required, not optional-defaulting-to-B-Systems:
an optional prop lets a new call site inherit the wrong pipeline silently, which
is the entire failure the prop exists to prevent (the ADR-066 §8 precedent).

### What Mindoo deliberately does NOT get

The **partner/agent subsystem** — Partners & Agents, Partners, Agents,
Registrations, Statements, Payments, Profile, and the data-entry page. Every one
of them exists *for external agents and partners*, and Mindoo has a single
internal staff role by the founder's own decision. Offered, they would be doors
onto screens that can never hold anything.

Its **Home and Leads are B-Systems'**, not ByteForce's, because Mindoo runs that
pipeline and that win shape. Its agent and partner figures read zero — a true
statement about Mindoo rather than a gap.

Its **assign-owner control is withheld**: that roster is B-Systems' agents,
partners and internal sales, and a Mindoo lead must never be handed to one of
them. `isAdmin` is nevertheless TRUE for Mindoo's staff, because they are the
nearest thing that company has to an administrator and editing their own leads
is theirs to do.

**No brand.** Since ADR-067 the chrome does not change when you switch company
("I don't need the entire interface to change"), so a Mindoo lead is read inside
the same shell as the others. `BRAND_ASSETS.mindoo` carries two nulls and a
wordmark — the documented typographic-fallback state that map was built to
express, not a gap.

- Consequences: one role, one brand literal, one pipeline config, one API
  namespace, six nav items, and four ternaries turned into tables. No existing
  company's behaviour changes; no account gains a company it did not hold; the
  company property test grew from 64 subsets to 128.

- Status: Accepted. **Needs founder confirmation (three):**
  1. **The partner/agent subsystem is excluded**, per the reasoning above. If
     Mindoo really is to have external agents, that is a second role set and a
     much larger piece of work — say so and it becomes its own ADR.
  2. **Mindoo keeps no books and no vault records.** `ACCT_COMPANIES` and
     `VAULT_COMPANIES` are untouched, so Accounting and the Data Vault still
     show two companies. Adding a third there needs Mindoo brand colours, because
     both modules re-skin to the selected company.
  3. **Users are administered from B-Systems.** Accounts are platform-wide, so
     there is no Mindoo Users page; a Mindoo teammate is created by the
     B-Systems admin.

---

## ADR-074 — 2026-09-02 — MINDOO BECOMES ITS OWN SYSTEM: one brand, one app, one wall that runs both ways

- Status: Accepted
- Context: ADR-073 shipped Mindoo as a THIRD SEGMENT of the merged shell — a
  `?company=mindoo` on B-Systems' own addresses, under B-Systems' chrome. The
  founder read it and asked for something different, verbatim:

  > "I need to have the system for mindoo completly identical to byteforce but
  > with no partners or regestrations or agents or their crm at all / the process
  > should be the following / I enter the creditials : admin@mindoo.com and
  > password123 / the system opens with @mindoo brandguidline new 6.pdf branding
  > / having vault and accounting and the crm and to do and calender alll the
  > other things excluding of course the partner or agents dillema / the system
  > log in page should stay exactly the same don't mention mindoo their / also
  > remove the switcher from bsystems system seperate them entirly nothing
  > inside bsystems goes to mindoo and vice versa"

  Four confirmed answers shaped what follows: Mindoo is its **own app at
  /mindoo**; it keeps the **B-Systems-shaped pipeline** (eight stages, milestone
  Won, Won Leads) despite the "identical to byteforce" phrasing; it gets its
  **own Accounting and Vault, scoped to Mindoo only**, while the existing ones
  keep their ByteForce/B-Systems filter and never show Mindoo; and **Montserrat
  now, Monotalic reserved** in the display stack.

### 1. The decision, in one sentence

Mindoo stops being a company you SWITCH TO and becomes an application you SIGN
IN TO — its own route group, its own `<html data-brand>`, its own nav, its own
API namespace, and no door between it and the merged shell in either direction
— while the pipeline SCREENS behind it stay one implementation each.

That last clause is the whole engineering content. "Separate them entirely" is a
statement about **addresses, brands, sessions and data**, not about source code:
duplicating the Leads table, the board, the lead detail, the call sheet and Won
Leads would have made the separation real and made every future fix land twice.
So the five B-Systems bodies moved into `src/components/bsystems/pages/`, the
calendar body into `src/components/shared/CalendarPageBody.tsx`, and each is
rendered at two addresses under a SURFACE object.

### 2. `CrmSurface` — the difference between two addresses, and the whole of it

`src/lib/crm/surface.ts` carries `{ brand, basePath, apiBase, query,
companyParam }`. A body that reaches for a literal `/b-systems`,
`/api/b-systems` or `?company=` instead of asking the surface is the one way a
Mindoo screen can link a reader back into B-Systems, so the literals live only
there.

`query` is the seam that matters most. Under B-Systems it is `?company=bsystems`,
because that shell serves two companies; under Mindoo it is the **empty string**,
because /mindoo serves one and a company parameter there would be a second,
contradictory answer to a question the route has already settled. Nothing
appends it conditionally — every href ends with `ctx.query`, which is either the
parameter or nothing at all. That single choice retires the entire class of
"the link dropped the company and 404'd a lead that plainly exists" bug ADR-073
had to chase through seven call sites.

### 3. `CrmCompany` decoupled from `Brand`

The pair had been pinned identical by a `satisfies` assertion since ADR-067. It
cannot survive a company with its own app, so it is now a SUBSET relationship,
and the two are genuinely different questions:

- **`Brand`** — whose DATA a row is. Three values, Mindoo among them.
- **`CrmCompany`** — which company THIS SHELL is showing. Two, because it serves
  two.

The weaker assertion still fails to compile if somebody renames one or adds a
shell company the engine has never heard of. And it buys a real guarantee: a
Mindoo branch inside the merged shell's own functions **does not typecheck**.
`crmNavFor`, `crmRolesFor`, `crmEngineRole` and `companiesFor` all lost their
Mindoo cases to the compiler rather than to a code review.

### 4. THE BUG ADR-073 SHIPPED, and why it was invisible

Every write on the shared screens posted to a hardcoded `/api/b-systems`: the
drop, "Mark ready to close", the didn't-answer counter, add/edit/delete lead,
the milestone checkbox, the won-deal upload. Under `?company=mindoo` the board
rendered **perfectly** and every action on it was refused by the brand wall the
moment it arrived. Mindoo was, in practice, read-only.

It was invisible because the failure is on the far side of a fetch: nothing
renders differently, and the ADR-073 e2e proved the SHAPE of the board (eight
columns, Won offered) without ever pressing anything. `apiBase` is now a
REQUIRED prop on `BsBoard`, `BsEventPanel`, `MilestoneCheckbox`,
`WonDocumentUpload` and four of the lead actions — required, so a new call site
must answer rather than inherit a company — and `e2e/mindoo.spec.ts` now asserts
the request URL and its status, not just the pixels.

`TakeLeadButton` keeps its literal on purpose: "Take it" lives on the admin
To-Do row, whose roster and endpoint are both B-Systems-locked.

### 5. The modules: `company` stopped being a filter and became a tenant

ADR-054 says, in as many words, "company is a FILTER, not a tenant". That was
true while every account that could open Accounting or the Vault held both
companies — a `company` parameter could not name anything the caller was not
already entitled to. **Adding Mindoo makes that sentence false**, and it makes it
false silently, because none of the surrounding code changes.

So `src/lib/module-companies.ts` answers "which companies may this account see in
a module" (bsystems_admin → ByteForce + B-Systems, exactly as before;
mindoo_staff → Mindoo), and two tenancy files enforce it:

- `src/lib/accounting/tenancy.ts` — every company off the wire, whether from a
  query string or from inside a validated payload, checked against the LIVE
  roles. **404, not 403**: a company this account may not see must not be
  confirmed to exist (ADR-073's ruling, applied again).
- `src/lib/services/vault/tenancy.ts` — the same, plus a clause every list ANDs
  onto its filters, plus a per-RECORD wall, because every `/api/vault/<kind>/[id]`
  route acted on a record found **by id alone** — proof of ownership with one
  tenant and proof of nothing with three.

Three consequences worth naming:

1. **The vault's UNTAGGED row.** `VaultTask.company` and `VaultEmployee.company`
   are nullable, and null has always meant "both". Those rows were created by
   accounts of the original pair and mean "either of OUR two", not "every company
   that will ever exist on this platform". So an untagged row is visible to an
   account that holds the module's default company (ByteForce). Showing them to
   everybody would have leaked the founder's own untagged B-Systems tasks into
   Mindoo on day one.
2. **"Export ALL companies" now means all of THIS ACCOUNT'S companies**, and
   `importAccounting` refuses a wrapper file naming a company the caller does not
   hold — otherwise an upload was a way to delete and rewrite another company's
   entire books without ever naming it in the request.
3. **The vault's whole-module backup stays with the module's owner.** It exports
   and replaces every row of every company at once; there is no per-company shape
   for it, and inventing one would be a file format nobody asked for.

`canUseModule`'s floor widened from the `bsystems_admin` literal to
MODULE_ADMIN_ROLES — who may OPEN a module, not one row of what they see. The
page guard had to move off `requireBsAdminPage` for the same reason: it bounces
anything but a B-Systems role to /b-systems/crm, which for Mindoo's own
administrator was a bounce out of a module he is entitled to AND into an app he
cannot open.

### 6. The brand

`branding/mindoo/tokens.css` is the fourth scope, satisfying ADR-019's contract
exactly (96 semantic tokens, none missing, none extra — enforced by
`brand-tokens.test.ts`). The palette is the guideline's four colours verbatim
(#521E90 Deep Purple, #9044CA Bright Purple, #000000 Black, #FAFAEE Cream);
everything else is derived and says so in the file. Functional colours — danger,
the accounting green, the WhatsApp chip, the Postpone amber — are copied byte for
byte from the other scopes, because a destructive action must not change meaning
when you change company (SPEC §4 R2).

Typography: **Montserrat** is self-hosted; **Monotalic** is named FIRST in
`--font-display` and falls through, so the day the .woff2 lands every heading
changes with no code edit — the arrangement ByteForce's Lama Sans has had since
A-13. The logo is a vector "m with eyes" in the PDF with no exportable file, so
`BRAND_ASSETS.mindoo` carries the documented typographic fallback.

`moduleBrand` became a table AND gained a server-supplied FALLBACK, which is the
subtle half: it was `company === "bsystems" ? "bsystems" : "byteforce"`, so
Mindoo's administrator opening /accounting with no query read his own books under
**another company's colours** — the module telling him he is looking at somebody
else's money. Caught by the e2e, not by review.

### 7. The sign-in page is untouched

Founder: "the system log in page should stay exactly the same don't mention
mindoo their." One consolidated door (ADR-028); which app you land in is decided
by your roles on the other side of it, in `landingFor` — `mindoo_staff` →
/mindoo. `admin@mindoo.com` / `password123` is seeded BEFORE the demo-data gate,
because it is the way into the app rather than a fixture. The founder's
B-Systems account **lost** `mindoo_staff`: holding both would have put him in
whichever app `landingFor` picked and given him a module switcher that crosses
the wall the rest of this ADR builds.

### 8. The separation is a test, not a promise

`src/lib/crm/mindoo-app.test.ts` reads the tree: every Mindoo page awaits
`requireMindooPage`; no file under `(mindoo)` contains a `/b-systems` address; no
file under `(bsystems)` names Mindoo at all; every nav href resolves to a real
page; the proxy admits `mindoo_staff` at /mindoo and nowhere else, and no longer
admits it at /b-systems. The type system covers much of direction (3) — but a
bare string in an href typechecks perfectly, and a bare string is exactly how
ADR-073 wrote those links.

### 9. Addendum — the review round, and the one general lesson in it

The suites were green when this ADR was first written. A six-dimension
adversarial review of the finished diff then found **eighteen real defects**, all
reproduced in source (the breakdown is in TESTING Run 089, the method note in
IMPLEMENTATION §7). Three of them belong in the ADR because they change what it
DECIDES rather than merely what it got wrong:

· **`leadHref` (lib/crm/surface.ts) is now the one place a lead's address is
  built.** Three SERVICES link to a lead from outside any page — the calendar
  projection, the To-Do projection and the push deep-link — and none of them can
  take a `CrmSurface` (the same projection feeds two shells; push has no request
  at all). All three were brand ternaries, all three sent Mindoo into
  /b-systems, and the proxy refuses that for `mindoo_staff`: **clicking your own
  To-Do row logged you out.** The table is total over `Brand`, so a fourth
  company is a compile error.

· **`notifyAdmins` takes a required `brand`, and a non-B-Systems brand writes
  nothing.** `userId: null` means "the admin broadcast feed", and only
  /api/b-systems/notifications reads it. A broadcast about a Mindoo lead
  therefore had exactly one audience — outside its own company — and put that
  lead's name in every B-Systems admin's bell and phone. A broadcast is chrome,
  and chrome belongs to the app that renders it.

· **The vault's UNTAGGED rule needed a scalar twin.** `visibleCompany` answers
  the same question as the two `where` builders for a row already in hand (an
  assignee card, a record reached by id, an attachment). Three of the eighteen
  were places that had a row and no way to ask about it.

**The general lesson, which is the one worth carrying to the next tenant:** nine
of the eighteen were ABSENCES — a query with no clause, a route that does not
exist behind a button that does, a broadcast with no reader. A suite grown
alongside its code asserts what the code does; a tenancy wall is a claim about
what it does not. The tests added here are written from the other direction, the
way `company-scope.integration.test.ts` already said to for ADR-067: seed a TWIN
in the other company first, and assert what is NOT returned.

- Consequences: one new route group (9 pages), six extracted bodies, one surface
  object, two tenancy modules, three new API routes, `apiBase` required on eight
  components, `CRM_COMPANIES` back to two, `ACCT_COMPANIES` and
  `VAULT_COMPANIES` up to three. No existing account's companies, tabs, books or
  vault rows change. No migration: `Lead.brand` and the module `company` columns
  have always been plain TEXT held by a union and Zod (ADR-002).
- Status: Accepted. **Needs founder confirmation (two):**
  1. **The Monotalic font files.** The display stack names it first and falls
     through to Montserrat until the .woff2 lands in `branding/mindoo/`.
  2. **Mindoo's logo.** The guideline's mark is vector with no exportable asset,
     so the header wears the typographic "MINDOO" fallback. A PNG/SVG drops
     straight into `BRAND_ASSETS.mindoo` with no code change.

---

## ADR-075 — 2026-09-03 — EACH COMPANY ADMINISTERS ITS OWN PEOPLE, and one named window opens in the wall

- Status: Accepted
- Context: two founder instructions, minutes apart, pulling in opposite
  directions — and both are right:

  > "mindoo user should appear in mindoo system not in bsystems systems separate
  > their users"

  > "also mindoo leads should appear in bsystems crm with a label called mindoo
  > and the card being a light purple color for the whole card to identify it"

  The first TIGHTENS the ADR-074 wall (accounts were still shared). The second
  OPENS it (Mindoo's pipeline becomes visible from B-Systems). Read together
  they are not a contradiction, they are a distinction: **administration is
  separate; visibility is the founder's to grant.** He owns both companies and
  wants one place to see the whole pipeline; he does not want two administrators
  able to touch each other's staff.

  Confirmed in the same round: admin only, board only, and the card opens the
  lead READ-ONLY.

### 1. Users: ADR-073's decision, reversed

ADR-073 wrote "accounts are platform-wide… a Mindoo teammate is created by the
B-Systems admin" and flagged it for confirmation. This is that confirmation, and
it goes the other way.

`src/lib/services/user-tenancy.ts` holds the rule in one line: **an account
holding `mindoo_staff` is Mindoo's; every other account is B-Systems'.** Not
"an account with only Mindoo roles" — that would make a dual-role account belong
to both, and each administrator could then deactivate somebody the other
depends on. One owner per account, decided by the role that names a company.

Four walls, all in the SERVICE so the API, the form and any future caller
inherit them:

· `listUsers(scope)` — neither list contains the other's accounts.
· `assertGrantable` — a B-Systems admin cannot mint a Mindoo account and a
  Mindoo admin cannot mint a B-Systems one. Reading separately and writing
  freely is the half-wall this codebase keeps rediscovering.
· `assertUserInScope` on edit, deactivate and delete — **404, not 403**, because
  403 on an email address answers "does this person have an account here".
· And on IMPERSONATION, which is the sharpest of the four: it hands the caller a
  session AS the target, so an unscoped mint would let a B-Systems admin walk
  into Mindoo wearing its staff's face — every wall in the project opened by one
  button.

Mindoo's Users page shares the B-Systems screen rather than copying it
(`UsersBody`), with the scope, the API base and the grantable roles passed in.
It renders **no impersonation**: B-Systems has had it since V2 §2.10 because it
has agents and partners whose accounts an admin may need to stand in; Mindoo has
one staff role and therefore nobody to impersonate, and the sharpest tool in the
product is not offered where it has no use.

### 2. Leads: one window, and it is named

The founder asked for Mindoo's leads on the B-Systems board. That is a real hole
in ADR-074's wall, so it is cut precisely rather than widened generally:

· **The B-Systems board only**, never Mindoo's own — the reverse direction would
  put B-Systems' clients in front of Mindoo.
· **The admin only.** Internal sales sees the internal bucket; agents and
  partners see their own leads. Showing them another company's pipeline would be
  a plain disclosure, and nothing in the request asked for it.
· **Read-only, by construction rather than by hope.** A foreign card has no
  grip, no Call, no WhatsApp, no Ready-to-close, no didn't-answer counter — not
  disabled versions of them, ABSENT. Every one of those posts to
  `/api/b-systems`, where a Mindoo lead is refused by the brand wall, and a
  button that always fails is the exact bug ADR-073 shipped.
· **A separate route** (`/b-systems/crm/company-lead/[leadId]`) rather than a
  read-only MODE on the editable detail. A boolean that decides whether a screen
  can write is the kind of thing a later edit inverts; two files cannot be
  confused. The company is a literal in that file, never a `?company=`.

The colour is `--color-company-mindoo*`, declared identically in all four brand
scopes — like the danger red and the accounting green, and for the same reason:
it does not mean "this brand", it means "this is not yours", and a marker that
changed with the reader's brand would stop being one.

### 3. The wall test learned the difference between an address and a name

`mindoo-app.test.ts` asserted that no file in the merged shell says "mindoo".
That was right for ADR-074 and is too blunt for ADR-075, so it now asserts the
two things that actually matter, separately:

· **The ADDRESS wall, absolute:** nothing in the merged shell links to `/mindoo`
  or posts to `/api/mindoo`. Those are refused for a B-Systems account, so such
  a link logs the reader out — the bug that file was written for.
· **The BRAND, allow-listed:** reading Mindoo's rows under a B-Systems address
  is permitted in the one file ADR-075 names, with its reason, and a third file
  cannot join quietly.

### 4. The crash the founder found, and why nothing caught it

He reported "I can't add any users in bsystems right now" and I reasoned it
away — the role and its label were in the same commit, so how could they
disagree? They could, and did: the label went into `regRoleBadges` (the
Registrations map) instead of `assignableRoleLabels` (the form's), a few lines
above the object it needed.

`tFor` is `(locale) => (m) => m[locale]`, with no fallback — deliberately, since
a half-translated product is worse than a loud failure. So a missing entry is
`undefined[locale]`: a TypeError that takes the whole Users page down. It took a
browser to find because nothing in the suite connected a ROLE LIST to a LABEL
MAP — these maps are `Record<string, Msg>` keyed by a string the compiler cannot
check.

`src/lib/i18n/admin-labels.test.ts` is that connection now: it walks
`grantableRoles` for both administrators and every value of `ROLES`, and fails
naming the role and the map. Cheap, pure, and it would have caught this the
moment it was written.

- Consequences: one new page, two new API routes, one shared body, one tenancy
  module with four walls, one read-only route, one cross-brand token in four
  scopes, and one label-completeness test. No existing account changes hands: a
  B-Systems admin keeps every ability over his own people and loses sight of
  somebody else's.
- Status: Accepted. **Needs founder confirmation (two):**
  1. **Mindoo's Users page has no impersonation.** One staff role means nobody
     to impersonate; say the word if Mindoo grows a second role and wants it.
  2. **The window is one-way.** Mindoo does not see B-Systems' leads on its own
     board — you asked for the B-Systems direction only, and the reverse would
     put your B-Systems clients in front of Mindoo's staff.

---

## ADR-076 — 2026-09-03 — Mindoo's modules are trimmed to what he named, and the window moves to ByteForce

- Status: Accepted
- Context: three instructions in one message, all opening "for mindoo and only
  mindoo":

  > "accounting should only be : dashborad income expenses clients loans tresury
  > and import export"

  > "vault should only be : links and sheets and documents"

  > "also the crm of mindoo should appear in byteforce crm as purple cards and
  > not in bsystems crm"

  The first two SHRINK Mindoo's modules; the third MOVES the window ADR-075 cut
  a few hours earlier. All three are scoped by his own first four words, so
  B-Systems and ByteForce must come out of this byte-for-byte unchanged.

### 1. A company can have fewer sections of a module

`src/lib/module-sections.ts` is a table that names Mindoo and falls through to
"everything" for everyone else — so adding a company to it can only ever
SUBTRACT, and the two existing companies cannot be touched by accident.

**It is a wall, not a menu.** The nav reads it so the tabs disappear, and every
removed page reads it too and redirects to the module root. Hiding a tab while
leaving the page one typed URL away would make this a tidier menu rather than a
decision about what the company HAS — and the difference matters most for the
five accounting screens that show money.

A redirect, never a 404: the section exists, it is simply not this company's.

### 2. The Archive tab is kept, and that is a judgement call

He named three vault sections; Mindoo's vault has four. **Nothing in this vault
is ever hard-deleted** (ADR-053, the reference BR-11) — "delete" means ARCHIVE,
and the Archive screen is the only way back. Dropping that tab would make
removing a link permanent in practice for Mindoo: a destructive change to the
three sections he DID ask for, arrived at by subtraction.

It is also a VIEW OVER his three rather than a fourth kind of record, which is
why it reads as included rather than as a fourth thing. Flagged for confirmation
— it is one line to remove if he disagrees.

### 3. The window moved, and the stage problem it exposed

ADR-075 put Mindoo's cards on the B-Systems board on his instruction; he then
moved them to ByteForce's. The window is the same window, cut in the other wall,
and the old wall is closed again — a move is only done when the old place is
empty, which is its own e2e case.

**The stage problem is real and was not obvious.** Mindoo runs the B-Systems
pipeline, which has a NEGOTIATION stage the ByteForce board does not: a Mindoo
lead sitting there has no column to land in. Silently not rendering it would
hide the deals furthest along — usually the ones most worth seeing — so it was
worth asking rather than defaulting. Asked, he chose Sending Proposals.

So the card is placed there and **carries its real stage on its face**. A column
that silently relabels a deal is worse than one that admits it, and the label
costs a line.

**Who sees them stayed the same.** The B-Systems board narrowed to the admin;
the ByteForce board has exactly one role (`byteforce_staff`), so "the ByteForce
board" would have meant every ByteForce teammate. The narrowing he approved for
this feature is kept as it moved: the platform administrator only.

- Consequences: one section table, two navs filtered, eight pages guarded, the
  foreign-card path moved from `BsCrmBoardBody` to `CrmBoardBody`, `InternalBoard`
  gaining the same inert-purple-card treatment `BsBoard` had, and the read-only
  route re-aimed at the ByteForce board.
- **Needs founder confirmation (two):**
  1. **The vault keeps its Archive tab** — without it, "remove" is permanent for
     Mindoo, which he did not ask for. Say the word and it goes.
  2. **Only you see the purple cards.** ByteForce has one staff role, so
     "appears in byteforce crm" could have meant every ByteForce teammate; I
     kept the admin-only narrowing he chose when this lived on the other board.

---

## ADR-077 — 2026-09-06 — Mindoo quotes in riyals, and one Mindoo deal can carry a ByteForce half

- Status: Accepted
- Context, in his words:

  > "change the entire landscape of Mindoo to the Saudi riyal, not the Egyptian
  > pound. Keep everything else, B-Systems and ByteForce, in the Egyptian pound."

  > "when we are sending proposals through the Mindoo platform, the admin and
  > the admin only is allowed to customize the proposal that is appearing in the
  > ByteForce CRM… for everyone else, they will just get the number and the
  > service of Mindoo, which will be in Saudi riyal. The admin could customize it
  > a little bit and say, this proposal is X amount in Saudi riyal, and then we
  > will get this sub-service for ByteForce for X amount in Egyptian pounds."

  Two features, and the second only makes sense because of the first: a Mindoo
  deal is quoted in riyals, and the piece of it ByteForce delivers is owed in
  pounds.

### 1. The currency belongs to the company

**This is a deviation from SPEC §2 ("Currency: EGP")**, which is why it is an
ADR — and it is a deviation in the LABEL only.

Nothing is stored differently and nothing needs converting. Every amount is an
integer in minor units (ADR-018), and the riyal has two decimal places exactly
as the pound does: `150050` is 1,500.50 in either. So `toPiasters`/`toPounds`
are untouched, **no migration exists for this change**, and no stored figure
moves. Three letters change in front of the number.

**There is deliberately no rate, and there must not be one.** A Mindoo deal is
quoted, invoiced and collected in riyals; a B-Systems deal in pounds. They are
separate books that are never summed — the accounting module already scopes
every figure to ONE company (ADR-052's filter, ADR-074's tenancy), so there is
no screen on which a pound and a riyal are added together. The day one exists it
needs a rate AND a date, and that is a decision to take then rather than a
default to leave lying around now.

**`formatEGP` was not deleted, it was SCOPED**, and that is the interesting
part. It is still right for the screens that are EGP by construction —
statements, payments, commissions, the whole partner subsystem — so the danger
is not that it is wrong, it is that it is *right next door*. A shared body that
keeps calling it prints "EGP 40,000" on a Mindoo proposal: correct number,
correct layout, wrong currency, and **nothing about it looks broken**.

So `money-currency.test.ts` reads the files a Mindoo account can reach and fails
if any of them calls it. That sweep is the actual deliverable; the formatter is
five lines.

### 2. The ByteForce sub-service

Two nullable columns on `Proposal`, because he chose "exactly one" when asked. A
one-to-one that can never be more than one is a row's own business; a join table
would invite a second through the back door the day somebody writes a loop.

**Two currencies on one row.** `estimatedValue` is Mindoo's riyals — what the
prospect was quoted. `bfValue` beside it is Egyptian pounds — what ByteForce is
owed for its part. Never converted, never summed, each printed through
`formatMoney` with its own brand.

Three walls, each answering a different question: **whose proposal** (Mindoo's
only, 404 otherwise), **who** (`bsystems_admin` alone — not Mindoo's staff, who
by his instruction see only their own number and service, and not ByteForce's,
who never see these cards), and **which currency** (the pound column is named
for it and the form's label says so, because this is the one field on the
platform where typing into the wrong currency is a mistake a person could
plausibly make).

### 3. The exception to "nothing writes", kept an exception

ADR-075/076 built the foreign-lead page as *"nothing writes — not disabled
versions of the controls, ABSENT"*, and that rule is what makes a read-only
window honest. This is the one exception he asked for, and it is shaped to stay
one: it edits nothing of Mindoo's (the riyal figure beside it is shown, never a
field), it posts to one endpoint that admits one role, and it renders only where
the server has already decided the reader is the administrator — so there is no
"is the button disabled" state to get wrong.

And when a lead has not been quoted yet, it says so instead of offering a button
whose endpoint would answer *"this lead has no proposal yet"*. That
always-fails control is a mistake this project already shipped once (ADR-073)
and keeps taking back out.

### 4. Where the money counts, and for whom

He chose that the sub-service counts toward ByteForce's pipeline value AND that
only he can see the sub-service. Together those mean **the money follows the
visibility**: his ByteForce dashboard includes what Mindoo owes ByteForce, and
ByteForce's own staff keep exactly the figure they have always had.

A number he cannot trace would be worse than one that is not there. Two roles,
two answers — which this codebase already does for commission (V2 §4). What it
never does is two answers for the SAME role, and that line is not crossed.

- Consequences: `CURRENCY_FOR` + `formatMoney` and ~100 call sites moved off
  `formatEGP`; one sweep test; two columns and a migration; one service with
  three walls; one admin-only endpoint; one form; the seed finally giving
  Mindoo's late-stage leads a proposal to annotate.
- **Needs founder confirmation (one):** the accounting **import/export** file
  format carries no currency — it is the original SPA's JSON. Importing an old
  EGP export into Mindoo's books would relabel those numbers as riyals without
  converting them. Mindoo's books are new and empty so nothing is at risk today,
  but if you ever intend to move figures between companies, say so and the
  importer gets a currency check.

---

## ADR-078 — 2026-09-06 — A proposal can be corrected in place, and the ByteForce sub-price is settable from both sides

- Status: Accepted
- Context: two instructions, one of them a bug report on ADR-077:

  > "put an edit button in the proposal inside the lead"

  > "also I don't see the sub price that will appear in byteforce and can't edit
  > it as an admin"

### 1. A proposal was write-once, and that was wrong

Until now the only way to change a proposal's figure was to add a SECOND
proposal record — which is not a correction, it is a re-quote: it changes the
lead's history, its "latest proposal" (ADR-012) and every figure derived from
it, in order to fix a typo.

**THE ADMIN ONLY**, his answer when asked, and the right one. This number is
what `latestProposalValue` reads, so it drives the pipeline figure, the Won
gate's prefill and — through the Won deal — the commission an agent is paid. A
control that moves somebody's commission belongs to the person who owns the
company, not to the person being paid.

`access.isAdmin` from `requireLeadAccess` is exactly that, per company: B-Systems'
admin, Mindoo's staff (which IS its whole staff, ADR-073), and — deliberately —
**nobody on ByteForce**, which has no admin role at all. Flagged.

**Two fields**, service and amount: the things a person mistypes. `sent`/`sentAt`
are not editable — they record something that HAPPENED, and the board's own
action sets them. Editing a fact about the past is a different feature with a
different name.

**Not undoable, deliberately.** ADR-045's undo is a snapshot-inverse contract
with its own kinds and guards; a new kind for a field edit would be a new
inverse and a new way for the stack to disagree with itself. An edit is already
reversible by editing again, and the activity log records that it happened.

### 2. Why he could not find the sub-price

ADR-077 put it in ONE place — the purple card in the ByteForce CRM — reading his
"the proposal that is appearing in the ByteForce CRM" as the location. But his
sentence opened with "when we are **sending proposals through the Mindoo
platform**", which is the Mindoo side, and that is where he looked.

Asked, he chose **both places**. So the panel is now on Mindoo's own lead detail
as well, where the proposal is actually sent, with a Mindoo-side endpoint beside
the B-Systems one. One service, two doors, and the service still proves the
proposal is Mindoo's however it is called.

**The honest consequence, and he was told it before choosing:** on the Mindoo
side the only accounts that exist are `mindoo_staff`, and Mindoo has no
admin/non-admin distinction — its one role IS its whole staff. So every Mindoo
teammate can set and see the ByteForce line there. Today that is one account,
his own. The moment he adds a second from /mindoo/users, that person sees it
too, which cuts against the original "everyone else will just get the number and
the service of Mindoo".

Flagged rather than solved by inventing a second Mindoo role nobody asked for —
that is a decision for him, and it is one line of guard when he wants it.

### 3. The render-prop, and why not a boolean

`GroupHistory` draws the proposal records on FIVE screens, and two of them must
never grow an editor: the partner prospect history, and the read-only foreign
lead page whose entire contract is that nothing writes (ADR-075/076).

So the edit control arrives as an optional render prop (`proposalActions`, the
`rowActions` idiom from `TodoBody`) rather than a `canEdit` flag. A boolean
would have let either of those screens sprout a button by someone passing
`true`; a missing prop cannot.

- Consequences: one service with a brand wall and an archived-lead check, three
  namespaced endpoints, one Mindoo-side sub-service route, two client forms, one
  render prop.
- **Needs founder confirmation (two):**
  1. **ByteForce proposals cannot be edited**, because ByteForce has no admin
     role — `isAdmin` is false for `byteforce_staff` by construction. Say the
     word and it opens to ByteForce staff.
  2. **On the Mindoo side, every Mindoo teammate sees the ByteForce line**, for
     the reason above. One guard when he wants it.

---

## ADR-079 — 2026-09-26 — The ByteForce board gets its own Add lead door, and it carries a rep picker

- Status: Accepted
- Context, in his words, said while looking at `/b-systems/crm?company=byteforce`:

  > "there is no add leads button"

  He was right, and it was not a regression — that head never had one.
  `CrmBoardBody` rendered a `page-head` with **no `page-actions` element at
  all**, while `BsCrmBoardBody` has carried `BsAddLeadForm` in exactly that slot
  since V2. The only ByteForce door was inside a rep's page
  (`RepLeadsBody`), two clicks away and behind a choice of rep — so on the
  screen where he actually works, there was nothing.

### 1. Why the board form needs a rep and the rep pages do not

`AddLeadForm` already took `salesRepId` as OPTIONAL, so the naive fix was to
render it with nothing but an `apiBase`. Three things were verified before
relying on that, because a form that posts into a hole is worse than no form:

· **The API accepts it.** `createLeadSchema.salesRepId` is `.optional()` (A-6,
  for partner-sourced leads) and `createLead` writes `salesRepId: null`. No
  rejection.
· **The board shows it.** `CrmBoardBody`'s query filters on brand, `archived`
  and stage — never on a rep — and the card's own subtitle already renders
  `t(common.unassigned)` for a lead with no rep. A new lead defaults to stage
  `new`, which is the board's leading column. So it is visible immediately.
· **The Leads page buckets it.** `countUnassigned` gives ByteForce an Unassigned
  card. It is real.

So an unassigned lead is neither rejected nor invisible, and the minimum change
would have been correct. It still gets a **picker**, for two reasons the sister
board does not have:

1. **ByteForce organises its leads BY REP** — its Leads page *is* a grid of rep
   cards — and there is **no UI anywhere that reassigns a ByteForce lead's rep
   after creation**. `updateLeadSchema` would accept one; nothing sends it.
   Creation is therefore the only moment the product offers, and a board form
   without a rep field would make "add from the board" mean "permanently
   unassigned".
2. **The Unassigned bucket is named `"Unassigned (Partner leads)"`.** A lead the
   founder typed himself landing in a bucket labelled for partners is a true
   row filed under a false heading.

The picker is **not a new idiom**: `PartnerAddLead` has had precisely this field
— `assignToRep`, "Assign to rep (optional)", defaulting to Unassigned — since
§7.4. The English string is reused verbatim so the product says one thing once.
The roster is the one `CrmBoardBody` already loads for its stage forms
(`listReps(ctx.brand)`), so no query was added.

### 2. The two props are mutually exclusive by construction

`salesRepId` (the rep pages' fixed rep) and `reps` (the board's roster) cannot
both act: `pickRep` is true only when `salesRepId === undefined`, and the select
is not rendered otherwise. That matters because the alternative — render the
picker and then overwrite its value with the prop — is a control that visibly
lies. A rep page has no choice to offer and does not offer one.

- Consequences: one `page-actions` element, one optional prop, one i18n key, one
  e2e case. No existing call site changes behaviour: the rep pages pass a fixed
  rep and render exactly the form they always did.

---

## ADR-080 — 2026-09-26 — MINDOO IS REMOVED, AND ITS DATA IS DELETED

- Status: Accepted. **Supersedes ADR-073, ADR-074, ADR-075, ADR-076, ADR-077 and
  ADR-078 in part** — every decision in ADR-073…077 is withdrawn; ADR-078 is
  split, and §1 of it survives (see §6 below).
- Context, in his words:

  > "remove mindoo completely / remove the portal the users the deals and
  > everything related to mindoo I will do a separate system completly for it"

  And, when the destructive half was put to him explicitly — that deleting the
  rows erases real client names and real riyal deals the moment it deploys, with
  no way back:

  > "no also delete all mindoo data don't mind the screenshot"

  Both halves are his, and the second is the reason this ADR ships a migration
  rather than a note.

### 0. What a removal is, as an engineering shape

Twenty-six days of work across six ADRs came out in three commits, and the
reason it was three rather than thirty is worth naming, because it is the
dividend of a decision taken back in ADR-067 and re-taken every time since:
**every place that had to answer "which company?" answered it in a TABLE, not a
ternary.** `configForBrand`, `staffRolesForBrand`, `rolesForCompany`,
`mentionableUsersFor`, `LEAD_ADDRESS`, `MODULE_BRANDS`, `BRAND_EYEBROW`,
`BRAND_ASSETS`. Shrinking `BRANDS` from three literals to two turned every one
of those into a compile error at the exact line that needed a decision. The
compiler wrote the diff; the work was reading it.

The mirror image is the part the compiler could not help with, and it is where
the real risk sat: **`Lead.brand` and every module `company` column are plain
TEXT** (ADR-002), held by a union and Zod and nothing else. Shrinking a
TypeScript union does not remove a row. So the removal has two halves that must
not be confused — the code half, which the type system proves, and the data
half, which only SQL can do.

### 1. The code, and the three tables it stays as

`mindoo` is out of `BRANDS`, `mindoo_staff` out of `ROLES`, and with them: the
`/mindoo` route group (11 pages, 2 layouts), `/api/mindoo/**` (18 routes),
`branding/mindoo/**`, `MINDOO_NAV` + `mindooNav`, `MINDOO_SURFACE`,
`MINDOO_ROLES`, `mindooCrmConfig`, `src/lib/i18n/dict/mindoo.ts`, the Montserrat
dependency, the `[data-brand="mindoo"]` scope and its import, and the proxy's
whole `/mindoo` clause and matcher entry.

Three lookup tables are DELIBERATELY NOT folded back into the ternaries they
replaced, even though two values make a ternary total again:

| Table | Why it stays a table |
|---|---|
| `CONFIGS` (`configForBrand`) | it is what made the compiler demand an answer for a new company instead of letting it inherit another's role gate — the ADR-073 §1 hole |
| `staffRolesForBrand` | same, for the API namespace's staff list |
| `rolesForCompany` (calendar) | a company falling through to another's roster puts the wrong people's hours on a grid, silently |

That is not sentiment. Those three are the exact shapes that turned ADR-073's
third company from a grind into an afternoon, and the guarantee they buy is
worth the same to the fourth as it was to the third. The same reasoning keeps
`CrmSurface` (one surface now), `moduleCompaniesFor` (one answer now) and
`MODULE_ADMIN_ROLES` (one role now) alive rather than inlined: each of them is a
SEAM, and a seam with one thing through it is still a seam.

`CrmCompany` also stays a separate type from `Brand` with the weak `satisfies`
subset assertion ADR-074 introduced, even though the two sets coincide again.
Restoring the equality would have been "true today", and the distinction it
encodes — whose DATA a row is, versus which company a SHELL is showing — is the
one the next app-with-its-own-address will need.

### 2. Two modules that had grown a company, and one that had grown a table

`ACCT_COMPANIES` and `VAULT_COMPANIES` go back to two. `src/lib/module-sections.ts`
— ADR-076's per-company section table — is **deleted outright** rather than
emptied: it existed to SUBTRACT Mindoo's sections and nothing else, so with
Mindoo gone every company has every section and the table could only ever answer
"yes". Eight page guards and two nav filters came out with it. What stays in
`AcctModuleNav` is `mediaHidden`, which is a different rule with a different
reason (founder decision 5, one tab, one company) and was deliberately never
folded into that table.

`user-tenancy.ts` is also **deleted**, and this one is worth the sentence.
ADR-075's four walls — `listUsers(scope)`, `assertGrantable`,
`assertUserInScope`, and the scoped impersonation mint — existed because there
were TWO administrators who must not touch each other's people. There is one.
`UserScope` had a single inhabitant, `userScopeWhere("bsystems")` compiled to a
tautology, and `assertUserInScope` could not refuse anything. A wall with one
side is not a wall, it is a comment that costs a query. What survives is the
half of ADR-075 that was never about Mindoo: the role list is enforced in the
SERVICE (`ASSIGNABLE_ROLES` + `assertGrantable` in `lib/services/users.ts`, one
constant the page and the form both read), because "reading separately and
writing freely" is the half-wall this codebase keeps rediscovering.

### 3. The window, and the money

**THE BYTEFORCE WINDOW** (ADR-075, moved by ADR-076) is gone: `showMindoo`, the
foreign-lead query, the read-only `/b-systems/crm/company-lead/[leadId]` route,
`foreignCompany` on both board card types, `.bcard[data-foreign-company]`,
`.bcard-company`, and `--color-company-mindoo*` from all three scopes. This is
the part he was looking at when he asked.

**THE SECOND CURRENCY** (ADR-077 §1) is gone, and with it the deviation from
SPEC §2 that ADR was written to record. `CURRENCY_FOR`, the per-currency locale
table and `formatMoney(amount, brand)` are deleted; all 114 call sites now call
`formatEGP`. The brand argument went with them ON PURPOSE: a parameter that can
only produce one answer is an invitation to put a second currency back without a
decision, and the ADR-077 reasoning (no rate, no date, separate books) would
have to be re-argued from scratch anyway. Nothing stored moved — both currencies
were hundredths, which is why ADR-077 needed no migration and why this needs
none either.

`money-currency.test.ts` — the sweep that failed if a Mindoo-reachable file
called `formatEGP` — is deleted with the hazard it guarded. It was the right
test for a two-currency product and is a contradiction in a one-currency one.

**THE BYTEFORCE SUB-PRICE** (ADR-077 §2, ADR-078 §2) is gone: `SubServiceForm`,
`services/foreign-sub-service.ts`, both namespaced endpoints, the `subService`
dictionary, the dashboard's `includesMindoo` hint, and — in the purge migration
— the `Proposal.bfService` / `bfValue` columns. It described what ByteForce
delivers inside a Mindoo deal; there is no such deal.

### 4. THE DATA, and why a migration

The production launcher runs `prisma migrate deploy` at boot and never
`prisma db seed` (`scripts/start.mjs`), so **a migration is the only thing that
runs by itself on the live database.** A script would have needed somebody to
remember, and "somebody will remember" is how the Mindoo administrator came to
exist on exactly one machine (ADR-074's own addendum).

`prisma/migrations/20260926140000_purge_mindoo/migration.sql` is applied, ships
in the same push as the code, and runs AFTER it. That order is deliberate in
both directions: the build it arrives with no longer knows the value `mindoo`
(and `requireLeadAccess` now 404s a brand it does not recognise — §5), so there
is no window in which a Mindoo row is both present and reachable; and if the
migration had failed, those rows would have sat unreachable rather than
half-deleted.

**It is irreversible. After it runs there is no way to recover these records
from production.**

#### The three hazards the statement order exists for

1. **RESTRICT, twice, and both implicit.** `WonDeal.leadId` and
   `Statement.milestoneId` are required relations with no `onDelete`, which
   Prisma emits as RESTRICT. A plain `DELETE FROM "Lead" WHERE brand='mindoo'`
   FAILS on any won lead, and there was one. Won deals and statements are deleted
   innermost-outward, before the leads.
2. **SET NULL, which is worse than an error.** `Client.leadId`,
   `Attachment.wonDealId` and `Attachment.statementId` are optional relations
   with no `onDelete` — also implicit. Deleting the parent does not delete these
   rows, it NULLS the pointer: an `Attachment` with every FK null is unreachable
   garbage plus an orphaned blob on disk, and a `Client` row with a nulled
   `leadId` is a surviving customer record with no lead. Deleted explicitly.
3. **Three columns that are not foreign keys at all.** `Notification.leadId`,
   `ActivityLog.actorId`/`entityId` and `UndoEntry.userId`/`entityId` are bare
   strings with no relation, no cascade and no brand column. `ActivityLog` and
   `UndoEntry` are polymorphic, so **the only way to identify a Mindoo row in
   them is to match `entityId` against the Mindoo leads — and that id set is
   unrecoverable the instant the leads are gone.** Hence step 0: the migration
   snapshots every id set into temp tables before it deletes anything.
   `UndoEntry.payload` holds JSON snapshots of Mindoo lead fields, so these are
   data, not bookkeeping.

#### The tables it touches, in order

`Attachment`(statement) → `Statement` → `Attachment`(wonDeal) → `Milestone` →
`WonDeal` → `Client` → `Notification` → `ActivityLog` → `UndoEntry` →
`TodoDone` → `MeetingAttendee` → **`Lead`** (cascading `FollowUp`, `Meeting`,
`Proposal`, `LostInfo`, `PostponeInfo`, `NegotiationNote`, `WonInfo`,
`LeadComment`) → `SalesRep` → `AcctIncome`, `AcctExpense`, `AcctMediaEntry`,
`AcctPayrollPayment`, `AcctRosterMember` (cascading `AcctRosterSegment`),
`AcctLoan` (cascading `AcctLoanPayment`), `AcctTreasuryMove`, `AcctTarget`,
`AcctSettings` → `VaultTask`, `VaultSheet`, `VaultDocument`, `VaultForm`,
`VaultLink`, `VaultEmployee` → `UserRole` → **`User`** → `ALTER TABLE
"Proposal" DROP COLUMN "bfService", "bfValue"`.

#### What it deliberately does NOT touch

`VaultTask.company IS NULL` and `VaultEmployee.company IS NULL`. Null means
UNTAGGED, and every untagged row was created by an account of the original pair
before a third company existed — the ruling is ADR-074 §5.1, and it is the
founder's own rows. Every filter is `company = 'mindoo'`, never `IS NULL`.

#### The proof

A throwaway embedded Postgres on a dedicated port with a fresh data dir — never
`.pgdata/dev`, never the e2e instance — migrated to the PRE-purge schema, seeded
with the real ByteForce and B-Systems demo data, then loaded with a Mindoo
dataset covering every hazard above (a won chain down to a statement and its
attachment, a cross-company notification, an untagged vault pair, a `bfValue`
annotation, and a To-Do mark a Mindoo account left on a **B-Systems**
follow-up). **90 Mindoo rows across 41 identifiers, all reaching zero; every
by-company table's loss exactly equal to its own Mindoo count and not one row
more; the B-Systems follow-up and both untagged vault rows surviving; no new
dangling reference in eleven orphan probes; and the whole migration re-run on a
fresh connection changing nothing.** TESTING Run 095 carries the table.

One thing was found by writing the proof rather than by review: Prisma reads
EVERY subdirectory of `prisma/migrations` as a migration, so renaming the purge
folder to `…_purge_mindoo.hold` in place did not hold it back — it applied
anyway, and the first proof run silently purged before it inserted. The harness
moves the folder out of the tree instead. IMPLEMENTATION §11.

### 5. Two hardenings that are about the NEXT removal, not this one

**`requireLeadAccess` now refuses a brand it does not know**, with 404 rather
than 403, instead of falling through to the B-Systems branches:

```ts
if (lead.brand !== "bsystems") throw new ApiError(404, "Lead not found");
```

Without that line, a row whose company no longer exists would have been
evaluated against admin/sales/agent/partner in turn and the B-Systems admin
would have inherited it. The purge makes it moot today; the point is that
shrinking a union is not a data operation, and the belt belongs beside the
braces. 404 is the ADR-073 ruling reapplied: a refusal that confirms the id
exists is a way to enumerate rows this build cannot show.

**A RETIRED ROLE MUST RESOLVE TO NOTHING.** `mindoo_staff` was on live sessions,
and a JWT minted before this deploy still carries it. `company.test.ts` and
`module-companies.test.ts` now cast it in as `"mindoo_staff" as Role` and assert
what such a session does: no company, no switch, `resolveCompany → none`,
`moduleCompaniesFor → []`, `canUseModule → false`. It stays in the 128-subset
property sweep for the same reason — the property must hold for a role the build
does not know, which is the shape of every stale session after a role is removed.
(The precedent is `companiesFor(["portal_rep" as Role])`, V2's retired role.)

### 6. ADR-078, split precisely

ADR-078 shipped two things in one commit and they have opposite fates.

**KEPT — §1, the Edit button on a proposal inside the lead.** The founder asked
for it in its own sentence ("put an edit button in the proposal inside the
lead") about a problem that has nothing to do with a second company: a proposal
was write-once, so correcting a mistyped figure meant adding a SECOND proposal,
which is not a correction but a re-quote — it moves the lead's latest value
(ADR-012), the pipeline figure, the Won gate's prefill and, through the Won
deal, an agent's commission. `ProposalEditForm`, the `proposalActions` render
prop on `GroupHistory`, the service and its three namespaced endpoints all stay.
Two edits only: the `brand` prop is gone (there is one currency to label), and
the field now reads **"Estimated value (EGP)"**. The label itself stays, on its
own merit: an amount field that names its unit is the difference between
correcting a figure and re-entering it in the wrong scale.

**REMOVED — §2, the ByteForce sub-price on both sides.** It exists only to
describe what ByteForce delivers inside a Mindoo deal.

The render prop is the reason this split cost nothing. ADR-078 §3 chose
`proposalActions` over a `canEdit` boolean so that two screens could not sprout
an editor by someone passing `true`; the same shape meant removing one of the
five screens that draw `GroupHistory` (the read-only foreign lead) took its
absence of an editor with it, and left the other four untouched.

### 7. i18n — a deliberate exception to the house rule

The house rule is stated twice in the dictionaries and is absolute as written:
*"Kept, not deleted: an EN string in this repo is asserted on, and a retired key
costs nothing"* (ADR-067, `dict/internal.ts`), and *"Kept alive by the house
convention that never deletes a key"* (ADR-063).

Keys that merely LOST THEIR CALL SITE are kept, per the rule —
`crm.common.readOnlyForeignLead` is the example, and it is kept with its reason
written beside it: its English names no company (`{company}` is interpolated),
so it is still true copy the day another company's rows are shown here again.

Keys whose ENGLISH NAMES MINDOO are **deleted**: `acctCompanies.mindoo`,
`roles.mindoo_staff`, the three `*_staff` role labels in `dict/admin.ts`, the
whole `subService` dictionary, and `dash.includesMindoo`. That is an exception
to the rule and it is taken knowingly. The rule's own reason is that an EN
string in this repo is asserted on — and no surviving test can assert these,
because every screen that rendered them is gone (checked by grep across `e2e/`
and the vitest suites before deleting). Against that, keeping them would leave
the removed company's name printed in the product's source after an instruction
to remove it completely. The rule protects strings that are still copy; these
are not.

- Consequences: 151 files, 3 commits. Gone: one route group, one API namespace,
  one brand scope, one font dependency, one role, one brand literal, one pipeline
  config, one nav, one surface, one section table, one tenancy module, one
  currency table, one sub-service service + form + two endpoints, one read-only
  route, one cross-brand token in three scopes, four test files, and 34 rows of
  i18n. Kept: three lookup tables, two seams, the subset assertion, and ADR-078
  §1. Added: one migration, one refusal in `requireLeadAccess`, one e2e written
  entirely in negatives (`e2e/mindoo-removed.spec.ts`).
- **The data is unrecoverable from production after this deploy.** The exact
  scoped-export SQL, for reading these rows out of any backup file that predates
  it, is in IMPLEMENTATION §12.

---

## ADR-081 — 2026-09-26 — THE DAILY REPORT: one person's own three days, projected and never stored

- Context — the founder, verbatim:

  > I want to add a feature inside the system called the daily report. The daily
  > report could be generated by the user himself — not the admin, not anyone —
  > the user himself generates a daily report. A daily report goes through the
  > following: how many leads did he take action on, even if this action was
  > didn't answer, or move through the CRM, or a comment on any lead — and which
  > leads had these changes. This report should be dynamic, so when I click on the
  > lead I go to the lead. And this report should be day by day. I don't need this
  > report to be kept, like what did I do yesterday, what did I do the day before
  > — just three days. I just need to look back in history just three days, the
  > past three days. I don't want to know the last month, just the last three
  > days. I should generate a daily report just to see where things are at and
  > where numbers are at. Also it should have a display on the number: how many
  > leads did you interact with this day, and what interactions were those.

  Six of his sentences are constraints, and each one is answered below. The
  interesting property of the whole feature is that it adds **no state at all**:
  the product has recorded every one of these actions since v1 and has never had
  a screen that read them BY PERSON.

### 1. IT IS THE SIGNED-IN USER'S OWN REPORT. There is no team view

"Not the admin, not anyone — the user himself." So the predicate is
`actorId = session.user.id`, taken inside the page from the session, and there is
no parameter in `dailyReportFor` that could widen it: no `userId` on a wire, no
picker, no admin-wide variant. **An admin opening the page reads HIS OWN day**,
not his team's — which is the one thing about this feature a reader is most
likely to assume the opposite of, so the page says it in words
(`dailyReport.ownOnly`) and the e2e asserts it in both directions.

A team view is a plausible next request and is deliberately NOT built: it is a
different feature with a different wall (an admin reading a rep's actions is new
information crossing a permission), and he pre-empted it in the same breath.
Flagged in PROGRESS instead.

### 2. A PURE PROJECTION. "I don't need this report to be kept"

No table, no snapshot, no generate-and-save, no cache. ADR-041's philosophy
extended from "today" to "today and the two days before it": the page computes
from `ActivityLog`, which is already the record of what happened, and "generate"
in his words means *pull it up and look at it*. `now` is injectable so a test can
name the day — the same and only concession to testability the To-Do needed.

The consequence, stated so it is not mistaken for a bug: **there is nothing to
back up, nothing to migrate, and nothing that can drift from the boards.** And
the report cannot show work done before it shipped on any record whose history
carries no actor — see the seeded-history note below.

### 3. EXACTLY THREE CAIRO DAYS, and a fourth is unreachable

"I don't want to know the last month, just the last three days."
`cairoDatesBack(now, 3)` yields today and the two before it as Cairo DATE
STRINGS; `cairoDayWindowFor` turns each into a `[start, end)` of UTC instants
through `startOfCairoDay`. There is no control on the page that reaches a fourth
day, and the e2e asserts the absence of one.

**The arithmetic is calendar arithmetic, never `- 86_400_000`.** Egypt's DST
transitions happen AT midnight, which makes one day of the year 23 hours long
(2026-04-24, whose 00:00 does not exist) and one 25 (2026-10-29). A fixed-hours
subtraction lands on the wrong Cairo date on both, invisibly, for the other 363
days. Both are pinned in the suite, at the helper level and end to end through
the projection.

`cairoDayWindowFor` and `cairoDatesBack` live in `lib/datetime.ts` beside
`startOfCairoDay`, and the To-Do's `cairoDayWindow` was refactored to CALL the
shared one. ADR-071 moved `startOfCairoDay` there for exactly this reason — "two
copies of a DST correction is two chances to fix only one of them" — and this is
the same move, one layer up. Behaviour is byte-identical; the To-Do's own DST
cases are the regression proof.

### 4. WHAT COUNTS AS AN INTERACTION: every row written against a LEAD

His three examples are examples, not the list ("even if this action was…"), so
the predicate is `entityType: "lead"` rather than an enumeration of triggers —
which also means a §10 row added next month is inside the report the day it is
added, with no edit here. The inventory, verified writer by writer:

| Recorded when | trigger |
|---|---|
| a lead is added (or arrives by partner attribution) | `create` / `PP-5` |
| marked ready to close | `B-RTC` |
| didn't-answer flagged / answered | `no_answer` / `no_answer_cleared` |
| archived / unarchived | `archived` / `unarchived` |
| an owner assigned | `assigned` |
| deleted | `deleted` |
| fields edited (including data entry's correction) | `edit` |
| every stage move, automatic transfer and same-stage record | the §10 row id |
| a comment in the lead chat | `lead_chat` |
| WhatsApp opened on the lead | `whatsapp_sent` |
| a proposal corrected in place | `proposal_edited` |
| an owner's account deleted, per lead returned | `owner_deleted` |
| undo | `undo` |

**Every one of them is attributable.** `Actor.id` is nullable and `SYSTEM_ACTOR`
exists, but a grep over `src/`, `prisma/` and `scripts/` finds `SYSTEM_ACTOR`
referenced nowhere outside its own declaration, and the only null-actor writers in
the product are `bootstrap.ts` (entityType `user`) and the SEED. So for
`entityType: "lead"` a null actor means a seeded row, and the report needs no
"unknown actor" bucket: `actorId = me` is complete rather than approximate.

**DELIBERATELY EXCLUDED, with the reason:** the POST-WIN MONEY ADMIN. A milestone
tick, a statement marked paid, a payment proof and a client edit log against
`won_deal` / `statement` / `client`, not against the lead. The WIN ITSELF IS NOT
LOST — the same transaction always writes the lead's own move row (`B-9` / `T-9`)
— only the money work that follows is outside. Filtering on `entityType: "lead"`
is also what stops a win being counted TWICE, since the `won_deal` row is a
sibling of the lead row and not a substitute for it. Resolving the money family
would be one join each (`WonDeal.leadId`, `Client.leadId`,
`Statement → Milestone → WonDeal`); it is flagged in PROGRESS rather than
guessed, because an admin who spent an afternoon on milestones genuinely worked,
and whether that is "touching a lead" is his call. The partner/agent funnel
(`entityType: "partner_prospect"`) is out too, inheriting ADR-061's removal of it
from the To-Do: his word was "leads".

**ALSO OUTSIDE IT, and named here because the inventory above claims to be
complete (review, Run 097): the two lead-scoped writes that keep no log row.**
Both sit behind `requireLeadAccess`, both are attributed and timestamped, and
neither writes to `ActivityLog` — so neither can reach this report, and an
inventory that did not say so would be a completeness claim that is false.

1. **TICKING A TO-DO TASK DONE** (`services/todo-done.ts`, `POST …/todo/done`).
   `setTodoDone` writes one `TodoDone` row carrying `completedById` /
   `completedByLabel` / `completedAt` and nothing else. Excluded, for three
   reasons rather than one: the mark is keyed to the **record**, never to a lead
   (ADR-062's own words), and it means "this task is handled", which is what the
   To-Do's Done section already shows with the same attribution; **unchecking
   DELETES the row**, so it is rewritable state and a report about what happened
   must not be built on state that can be un-happened; and making it countable
   would mean writing a NEW kind of `ActivityLog` row against every lead — new
   rows on every lead's History timeline, a new `LOG_ACTIONS` verb, and the end of
   this feature's defining property that it adds no state at all. The honest
   consequence, stated plainly: **a rep who ticks his due follow-ups and records
   nothing else reads "Leads touched: 0" for the day.** If the founder wants the
   tick to count, it counts by writing the log row — which is why this is item 5
   of the confirmations below and not a silent choice.
2. **SETTING A MEETING'S "ALSO BLOCKS" ATTENDEES** (`services/meeting-attendees.ts`,
   `PUT /api/calendar/meetings/[id]/attendees`). It replaces `MeetingAttendee`
   rows. ADR-071 built it as a statement about whose TIME a meeting occupies, not
   about the lead's progress, and it is the calendar's bookkeeping. Excluded on
   the same footing, and in the same confirmation item.

Nothing else in the product writes against a lead without logging: the grep that
produced the table above (`writeLog` over `src/lib/services`, `src/lib/api` and
`src/app/api`) now has these two as its named exceptions.

### 5. THE COUNT IS DISTINCT LEADS. He asked for the number twice

`leadCount` is the number of LEADS he touched that day, not the number of things
he did to them: "a lead touched five times is one lead" is his own phrasing of the
requirement, and the invariant
`leadCount === new Set(rows.map(r => r.entityId)).size` is asserted per day,
directly, against the database rows rather than against the projection's own
output. `interactionCount` is the other number, kept separate so neither can be
mistaken for the other, and each lead row carries its own interactions — "what
interactions were those".

Two rows written in ONE transaction are two interaction LINES on one lead, never
two leads: a stage move off a no-answer-flagged card writes `no_answer_cleared`
beside the move with the identical instant, and an `undo` lands beside the row it
reverses. Grouping by `entityId` per Cairo day is what makes that correct by
construction.

Reading `LeadComment` as a second source would have DOUBLED every comment, since
`addLeadComment` already writes its ActivityLog row inside the same transaction.
The projection reads ONE table.

### 6. EVERY LEAD IS A LINK, through the one address table

"When I click on the lead I go to the lead." `leadHref(brand, id)` — never a
hand-built path: ADR-074 exists because three hand-rolled brand ternaries all fell
through to the wrong company's screen and logged the reader out. A B-Systems row
goes to `/b-systems/crm/lead/<id>?company=bsystems`, a ByteForce row to
`/b-systems/leads/lead/<id>?company=byteforce`, and the e2e clicks both.

**A lead he can no longer open is REDACTED, not dropped.** Two populations reach
this: a DELETED lead (`deleteLead` writes its `deleted` log row in the same
transaction as the delete, and `ActivityLog.entityId` has no FK, so a deleted lead
always leaves its whole history behind), and a lead now OUTSIDE his scope (an
agent's lead since reassigned, a sales rep's lead moved out of the internal
bucket). Both would 404 if linked. So the row is **built** with `name: null`,
`href: null`, `brand: null` — ADR-071's `busyMeeting` pattern, so a field that
would have to be removed does not exist — and it **still counts**: dropping it
would silently shrink the number he asked for twice. One id-only probe tells
"Deleted lead" apart from "No longer one of your leads", which reveals existence
alone, about a row he himself acted on.

**ARCHIVED leads are the opposite case and stay full rows**, with an Archived
chip. Their detail page renders read-only, so the link works, and a lead he worked
and then archived is still work he did. This is the one place the report
deliberately differs from the To-Do, whose `leadWhere` carries `archived: false`
(ADR-043): a to-do is about what is next, a report is about what happened. The
three scope branches are now shared (`leadScopeWhere`) and the archive filter is
added on top of them where it belongs.

### 7. CROSS-COMPANY: it is a report about a PERSON, so it spans both

ADR-071 answered this shape of question three ways, and all three transfer: the
wall is the EXISTING scope and never a second one; a record the viewer may not
show is answered NARROWLY rather than dropped; and for a record that is about a
PERSON rather than a company, "the company decides WHOSE entries you are shown —
never whose time is real". ADR-071 left availability-across-the-switch as
founder-confirmation item 1: **deferred, never refused.** His words here answer it
— "how many leads did HE take action on" is one person's day.

So the report spans every company in `companiesFor(user.roles)`, each company's
leads filtered by THAT company's own scope, with ONE headline count per day across
both and a **company chip on every row**. Nothing crosses a wall: unlike ADR-071's
flagged item, every row here is the reader's OWN past action on a lead he can
currently open.

This makes it **the one screen in the merged shell whose CONTENT does not change
when you press the company switch** — precisely the "no confusion in it" failure
ADR-067 §5/§8 was written against. Three things answer that rather than one: a
line of page copy says it covers both companies; the switch REORDERS the day (the
company you are on sorts first), so the press has a visible effect; and the
address is added to `SHARED_PATHS`, so the switch keeps the path instead of
bouncing to Home.

That last one uncovered a real bug of ADR-071's: **the Calendar was never added to
`SHARED_PATHS`**, so switching company from `/b-systems/calendar` silently dropped
the reader on the dashboard, and no test referenced that list at all because it
lived inside a client component. It has been moved to `lib/crm/switch-target.ts`,
both screens are in it, and a test now fails if any path in BOTH companies' navs
is missing from it.

### 8. WHERE IT LIVES, AND WHO MAY OPEN IT

`/b-systems/daily-report`, one address, the company on the URL, guarded
`await requireCompanyPage(...)` then `narrowRoles(page, ...crmRolesFor(company))`
— byte-for-byte the To-Do's and the Calendar's shape, so the ADR-067 directory
sweep is satisfied. **No API route**: the page is server-rendered and there is
nothing to POST, which also keeps it out of the `route.ts` half of that sweep and
means the actor can only ever come from the session.

`crmRolesFor` is `[byteforce_staff]` under ByteForce and the four B-Systems
pipeline roles under B-Systems — precisely "every role that can act on a lead",
and it already carves out `bsystems_data_entry`. Data entry is the one judgement
call: it DOES act on leads (it creates them and corrects them), so it has a report
to show — but ADR-051 gave it exactly one destination and ADR-071 refused it the
calendar in as many words, "a capability it never had must not arrive through the
side door of a new page". Excluded, and FLAGGED in PROGRESS rather than decided
here.

The nav entry is added to `BYTEFORCE_NAV` and to the four pipeline role lists, and
deliberately not to `bsystems_data_entry`, whose one-item nav is ADR-051's honest
picture. `nav.test.ts` reads the page file and would fail the table if the guard
refused the company or role the nav offered.

### 9. THE INDEX, AND WHAT THE PLAN ACTUALLY DID

The query is "this actor, this day range" and `ActivityLog` had one index,
`(entityType, entityId, createdAt)`, built for the per-lead History panel. So
`@@index([actorId, createdAt])` ships in the SAME change as the page — a report
that takes seconds to open is a report he stops opening — as a real migration,
proved on a throwaway Postgres (never `.pgdata/dev`), `migrate deploy` twice plus
the statement itself run twice.

**The measurement corrected the estimate**, which is the part worth keeping. The
expectation was a `Seq Scan`. On PostgreSQL 18 with 200k rows the pre-index plan
is a Bitmap Heap Scan over the EXISTING index — it can skip-scan the leading
column — reading **3,773 rows and discarding 3,709 of them** to find this person's
64, at cost 3,683 and 180 buffers. With the new index: an Index Cond on
`(actorId, createdAt)`, 64 rows, cost 32, 12 buffers. So the failure mode was
never "no index" but "an index for the wrong question", whose cost grows with
**everybody else's** activity rather than with the reader's own day — the worse of
the two, because it is invisible on a small table. Both plans are in
docs/TESTING.md Run 096.

Rejected: `(actorId, entityType, createdAt)`. It would make `entityType` an index
condition too, which buys nothing at this cardinality, and it cannot answer
"everything this person did".

`CREATE INDEX`, not `CONCURRENTLY`: Prisma wraps a migration in a transaction and
CONCURRENTLY is illegal there. The write lock is brief at this table's size and the
migration header says so, so a future repeat on a much larger table is a
deliberate decision rather than an inherited habit.

### Smaller decisions, recorded so they are not re-guessed

- **A trigger the report cannot phrase still COUNTS.** `tFor` has no fallback and
  the phrase map is keyed on `trigger`, which the compiler cannot check — the
  ADR-075 white-screen shape. So the resolver layers: a record written in place,
  then the flat triggers, then a MOVE phrased from its destination stage, then the
  `LOG_ACTIONS` word, then a generic "Worked on this lead". A completeness test
  fails the build if any trigger the product can actually stamp lands on the
  generic. Phrasing a move from its STAGES rather than its row id is what makes a
  new §10 row read correctly on the day it is added.
- **"AUTOMATICALLY" IS THE ENGINE'S WORD, AND `auto: true` IS NOT THE SAME
  QUESTION** (review, Run 097). The engine stamps `auto: true` on an ATTENDED
  meeting outcome — the card moves with no next-action click — but the DESTINATION
  comes out of the outcome form the user filled in, so "Moved automatically to
  Sending Proposals" claimed the engine did the very work he did; and for T-6 the
  honest wording was unreachable, since `triggerForAction` never returns T-6 and
  the attended branch is its only source. The three user-chosen triggers (T-6,
  B-7, B-9) now read as plain moves, so an attended-meeting win reads "Moved to
  Won" exactly like a win reached any other way. The genuinely engine-initiated
  returns keep the automatic wording, because nobody chose their destination: the
  proposal-sent return (T-5 / B-6) and PP-2's new-number return. The completeness
  inventory had been carrying T-6 as a `stage_change` — a row shape the product
  never writes — which is exactly why the suite never saw the wording; it carries
  the real `auto_transfer` shapes now, B-9's included.
- **The English wording is DERIVED from keys the product already says** (each one
  named in a comment beside it) so the report reads in one voice, but the phrases
  are VERB-ONLY: `undoLabels` all embed `{name}`, and the row already names the
  lead above the line. **No existing English string is edited**, and
  `todoPage.doneMoved` and `stageLabel` are imported rather than restated.
- **IMPERSONATION attributes to the IMPERSONATED user.** Under impersonation
  `session.user.id` is theirs, so an admin acting as Omar fills OMAR's report.
  That is the honest reading of "what happened on this lead", but it means a
  report can contain work its owner did not personally do. **What the report can
  SAY about that is narrower than this ADR first claimed (review, Run 097): the
  `(via …)` suffix is built by ONE writer, `addLeadComment`, so it is the LEAD
  CHAT and only the lead chat whose lines can name the admin who typed them.**
  Every other lead writer stamps `label: user.name`, which under impersonation is
  the impersonated person's own name. The line therefore shows the label only when
  it really is an impersonation label (`isViaLabel`) — and deliberately NOT
  whenever it merely differs from the reader's current name, which was the first
  draft's rule and was wrong twice over: it claimed a marker the other writers
  never produce, and, because `actorLabel` is history while a rename is allowed
  (`users.ts:221` renames, `users.ts:297` keeps the old label on purpose), it put a
  person's OWN old name in the slot reserved for somebody else's work. Marking
  impersonated work on every writer is a change to stored history product-wide —
  founder item 6 below, not a fix smuggled into a report.
- **The WhatsApp mark logs even when it changes nothing.** The write is
  first-press-wins, but `writeLog` runs unconditionally after it, so a second
  person opening WhatsApp gets a row and no state change. For this report that is
  CORRECT — he did open WhatsApp — and it is recorded here so nobody later "fixes"
  interactions out of the report.
- **`owner_deleted` inflates an admin's day, legibly.** Deleting a rep with forty
  leads writes forty rows, all his. Technically true and not droppable, so it has
  its own sentence — "Returned to the admin bucket when an account was deleted" —
  which makes the number legible rather than alarming.
- **A REDACTED ROW KEEPS ITS PLACE IN THE DAY.** Rows sort the switched-to
  company first and then most-recently-touched first, and a row whose company
  cannot be named is ranked **as if it were the company being looked at** — so
  redaction changes what a row SAYS and never where it appears. Found by the
  e2e: the first draft ranked an unknown company last, which pushed every
  deleted or reassigned lead to the bottom of the day however recently it was
  worked, reading as though the report had lost track of it. Ranking through one
  function also keeps the comparator a consistent total order, which a "reorder
  only when both brands are known" rule would not be.
- **The To-Do's Done section and this report overlap for today and stay
  separate.** Done is about TASKS resolving (ADR-062); this is about ACTIONS
  taken. Merging them would lose both meanings.
- **THE THREE-DAY CLIFF IS A LOSS OF VIEW, NOT OF DATA.** `ActivityLog` keeps
  everything; only the screen stops at three days. The 3 is written once, as
  `DAILY_REPORT_DAYS` — the page does not pass a count at all, and
  `dailyReportFor` takes an optional override that only the tests use — so
  widening it later is one literal. Someone will eventually ask for a month.
- **An empty day is a section, not a gap**, and a wholly empty three days keeps
  the three zero tiles and adds one sentence. A brand-new account and the SEEDED
  DEMO DATABASE are the same case: `prisma/seed.ts` writes every demo lead's
  history with `actorId: null`, so a freshly seeded account's report is three zeros
  however rich its board looks — which is also why every e2e case performs a real
  action first.
- **Zero new design tokens, and two new CSS rules** (the bullet first claimed zero
  of both; review, Run 097 spent two). Every class already exists in
  `design-system.css`; the interaction timeline is the same `.tl-*` rail the
  per-lead History panel uses, which is the right echo, because this screen is that
  panel's TRANSPOSE — the same rows, grouped by person and day instead of by lead.
  But the echo had a seam: this is the first screen to SPLIT one timeline across a
  `<details>` fold, and the rail and the live dot are positional rules over an
  `<ol>` (`:last-child` ends the line, `:first-child` paints the newest). Split
  naively, the third line lost its rail — a gap in the middle of the day — and the
  fourth wore a second "this is the latest" dot. `.tl-list--head` /
  `.tl-list--tail` put both facts back where they belong; they re-spend
  `--color-border` and declare no colour of their own, so nothing can be missing
  from a brand scope. The `<summary>` needed two corrections of the same kind:
  `list-none` is what actually removes the disclosure triangle (Chromium draws it
  through `::marker`, and Firefox never supported `-webkit-details-marker`, which
  stays only as the Safari fallback), and `min-h-11` makes the one interactive
  control this page adds a real 44px thumb target — the e2e had been asserting 24
  under a comment that claimed 44.
- **A LEAD NAME IS FREE TEXT, AND THE FLEX ITEM HAD TO BE TOLD IT.** 200 characters
  with no space in them is a legal lead name, and without `min-w-0 wrap-anywhere`
  the name could not shrink below its min-content width: one such token pushed the
  document 110px sideways at 390px, defeating the Global DoD property the screen's
  own width sweep exists to hold. The remedy is the one `.bcard-name` and
  `.bcard-meta` already use for user text in a narrow column. The width cases now
  measure an unbreakable token as well as the seeded names, all of which have
  spaces in them. Review, Run 097.

- Consequences: one new page, one new nav entry per pipeline role, one service, one
  dict, one index migration, and two shared helpers in `lib/datetime.ts`. No
  transition row in SPEC §10 changes, no existing English string changes, no new
  table, no new column, and no role gains access to anything it did not already
  hold.

- Resolves: —
- Status: Accepted. **Needs founder confirmation (six):**
  1. **Should data entry see its own daily report?** It does act on leads. It is
     excluded on ADR-051 / ADR-071 grounds (one destination; no capability through
     a side door), which is a product choice and not a technical one.
  2. **Does the post-win money admin count as touching a lead?** Milestone ticks,
     statements marked paid, payment proofs and client edits are outside the report
     today. The join path per family is written down above; it is a small change if
     he wants his afternoon on milestones to appear.
  3. **A dual-company account's report is UNIFIED**, so it reads identically under
     either label (§7). The narrow alternative is a per-company report with a
     "+N in the other company" line — one line of difference either way.
  4. **No team view was built** (§1), by his explicit instruction. If he later
     wants "what did the team do today", that is a different feature with a
     different permission question.
  5. **Should ticking a To-Do task Done count as touching the lead?** It is the one
     everyday action that can leave no trace in this report (§4): the mark lives in
     `TodoDone`, keyed to the record, and unchecking deletes it. Same question for a
     meeting's "also blocks" attendee set. Counting either means writing a real
     `ActivityLog` row — a new verb, and new lines on every lead's History timeline
     — which is a product decision about what "an action on a lead" means, not a
     technical one.
  6. **Should work done while IMPERSONATING be marked everywhere, or only in the
     lead chat?** Today only the chat records the admin who was driving. Marking the
     rest means one shared `actorFor(user)` at every lead write, so from that day on
     stored history reads "Omar Agent (via Elmur)" for moves, archives and
     didn't-answers too. Nothing is lost either way — `actorId` is already the
     impersonated user's, and the impersonation itself is separately audited — so
     this is about what the history should SAY.

- Superseded in part by the review of Run 097, folded into the sections above:
  §4's exclusion list (the two unlogged lead writes), the impersonation bullet (the
  marker covers the lead chat, and a rename is not impersonation), the
  "automatically" wording for an attended meeting outcome, and the CSS bullet
  (two rules, not zero).

## ADR-082 — 2026-10-05 — THE FOLLOW-UP FLOW, FIVE WAYS: the chase logs itself, the column splits by date, "about" replaces "with", the Owner picker goes, and Postpone stops asking why

- Context — FIVE founder requests in one session. Four were a single message
  about the follow-up flow:

  > whenever I log didn't answer for someone who's in the following up column in
  > the day of the follow up it automatically logs another follow up until he
  > answers / the follow up column should just contain current or future dates
  > any fallen behind dates should be in a separate column called fallen behind /
  > when I move a lead to the follow up it should be following up about instead
  > of with / and remove the owner selection field

  Two questions were put to him before anything was written, because each one
  changes what gets built. He answered both:

  > **The auto-logged follow-up is dated TOMORROW.**
  > **"no keep it fallen behind in a separate column I will pick it up and make
  > another follow up date."** (So a lead that has already fallen behind is NOT
  > re-chased automatically.)

  The fifth arrived as a bug report with its own fix attached:

  > **"don't ask for anything just drop it there."**

  — on being shown that dragging a lead to Postpone / Not answering opened the
  confirm-move modal, which said "This move requires the 'postpone' fields" and
  then rendered nothing, so the move could not be completed at all.

### 1. "Didn't answer" books tomorrow's follow-up by itself (SPEC §10.1 T-12)

`setNoAnswer(brand, leadId, true, actor, now)` now writes a second FollowUp row
when — and only when — **three** conditions hold: the lead sits in the follow-up
stage *of its own pipeline* (`configForBrand(brand).followUpStage`, never a
literal), its **live** follow-up (the latest record — the same one the board's
key datum prints and the To-Do projects) is due on **today's Cairo day**, and the
press is a counting press rather than the Answered press.

**The two negatives are the design.** A follow-up in the FUTURE is left alone: he
has not chased it yet, and moving its date forward would quietly rewrite a
commitment he made. One that has already FALLEN BEHIND is left alone because he
said so in as many words — auto-relogging it would walk it forward one day per
press and silently empty the column he asked for in the same breath. The gate is
written as a single **equality** of Cairo day-strings (`utcToCairo(live.dueAt).date
=== utcToCairo(now).date`), which rejects the past and the future in one
expression; a `<=` there is exactly the behaviour he ruled out.

**What the new row inherits: the chase's own method, "following up about" text,
owner columns and context.** This is the same conversation on a later day, so its
method and its subject are still the method and the subject; a row that forgot
them would read as a new unrelated task on the To-Do and on the lead's history.
The context carries too, so an auto-logged chase after a proposal still titles
itself "Following up after proposal" rather than resetting to a generic
follow-up. The one thing NOT inherited is the TIME: `dueTimeSet = false` and the
slot takes `followUpDueAt`'s 09:00 Cairo default (ADR-061/063), because **the
system picked the day and nobody picked a clock** — inheriting a 16:45 he chose
for today's call would invent a standing appointment.

**Tomorrow is a CALENDAR day, never `now + 86_400_000`.** `utcToCairo(now).date`
then `nextCairoDate` — Egypt has a 23-hour day and a 25-hour day every year, and
a fixed-day addition lands on the wrong Cairo date on both of them, invisibly for
the other 363. Proved on all four 2026 transition days plus a 23:30-Cairo press
(already the next UTC day).

**It repeats, and it cannot pile up.** The second press of the same day finds the
live follow-up dated TOMORROW, so the gate closes: one press advances the chase
by one day and further presses that day only count. That property also carries
CONCURRENCY, which is why the order of writes inside the transaction is load
bearing: the tally `update` (which takes the lead's row lock) runs BEFORE the live
follow-up is read, so a racing press blocks, resumes, re-reads the committed row
and declines to add a second. Asserted with five genuinely overlapping
transactions against a real Postgres.

**UNDO WAS THE TRAP, and it is closed.** The press was already undoable (ADR-045)
and its payload already restored the flag and the tally (ADR-064); it now also
carries the created row's id in `created: CreatedRef[]`, and `performUndo` runs
the same `deleteCreated` the stage-event inverse uses. An undo that left the row
behind would put the lead back on tomorrow's To-Do and leave tomorrow's date on
its board card with nothing on any screen to explain either — an undo that looks
like it worked while the lead quietly re-enters the chase. The field is OPTIONAL
on the snapshot type and `deleteCreated` defaults it to `[]`, so a pending entry
written before this deploy still undoes instead of throwing (pinned by a test
that rewrites a live entry into the old shape). The FINGERPRINT is untouched:
creating a child row does not touch the lead row, so the INTEGRITY guard still
means exactly what it meant (also pinned).

**Downstream stays honest.** One `group_added` / **`FU-AUTO`** ActivityLog row is
written beside the `no_answer` row — a record creation logs itself like every
other follow-up (T-10 / §5.6), and its OWN trigger is what lets the lead's
History and the daily report say *the system* logged it rather than letting it
read as something he typed (`history.nextFollowUpAuto` pill;
`dailyReport.autoLoggedNextFollowUp`). ADR-081's headline number is **DISTINCT
LEADS**, so a press that writes two rows is still ONE lead in his count — and two
honest LINES under it, because two things really did happen. On the To-Do
(ADR-062) today's row leaves the active list for **Done / superseded** and
tomorrow's appears on tomorrow's list, which is the correct reading: the chase is
handled for today.

### 2. "Fallen behind" is a DERIVED SPLIT of Following Up, not a stage

The lead's stage stays `following_up`; the boards draw **two columns** out of it
and decide which by the live follow-up's due date (`lib/crm/fallen-behind.ts`:
`isFallenBehind`, `columnFor`, `boardColumns`). The cheap reasons are real — no
migration, no SPEC §10 rows, no drag rules of its own, nothing that keys on stage
moves — but **the decisive one is that a derived column maintains itself as days
pass**. A real stage would need somebody to drag every card across the board the
morning it aged, which is the exact work the column exists to remove. Nothing in
this product moves a card because a clock ticked, and nothing should.

Consequences, each one a decision:

- **The boundary is the CAIRO DAY, and today is not behind.** A follow-up due at
  09:00 this morning is this morning's work; a `dueAt < now` comparison calls it
  behind at 09:01 and moves the card out from under him mid-call. Day-strings
  through `utcToCairo`, so the split is identical for a viewer in any timezone
  and Egypt's transition days cannot shift it.
- **Nothing can be dropped IN.** `FALLEN_BEHIND_COLUMN` is deliberately not a
  stage id and appears in no config's `stages`, so it is not a transition target;
  both boards refuse the drop before the stage comparison (which could never
  catch it) and say so the way the Won column already says it is closed — a
  permanent `col-locked-note` ("Not a drop target"), the `col--over-blocked`
  drag-over tint, and a toast naming what to do instead. The honest way out is
  the one he described himself: give the lead a new follow-up date, and the card
  moves itself.
- **A card is dragged OUT to anywhere `following_up` already allows**, behaving
  exactly as it would from Following Up — because its stage IS `following_up`.
  There is no second code path to keep in step, and the drop modal's eyebrow
  still reads "Following Up → …", which is the proof.
- **Dragging a fallen-behind card onto Following Up is a NO-OP**, exactly as every
  same-column drop is: the stage has not changed. No new drag rule was invented
  for it; re-dating is the route.
- **THE TODAY CHIP STAYS ON FOLLOWING UP and never appears on Fallen behind.**
  Its meaning narrows rather than changing: the column is already today-or-later,
  so pressing the chip separates TODAY from LATER, which is still precisely "just
  see today's follow ups" (ADR-061) — it simply no longer also hides the overdue
  cards, because those are not in that column any more. On Fallen behind a Today
  filter could only ever count 0 and empty the column, since every card there is
  overdue by definition: a control that can only lie. No change to `TodayChip` or
  `useTodayFilter`.
- **A lead in `following_up` with NO follow-up at all belongs in FOLLOWING UP.**
  "Fallen behind" means a date has passed; a lead with no date has nothing that
  could have passed. It is owing a date, not overdue — its card already prints
  "No follow-up set", which is work for TODAY, and filing it under the column he
  has told us he will only revisit *to re-date things* would bury the one card
  whose problem is that it has no date to re-date. Pinned as a unit test rather
  than an e2e because the condition is PURE and the column it chooses is the
  whole of the behaviour. **Corrected on review:** this paragraph used to say
  "no product path can create the state", which is false. B-6 / V2 §3 returns an
  AGENT's or PARTNER's lead to Following Up with no follow-up form at all, and a
  lead can reach Sending Proposals straight from New without ever having had a
  follow-up — so the UI reaches it in two clicks. The behaviour above is
  unchanged and is the right one; only the claim about reachability was wrong,
  and the e2e header that repeated it was corrected in the same change.
- **`data-column` on every column; `data-stage` only on real stages.** The
  derived column carries no `data-stage`, so `.board [data-stage]` keeps counting
  the pipeline's own columns (8 on B-Systems, 7 on ByteForce — unchanged) while
  `[data-column]` counts one more of each. An attribute claiming it was a stage
  would be a lie the suite reads.
- **Nothing that keys on stage moves**: the To-Do, the daily report, the Leads
  tables, the lead header, the search/filter panel, the column cap and inner
  scroll, the card grip and the key datum are untouched, because the stage is
  untouched. Counts and filters compose by construction — the server narrows what
  the board is sent, and the split applies to whatever arrived.
- **Both LEAD boards get it** (the ADR-042 parity rule). **The partner/agent
  board gets nothing**: since ADR-059 it has no follow-up stage at all
  (`followUpStage: null`, follow-ups being records written from any active stage
  per PP-8), so there is no column to split. `boardColumns(stages, null)` returns
  the stages untouched, which makes that a property of the helper rather than a
  caller's good manners. Asserted in both directions.
- **TOKENS IN ALL THREE SCOPES (ADR-057's law).** A new
  `--color-stage-fallen-behind{,-accent,-chip,-chip-ink}` family in
  `branding/byteforce`, `branding/b-systems` AND `src/themes/neutral.css`, the
  `[data-stage-key="fallen-behind"]` binding in `design-system.css`, and the
  `@theme` mapping in `globals.css`. Built on the **functional red both brands
  already share** (`--color-danger`, #C0392B), identically valued in every scope
  — exactly the reasoning ADR-072 used for Postpone's shared amber: a missed
  commitment is brand-neutral, it is what the red already means on an overdue
  receivable, and the column must not read as "paused" (amber, which Postpone
  owns) or "gone" (grey, Lost). `stageKey` gets its own `case`, because that
  function's `default` is `"lost"` and a column left out of it is painted in the
  colour of a dead lead silently, with every guard green.
- **`.col-locked-note` now rides the column's own `--stage-chip-ink`** instead of
  the hardcoded `--color-stage-won-chip-ink`. Byte-identical on Won (where
  `--stage-chip-ink` resolves to exactly that token) and correct on the second
  closed column, which the hardcoded version would have painted in Won's ink.
- **The day is sampled AFTER mount**, exactly as `useTodayFilter` samples it:
  these boards are SSR'd and a render-time clock can hydration-mismatch. For one
  beat `today` is null and every card sits in its stage column — the honest "not
  known yet" rather than a guess — and a tab left open across Cairo midnight
  re-splits on its next render.

### 3. "Following up about", and the placeholder that had to move with it

`followingUpWith`'s English becomes **"Following up about"** in all four dicts
(auth, crm, internal, partners) and its **Arabic moves with the meaning**: المتابعة
مع → **المتابعة بخصوص**. Leaving the Arabic saying "with" is the drift the
byte-identical rule exists to stop, in the one direction that rule cannot see.

**This is the FOURTH sanctioned exception to ADR-037's byte-identical-EN rule**,
after ADR-051's "Deal → Lead", ADR-059 §8's "Partners & Agents" and ADR-068's
twelve-hour clock. It is recorded the way those were: a founder-directed English
rename, with the e2e **updated rather than weakened** — and since no spec read
the old wording, a new one (`e2e/follow-up-about.spec.ts`) **pins the new
wording** in both languages on every form that carries the field, so the rule
survives by being asserted rather than relaxed.

**The semantic shift is followed through.** "With" takes a PERSON, "about" takes a
TOPIC, so the placeholder could not stay "Contact person" — a field captioned
"about" over a contact-person hint is worse than either alone. New keys
(`followUpTopic` / `followUpTopicPh` / `followUpTopicPlaceholder`) carry examples
rather than a restatement of the label: "The proposal, the price, a question…" /
"العرض، السعر، سؤال…". The `contactPerson*` keys are kept and annotated as
orphaned, per the house rule that never deletes a key. On the lead's History the
record's line becomes **"About:"** (`records.aboutColon`) — a NEW key, because
`records.withColon` still serves the MEETING's attendee line, where the people
really are people one is with; sharing the key would have made a meeting read
"About: Omar, Sara".

**The DATABASE COLUMN STAYS `FollowUp.followingUpWith`.** Renaming a column for a
caption is churn, and a migration that rewrites history for a label is the kind
nobody can undo. The i18n KEY keeps its name too, deliberately: it tracks the
column it labels, which is the stable thing.

### 4. The Owner select is removed from the follow-up form

Removed from the three places it rendered — `internal/LeadEventPanel.tsx`,
`bsystems/roleForms.tsx` (the non-light branch) and
`partners/ProspectEventPanel.tsx` — together with the `ownerSalesRepId` each one
posted. `portal/groupForms.tsx` never had one (the portal stamped the owner
server-side, ADR-026), so three is the whole inventory, verified.

**ONLY THE INPUT GOES.** `FollowUp.ownerSalesRepId` / `ownerPortalRepId` stay in
the schema — history and backups carry them, and `importBackup` recreates rows
verbatim — and `followUpSchema` **keeps accepting both**, so an API caller or a
stale tab that still posts one is not 400ed and its value is still stored. That
is the same shape ADR-061 chose for `time`, and it is pinned by a pair of tests:
a posted owner is stored, and a follow-up recorded the way the product records it
now has `null` in both columns.

**WHAT READS THOSE COLUMNS, AND HOW IT DEGRADES.** Exactly one surface:
`components/internal/GroupHistory.tsx`, which renders `Owner: {name}` from
`ownerSalesRep?.name ?? ownerPortalRep` and already **gates the whole line on a
truthy owner** — so a follow-up with no owner simply has no Owner line, which was
true before this change too (the select always offered an empty "—"). It feeds the
lead detail, the prospect detail and the call sheet, all three by the same
component. Nothing else reads them: `users.ts` only documents that
`ownerPortalRepId` is SET NULL when an account is deleted (unchanged, and its own
test still passes), and `sales-reps.ts`'s comment about minting SalesRep cards for
the Owner select was updated — the roster's remaining consumers are the Add-lead
rep picker (ADR-079) and the meeting form's Technical support datalist, so the
auto-provision still runs on every CRM board open and no SalesRep row changed.
The now-dead `reps` plumbing was removed from the prospect panel and the partners
board (including two `listBsOwnerReps()` reads that nothing consumed), because an
unused prop is the dead wiring the next reader has to disprove.

**i18n keys that lost their call site** (`events.owner`, `pPanel.owner`) are kept
and annotated, per the house rule; `common.owner` is still live on the B-Systems
owner-bucket filter and the Leads table.

### 5. POSTPONE ASKS FOR NOTHING — ADR-072's "popup that always asks why" is SUPERSEDED

**ADR-072 is titled "a holding column a lead can come back OUT of, and a popup
that always asks why", and that popup existed because he asked for it:**

> "When we move the lead there, the pop up will be as he not answering at all, or
> is he no show in the meeting? Or is he not interested right now at all? these
> will be the three options and will be the the option as other will be written
> with the user"

**ADR-082 withdraws it, on his instruction, after the bug:**

> "don't ask for anything just drop it there."

The earlier decision is not pretended away — it shipped, it was right at the
time, and the person who asked for it has changed his mind having used it.

`requiredGroupForTarget` no longer answers for `postponeStage`, which is the one
line that makes the move formless: the engine stops demanding a group, so the
park commits immediately by action or by drag, exactly the way a move back to
intake and the funnel's Contacted/Waiting (PP-3) already do. **SPEC §10.1 gains
T-11**, which states it normatively — ADR-072 never wrote a §10 row at all, so
this adds the row as well as amending the behaviour — and the engine tests were
inverted to match, every one of them, rather than deleted.

The forms lose the fields: `components/shared/PostponeFields.tsx` is deleted and
both lead panels' `postponed` branch now renders a one-line note
(`postponeAsksNothing`, real Arabic) instead of an empty form with a lone button,
which is the same idiom B-Systems' `backToNew` already uses for a group-less
move. On the BOARD there is no modal at all.

**THE REAL LESSON, AND THE STRUCTURAL FIX.** The root cause was not the popup: it
was that `InternalBoard.tsx` kept its **own hand-written list** of which
destinations open a form (`to === "new"` was the single formless target it knew),
and ADR-072 added a destination it never heard of. `fieldsForTarget` returned
null, the modal opened empty, and the lead page — which resolves the same
question through the engine — kept working, which is why this survived for a
month. Both boards now **ask the engine**: `requiredGroupForTarget(config,
lead.stage, to) === null` means "commit immediately, no modal", so intake,
Postpone and every formless destination anybody adds next are right by
construction. A new engine test walks **every destination of every non-terminal
stage on both internal pipelines** and fails if its required group is one no
board form renders — the bug class, as a test. **Audited at the same time: no
other target on either board is a dead end.**

**`PostponeInfo` and its rows STAY.** They are real history of why leads were
shelved and deleting them is not what he asked for. The table simply **stops
growing**: with no required group, `persistGroup` is handed `null` and writes
nothing. `postponeSchema`, its union member and `persistGroup`'s branch are kept
so an old client posting the group is **accepted and ignored** rather than
refused, and `postponeMsgs`' five now-orphaned keys are annotated, not deleted —
they are the exact words he dictated if he ever asks the popup back.
`GroupHistory` already defaults `postponeInfos` to `[]` and iterates, so an OLD
lead renders its reason and a NEW one renders nothing; both are tested. Undo is
unchanged and still works — asserted explicitly, because the inverse of a
formless park is the stage alone, with an empty `created`.

- Alternatives considered:
  - **A real `fallen_behind` STAGE** — rejected, and this is the decision the
    whole of §2 turns on: it needs a migration, §10 rows, drag rules of its own,
    and above all somebody to move every card by hand as it aged, which defeats
    the purpose of the column. (Decision taken by the lead engineer before
    implementation; recorded here rather than re-litigated.)
  - **Splitting on `dueAt < now` instead of on the Cairo day** — rejected: it
    calls this morning's 09:00 follow-up "behind" at 09:01.
  - **Putting a follow-up-less lead in Fallen behind** — rejected: it has no date
    that could have passed, and it would hide the one card whose problem is the
    missing date.
  - **Moving the Today chip onto Fallen behind, or removing it** — rejected both
    ways: on that column it can only count 0, and on Following Up it still does
    the job he asked for, now separating today from later.
  - **Auto-relogging a fallen-behind lead** — rejected by the founder in as many
    words. It would also empty the column he asked for in the same message.
  - **Auto-logging with a FRESH method and no subject** — rejected: the chase is
    the same conversation, and a stripped row reads as a new task.
  - **Inheriting the chase's chosen TIME** — rejected: a 16:45 he picked for
    today's call is not a standing appointment, and ADR-063 exists to stop clocks
    nobody chose being printed.
  - **Writing NO ActivityLog row for the auto-logged follow-up** — rejected: §5.6
    says a record creation logs itself, and the lead's History would otherwise
    show a follow-up with no account of where it came from.
  - **Renaming `FollowUp.followingUpWith` to match the label** — rejected as
    churn; a migration for a caption.
  - **Reusing `records.withColon` for the "About:" line** — rejected: it would
    make the meeting's attendee line say "About: Omar, Sara".
  - **Dropping `ownerSalesRepId` from the schema or from Zod** — rejected: the
    columns carry history and backups, and rejecting the field would break API
    compatibility for nothing.
  - **Fixing the Postpone bug by RENDERING the fields** — available, and the
    founder explicitly chose the other road ("don't ask for anything").
  - **Deleting `PostponeInfo` / its rows / its strings** — rejected: history, and
    he asked for a popup to stop appearing, not for records to disappear.
  - **Special-casing `to === "postponed"` in each board's drop handler** —
    rejected: that is the same hand-written list that caused the bug. The boards
    ask the engine instead.


### 6. Two things the BRAND AUDIT caught, fixed in the same batch

- **`.col-locked-note`'s BOX, not just its ink.** The note that says a column is
  closed had its background and dashed border wired to `--color-accent`, which
  was unremarkable while Won was the only column that showed it — Won's own
  accent IS `--color-accent` in both brands. On the new red column it painted a
  SIGNAL PINK box under functional-red text on the B-Systems board, i.e. pink as
  a surface outside the Won cue, which the B-Systems palette rules forbid. Both
  the box and the ink now ride the column's own `--stage-bar` / `--stage-chip-ink`
  (the same vars `.col-empty` beside it already uses), and the Won note is
  BYTE-IDENTICAL because `--stage-bar` there resolves to `--color-stage-won-accent`,
  which is `#F15C24` in ByteForce and `#FF4F87` in B-Systems — exactly
  `--color-accent` in each.
- **`stageTint()` / `stageAccent()` were out of step with `stageKey()`.** Only the
  third learned the new column. The other two are handed real stage sets today, so
  nothing was wrong on screen — but a trio of switches where one knows a key and
  two do not is a latent paint bug: the next caller handed a `boardColumns()` id
  would get the neutral surface tint instead of the column's red. All three know
  it now.
- The token comment's claim that the family was built "exactly as ADR-072's
  Postpone" was also an overstatement and was corrected in place: ADR-072 shares
  only the ACCENT and warms its well and chip per brand, where all four values
  here are identical in both brands — because all four derive from the
  `--color-danger` / `-tint` / `-ink` set, which has been brand-identical since
  ADR-014/R2.

### 7. ELEVEN e2e specs went red, and not one of them was the system

Recorded because the SHAPE of the failures is the interesting part, and because a
reviewer should be able to see that none of them was shipped behaviour:

- **FOUR were the drag**, and they are the real consequence of inserting a column:
  the board moved, so helpers that aimed a card at a column by eye started landing
  on its new neighbour — which refuses drops, so the symptom was "no modal and a
  toast", i.e. the feature looking broken. They now aim by the CARD (dnd-kit scores
  the collision on the dragged card's rect, and the grip sits at the card's
  inline-start edge), the two whole-board cases get a viewport wide enough for nine
  columns, and the TOUCH helper holds at the screen edge in a loop until the target
  has auto-scrolled in rather than assuming one hover is far enough.
- **THREE asked to see the postpone REASON**, which is exactly what no longer
  exists. They assert the lead really is parked and that NO reason row was written.
  The legacy-row render moved to the integration test, because no API writes
  `PostponeInfo` any more — which is the point, and worth stating rather than
  working around.
- **TWO were the daily report**, and this pair is the most useful of the eleven: a
  "Didn't answer" on a lead due today writes two log rows now, so lead A's line
  count went 5 → 6 while the HEADLINE (distinct leads) did not move. That is
  precisely the property §1 claims, so the assertion was raised to 6 with the new
  line named rather than relaxed.
- **TWO were my own slips**: a date made relative without updating the day it
  checked for, and a ByteForce lead opened at the B-Systems address (ADR-074's
  `LEAD_ADDRESS` table has them on different screens).

### 8. THE ADVERSARIAL REVIEW: five mediums, five lows, and what each turned out to be

Two reviewers went at this batch before it shipped. Every finding was checked
against the code rather than taken on trust, each real one has a regression test,
and each test was MUTATION-CHECKED — the fix broken, the test watched go red, the
fix restored. Nothing below changes a founder-facing decision; all of it is the
same five changes, told the truth.

**The five mediums, all REAL, all fixed:**

1. **The auto-log gate read a STALE lead.** `setNoAnswer` took a `getLead`
   snapshot BEFORE its transaction and gated on `lead.stage`, while `fresh` — the
   row the tally update returns under the lock it took — sat unused two lines
   above. So a press racing a move to Meeting Setting booked tomorrow's chase for
   a lead that had already left the column his sentence named. The gate reads
   `fresh.stage` now, and the function header's claim about the lock is TRUE
   rather than aspirational: it was only ever true of the follow-up READ, and the
   comment said it of the whole gate. Pinned with two real overlapping Postgres
   transactions, so the ordering is named rather than hoped for: T1 moves the lead
   and HOLDS the row lock, the press reads `following_up` from its snapshot and
   blocks, T1 commits, and the press must believe the row it gets back.
2. **The press could book tomorrow TWICE.** The gate never asked whether the
   target day was already taken. The live follow-up is the NEWEST row, so a lead
   can carry a row dated tomorrow that is not the live one — book tomorrow by
   hand, log a chase for today, press — and a second row landed on the same day.
   That matters because the To-Do derives "done" per CAIRO DAY: any same-day
   follow-up that is not the live record reads as "superseded", so the lead showed
   up on tomorrow's list as live work AND in the same day's Done section. One
   card, twice, contradicting itself. **The decision, since the reviewer asked for
   one: the press still FLAGS and still COUNTS, and writes nothing.** The attempt
   really happened and the tally is his own "so we can know how many times we
   tried"; only the duplicate booking was wrong, and "it automatically logs
   another follow up until he answers" is already satisfied when tomorrow is
   booked. No row, and no `FU-AUTO` line either, because nothing was logged.
3. **The split never RE-SAMPLED the Cairo day.** `useEffect(—, [])` samples once
   per MOUNT, and `router.refresh()` re-renders without remounting — so a tab left
   open across midnight kept yesterday's division while the SERVER had already
   moved on. The overdue card still sat in Following Up, pressing "Didn't answer"
   on it booked nothing (the gate needs the live follow-up due TODAY), and the
   Today chip beside it counted a different day: three surfaces, one screen, three
   answers. Both boards carried a comment claiming the opposite and claiming
   parity with `useTodayFilter`, which re-sampled on every press. **A comment that
   states a false property is a defect in this repo**, so both were corrected as
   part of the fix. There is now ONE hook — `useCairoToday` — which samples after
   mount, re-arms at the next Cairo midnight (from `msUntilNextCairoDay`, derived
   from the same day-window the To-Do tiles with, never a fixed 24 hours — Egypt's
   23- and 25-hour days would drift it an hour on the two days a wrong answer is
   hardest to spot) and re-samples on `visibilitychange`, because a background
   tab's timers are throttled and a sleeping machine fires none at all. The chip
   uses the same hook and dropped its press-time sample, which was only ever there
   because nothing else refreshed the day.
4. **The split used the LATEST follow-up, not the LIVE one.** Both board feeds
   were `stage === "following_up" && l.followUps[0]`, with no newest-record gate —
   while the To-Do's identical concept has required the follow-up to be the lead's
   newest record across follow-ups, meetings, proposals and negotiation notes
   since it was written. The live path: B-6 / V2 §3 returns a light-role lead to
   Following Up with NO follow-up form, so the pre-proposal row becomes the latest
   one and the board filed the card under **Fallen behind** — a red column that
   refuses drops and tells him to re-date something he never dated. The rule now
   lives in one module (`lib/crm/live-record.ts`) and the To-Do, its completion
   marks and both boards read it from there; it was three copies of the same
   `Math.max` in two files and no copy at all in the two that had just started
   needing it. The card's KEY DATUM went through the same gate in the same change,
   because a card left printing "Next: <a date from before the proposal>" while
   sitting in the live column would have been a new inconsistency introduced by
   fixing the old one. It reads "No follow-up set" now, which is what is true.
5. **A backdated drop landed in Fallen behind SILENTLY.** The follow-up date input
   has no `min` and the server validates only the format, so a past date commits —
   and the PLACEMENT is correct, because the date really has passed. The silence
   was the defect: `commitDrop` refreshed and the card appeared two columns away,
   in a column whose own note reads "Not a drop target". That is the same failure
   the `landedHere` machinery exists to prevent. There is a toast now, naming the
   lead, where it went, why, and the way back out — and `setLanded` releases the
   Today chip of the column the card ACTUALLY went to rather than the stage it was
   dropped on. Both halves come from one pure function, `landingColumn`, checked
   against `isFallenBehind` on the boundary so the two cannot drift. **No `min`
   was added**: blocking a backdated entry is a product decision nobody has asked
   for, and recording a chase you made yesterday is a real thing.

**The five lows:**

- **`PartnersBoard` emitted `data-stage` but not `data-column`**, while both lead
  boards declare "every selector that wants the column uses `data-column`" as an
  absolute. Added, so the convention is true of three boards out of three. That
  board has no derived column, so the two attributes agree there — which is now
  the assertion.
- **The first paint printed an affirmative falsehood.** With `today === null`
  every card sits in its stage column, so the derived one was empty and said
  "Nothing has fallen behind" over a 0 count while overdue cards rendered next
  door. Suppressed until the day is known: a blank is honest, that sentence was
  not. The permanent "Not a drop target" note stays, because the column is closed
  to drops whether or not the day is known. The beat is too short to race, so the
  test holds it open instead — a second browser context with **JavaScript
  disabled** never hydrates, so the SSR paint IS the whole case.
- **Two comments claimed "no product path can create a `following_up` lead with
  no follow-up".** FALSE, and corrected in both places (the e2e spec's header and
  this ADR's own §4): the B-6 light-role return does exactly that through the UI,
  and a lead can reach Sending Proposals straight from New without ever having
  had a follow-up. The BEHAVIOUR is sound and unchanged — such a card belongs in
  Following Up, owing a date rather than overdue on one.
- **Two coverage holes, both closed.** The fallen-behind spec pinned a 2300px
  viewport for its whole describe (its drags need nine columns reachable by the
  mouse), so the new column had no PHONE case on a product whose founder works
  off a phone — two 390px cases now, neither of which drags. And postpone's e2e
  covered only the B-Systems lead panel, leaving `LeadEventPanel` — ByteForce's
  SECOND panel, with its own `fieldsForTarget` — untested, which is precisely the
  function that went stale and caused the bug this ADR fixes. Two panels, two
  cases.
- **The `FU-AUTO` activity row survives an undo that deleted its follow-up** —
  and that is RIGHT, so it is recorded rather than changed. `performUndo` deletes
  no `ActivityLog` row for any kind: it restores state, then WRITES an `undo` row
  of its own. A `lead_event` undo leaves its `group_added` line behind in exactly
  the same way. The log is an account of what happened, and the press and the
  auto-log did happen; the undo is the next thing that happened, and it says so.

- Resolves: five founder directives (no SPEC §11 A-#). **Supersedes ADR-072's
  always-asks-why popup rule.** Amends ADR-061's Today-chip meaning (narrower,
  same control), extends ADR-064's undo payload, and adds SPEC §10.1 rows T-11
  and T-12.
- Status: Accepted. **Needs founder confirmation (six):**
  1. **Should the auto-logged follow-up also fire from NEGOTIATION?** A
     negotiation response date is a follow-up row due today on a lead that is not
     in Following Up. His sentence named the column, so negotiation is excluded —
     a one-line change if he wants it.
  2. **Should a FUTURE follow-up's date be pulled forward by a "Didn't answer"
     press?** Today it is untouched. Chasing a lead early is real, and the
     product currently records the attempt without moving the date.
  3. **Is "Fallen behind" / "متأخرة" the wording he wants on the column head?**
     His phrase was "fallen behind"; the Arabic is a translation, not a dictation.
  4. **Should the "Following up about" text be a required field now that it is a
     topic rather than a person's name?** It stays optional, as it always was.
  5. **THE PRE-RENAME ROWS STILL HOLD PEOPLE'S NAMES, and the auto-log copies
     them forward.** "Following up with" became "about" as a LABEL ONLY — there
     was no migration, deliberately (a migration for a caption). So every
     follow-up recorded before this batch holds a PERSON'S NAME in a field the
     product now renders "About:", and ADR-082 §1's inheritance carries that name
     onto every auto-logged chase, one per day, for as long as the lead is
     chased. Nothing has been backfilled and nothing has silently stopped
     inheriting, because all three answers are his to pick: **(a) leave it** — the
     old rows read oddly and age out of relevance by themselves; **(b) clear the
     old values** — a one-off `UPDATE` on rows written before this deploy, which
     throws away information somebody typed; **(c) stop inheriting for pre-rename
     rows only** — keep the history readable but break the chain for exactly the
     leads where the text is a name. Option (c) needs a cutoff date in the code,
     which is a thing to maintain for ever, so it is not the default.
  6. **The INHERITED OWNER COLUMNS, now that no form sets them.** §1's auto-log
     copies `ownerSalesRepId` / `ownerPortalRepId` from the chase it continues,
     and §4 removed the only input that ever set either. So they are inherited
     forward on leads that acquired one before this batch and are `null` for
     everything recorded since — two populations in one column, with no screen
     that reads it. Keep inheriting (the chain stays faithful to what was
     recorded), or stop (the column goes uniformly null as the old chases end)?
     Kept, because dropping a field while copying a row forward is a quiet loss
     of information, and nothing reads it either way.

## ADR-083 — 2026-10-06 — EVERY LEAD, EVER, AS A REAL SPREADSHEET: two buttons on the Leads page, a leading zero that survives, and the wall copied from the page

- Context: the founder, verbatim — *"add a button to export all leads in an excel
  sheet / a button for bsystems and a button for byteforce"*. Asked where the
  buttons belong and what goes in the file, he answered: **the Leads page** (not
  the CRM board), and **every lead, ever — live pipeline, won, lost AND archived
  — with a column saying which**.

  Nothing in the product exported leads before. The two things that already
  existed were whole-module JSON dumps (the books, ADR-054, and the vault
  backup): machine formats, for re-import, not for a person to open. This is the
  first export that is *for reading*.

### 1. A REAL `.xlsx`, AND THAT IS A CORRECTNESS DECISION, NOT A PREFERENCE

A CSV would have been one line of code. It was rejected, and the reason is not
taste:

- **Every Egyptian mobile in this database starts with a zero** — `01012345678`,
  `0221000001`. Excel strips a leading zero from a CSV the instant it opens the
  file and shows `1012345678`. That is silent corruption of **the single field the
  sheet exists for**: the number he calls the lead on. There is no CSV spelling of
  "treat this as text" that Excel honours by default.
- **The table is full of Arabic names.** Excel mis-decodes UTF-8 CSV without a
  byte-order mark, and a BOM is a convention rather than a guarantee — a sheet of
  mojibake is a sheet he cannot use.

So the file is a real OOXML workbook, the phone is written as a **text cell** (it
lands in `sharedStrings`, zero intact, `t="s"` on the cell), and every other
column carries **its real type**: dates are date cells with a display format,
money and the didn't-answer tally are numbers. A spreadsheet whose columns are all
strings is a screenshot with extra steps — he could not sort it by date or sum a
column, which is the whole point of asking for Excel rather than a print.

**Proven by reading the file back**, not by inspecting the code that wrote it: 27
integration cases generate the real bytes and parse them with a *different*
library, plus raw `unzipSync` reads of `sheet1.xml`, `sharedStrings.xml` and
`styles.xml` for the two structural claims a semantic reader cannot make (is the
phone genuinely a text cell, is the sheet genuinely right-to-left). Three
mutations were applied and watched go red: the phone written as a number (3 red),
the Cairo shift removed (3 red), right-to-left forced off (1 red).

### 2. THE DEPENDENCY: `write-excel-file`, and why not the obvious one

There was no spreadsheet library in `package.json`. CLAUDE.md requires an ADR for
a stack addition, so here it is.

**Chosen: `write-excel-file@4.1.1`** (MIT), imported from its `/node` entry.

| | why |
| --- | --- |
| **Actively published** | 4.1.1 is from **June 2026**. Its sibling reader `read-excel-file@9.3.10` is from **August 2026**. Both are maintained in the open. |
| **One dependency** | `fflate` (the zip), and nothing else. Two packages added to the tree in total; `npm audit` reports **no advisory** against either (the project's nine pre-existing ones are against `next`, `prisma`, `vitest`, `sharp` and `mysql2`-via-`embedded-postgres`, and are untouched). |
| **Does exactly the four things this needs** | per-cell `type` (`String` / `Number` / `Date` / `Boolean`), per-cell `format` (the numFmt), `rightToLeft` on the sheet, and `stickyRowsCount` for the frozen header. |
| **Server runtime** | the `/node` export returns `{ toBuffer, toStream, toFile }` and is plain ESM — no native module, no WASM, no browser API. |
| **Never reaches the browser** | it is imported by exactly one module (`lib/services/leads-export.ts`), which is imported by exactly one module (`lib/api/leads-export-route.ts`), which is imported by the two `route.ts` files. The buttons are a **server component** rendering plain `<a download>` anchors — zero client JavaScript — so there is no path by which the library can be pulled into a client bundle, and `npm run build` confirms it: the First Load JS figures are unchanged. |

**Rejected, with reasons:**

- **`xlsx` (SheetJS)** — the npm package is pinned at **0.18.5**, which the
  project itself abandoned on npm years ago in favour of its own CDN. It carries
  known prototype-pollution and ReDoS advisories that will never be fixed *on
  npm*, and a dependency whose upstream has left the registry has no patch route
  at all. This is the library most people reach for and it is the wrong one.
- **`exceljs`** — the most featureful option, and the one whose reader would have
  made the round-trip test easiest. Last publish **December 2024**. For a
  dependency added to write a founder's download, "maintained" beat "capable", and
  the three features of it that would be used here (typed cells, numFmt, RTL) are
  all present in the chosen library.
- **`node-xlsx`** (April 2024, and a thin wrapper over SheetJS — it inherits the
  problem), **`@e965/xlsx`** (a SheetJS fork, July 2024), **`excel4node`** and
  **`xlsx-populate`** (no per-cell typing worth the name).

**`read-excel-file` is a DEV dependency only.** It exists so the test can read the
file back with a reader that is not the writer. It never ships.

### 3. THE WALL — worked out from the existing guards, and copied, not loosened

This is the only real risk in the feature: one request returns an entire company's
customer list in one file, onto a laptop, before anybody can notice.

**Who may reach the Leads page today**, read off
`src/app/(bsystems)/b-systems/(app)/leads/page.tsx`:

- **ByteForce** — `requireCompanyPage` resolves `byteforce` only for an account
  whose roles carry it (`companiesFor` narrows, ADR-067), so reaching that branch
  *is* proof of `byteforce_staff`. One role.
- **B-Systems** — the page narrows to `BS_PIPELINE_ROLES` and then redirects
  anything that is not `bsystems_admin` to its own board. Admin, and nobody else.

**So the export's wall is exactly that**, in `LEADS_EXPORT_ROLES`:
`bsystems → ["bsystems_admin"]`, `byteforce → ["byteforce_staff"]`.

**The four refusals, stated because they are the decision:**

- `bsystems_sales` — **refused.** Internal sales works the internal bucket and
  cannot open the admin Leads page. It would have been easy to reach for
  `staffRolesForBrand("bsystems")`, which the rest of that API namespace uses and
  which *includes* internal sales — that would have handed a salesperson the
  admin's whole book. It is not used here, and a test asserts it is not.
- `bsystems_agent` / `bsystems_partner` — **refused.** This is the answer to the
  question "if such a role can reach the page at all, decide what they get and say
  why". **They cannot reach the page at all**, so the honest answer is *nothing* —
  and it is the right one independently: an agent or a partner sees only their own
  leads everywhere in this product (`requireLeadAccess` throws on anybody else's),
  and a company-wide file would undo that permission in a single click. A
  per-owner export was considered and rejected as a feature nobody asked for: an
  agent already has their own board, their own To-Do and their own filters.
- `bsystems_data_entry` — **refused twice over**: carved out of
  `BS_PIPELINE_ROLES` (ADR-051), and not the admin.

**Enforced SERVER-SIDE, in the route, from the session.** `requireUser()` re-reads
the roles from the database on every request (ADR-017), so a revoked role bites on
the very next press with no re-login — asserted. Nothing on this path reads the
request: no `searchParams`, no `new URL(...)`, no body.

**The company is the ROUTE, not a parameter.** Two addresses —
`/api/byteforce/leads/export` and `/api/b-systems/leads/export` — behind one
shared handler that takes the company as a *function argument* the two `route.ts`
files hardcode. ADR-067 says a `?company=` on an API route would be the single way
to widen access across companies, so there isn't one; a test proves that adding
`?company=byteforce` to the B-Systems endpoint changes nothing at all.

**THE EQUIVALENCE IS THE TEST, not a second copy of the table.** A test comparing
`LEADS_EXPORT_ROLES` to a hand-written expectation would pass happily the day
somebody widened both. So `leads-export.test.ts` builds `pageReaches()` out of the
very functions the real page calls — `resolveCompany`, `crmRolesFor`,
`crmEngineRole` — in the real order, and sweeps **all 64 role subsets × both
companies**, asserting that an account can export a company exactly when it can
open that company's Leads page. Widening the export, or widening the page, turns
it red naming the role. (Checked by mutation: adding `bsystems_sales` to the table
reddened four cases, including the sweep.)

**The buttons follow the same predicate.** `leadsExportCompanies(roles)` is
`companiesFor` filtered by `canExportLeads`, computed on the server by the page
and handed to whichever body renders. The case that forced it: an account holding
`bsystems_sales` + `byteforce_staff` holds BOTH companies and can open ByteForce's
Leads page but not B-Systems' — so it is shown **one** button. The UI can never
offer a download the server then refuses, because they are one function.

**Every download is logged** — a new `LogEntityType`, `lead_export`, with the
*company* as `entityId` (the `acct_books` / `vault_backup` precedent) and
`action: "export"`. "Who pulled the whole list, and when" has to be answerable for
the one request in the product that can answer it. A refused request writes
nothing.

### 4. THE COLUMNS — twenty-one, derived from the model

In order:

| # | column | source | cell type |
| --- | --- | --- | --- |
| 1 | Name | `Lead.name` | text |
| 2 | Company | `Lead.companyName` | text |
| 3 | **Number** | `Lead.number` | **TEXT — the leading zero** |
| 4 | Email | `Lead.email` | text |
| 5 | Position | `Lead.position` | text |
| 6 | Industry | `Lead.industry` | text |
| 7 | Type | `Lead.type` via `leadTypeLabel` | text |
| 8 | Stage | `Lead.stage` via `stageLabel` | text |
| 9 | **Status** | derived — live / won / lost / archived | text |
| 10 | Owner bucket | `Lead.ownerType` via `ownerTypeLabel` | text |
| 11 | Owner | `Lead.owner.name` | text |
| 12 | Sales rep | `Lead.salesRep.name` | text |
| 13 | Introduced by partner | `Lead.partner.companyName` | text |
| 14 | Created | `Lead.createdAt` | **date**, `dd/mm/yyyy hh:mm AM/PM` |
| 15 | Last activity | `Lead.updatedAt` | **date**, `dd/mm/yyyy hh:mm AM/PM` |
| 16 | Latest follow-up | newest `FollowUp.dueAt` | **date** — see §6 |
| 17 | Latest meeting | newest `Meeting.datetime` | **date**, `dd/mm/yyyy hh:mm AM/PM` |
| 18 | Estimated value (EGP) | newest `Proposal.estimatedValue`, else `WonInfo` / `WonDeal` | **number**, pounds, `#,##0.00` |
| 19 | Lost reason | newest `LostInfo.reason` | text |
| 20 | Didn't answer (times) | `Lead.noAnswerCount` | **number**, including 0 |
| 21 | WhatsApp sent | `Lead.whatsappSentAt` | Yes / No |

**Left out, deliberately:** `description`, `requirements` and the negotiation
notes (paragraphs — one of them makes every row as tall as its longest note);
`createdByUserId` ("added by", ADR-051 — a *fourth* person-column beside Owner,
Sales rep and Partner, answering a question nobody asked of this file, and it is
on the lead's History); the lead **id** (a cuid is noise to a human, and this
sheet is for calling people, not for joining tables); `source` (it says "partner"
exactly when the Partner column is filled — the same fact twice); `readyToClose`
(an internal notification flag, not a property of the customer).

**No filters.** His sentence was "every lead, ever", so the query takes nothing
but the brand: not the Leads page's stage / owner / type / search controls, not
`?view=archived`. An export that honoured the current filters would hand him a
file whose contents depend on a query string he has forgotten he set — and it also
means **there is no client-controlled input on this path at all**, which is the
right property for this endpoint. Rows come out newest-added first, the Leads
table's own default order (`sortLeads`'s `"added"`), so the file opens in the order
of the screen the button sits on.

**THE STATUS COLUMN'S OVERLAP, decided.** `archived` is a flag and `won` / `lost`
are stages, so a lead can be both. **Archived wins**, because it is the answer to
"where did this lead go" — an archived row appears on no screen in the product,
and a sheet that called it "Won" would send him looking for a card that is not
there. **Nothing is lost by the precedence**: the Stage column sits immediately
before Status and still reads "Won", so filtering the sheet by Stage counts every
win including the archived ones. Asserted both ways.

### 5. SCALE — measured, not estimated

"All leads, ever" grows without bound, so: **both halves BUFFER.** Prisma
materialises every row of the company (plus its newest follow-up, meeting,
proposal and lost row) and the library assembles the sheet XML and zips it in
memory before a byte is sent. **The route does not stream.**

Measured on this schema and these 21 columns, with Arabic in a third of the names
and every optional record present:

| rows | file | wall clock | heap used | RSS |
| --- | --- | --- | --- | --- |
| 10,000 | 0.85 MB | **2.8 s** | 75 MB | 227 MB |
| 50,000 | 4.2 MB | 13 s | 251 MB | 558 MB |
| 100,000 | 8.4 MB | 28 s | 462 MB | 983 MB |

**At ten thousand rows this is fine** — under three seconds and under 100 MB of
heap for a founder pressing a button, on a database that holds a few hundred leads
today.

**Where it breaks is a TIMEOUT, not a crash.** Around 50,000 rows the wall clock
starts brushing a 30 s platform request limit; at 100,000 the resident set is
within a hair of a 1 GB container. That is the point at which this should stream
(`toStream`, which the library also offers) and read the leads in cursor-paged
batches instead of one `findMany`. **Deliberately not built today**: streaming
costs the row count in the response (the `X-Lead-Rows` header the e2e asserts
against), and the product is two orders of magnitude away from needing it. The
threshold is written down here and in the function's own header so the next person
finds it instead of rediscovering it in production.

### 6. BILINGUAL, AND THE TWO DATE TRAPS

- **Headers follow the viewer's language**, off the same locale cookie every screen
  reads (`getLocale`). **Twelve of the twenty-one headers reference existing Msg
  keys** (`common.name`, `common.number`, `common.created`,
  `stageForm.estimatedValue`, `callSheet.whatsappSentJustNow`, …) rather than being
  retyped — the `optionalSuffix` convention in `dict/labels.ts`: the English stays
  byte-identical to what is on screen, the Arabic is the translation that was
  already reviewed, and a column header cannot drift from the field it names. The
  Status column's **Won** and **Lost** reference `stageMsgs`, so Status and Stage
  can never disagree about a word; **Archived** references
  `archiveMsgs.archived`; the sheet's tab is `nav.leads`. Sixteen references in
  all, and **fourteen new keys**, each with real Arabic.

  **The brand audit caught two of those new keys and both were folded in before
  the gate** — recorded rather than quietly fixed, because the lesson is the
  convention's own:
    - `hWhatsapp` was a new literal whose English was byte-identical to
      `callSheet.whatsappSentJustNow` with *different* Arabic, and its Arabic
      transliterated the wordmark to واتساب against the rule `call.ts` states in
      as many words ("the brand name stays 'WhatsApp' in both languages"). It is
      a reference now, so one English string cannot grow two Arabic ones.
    - `button.ar` read "تصدير العملاء" — *export the customers*. This product
      distinguishes clients from leads by name, and the hint one line below and
      the sheet tab inside the downloaded file both said العملاء المحتملين. Three
      words for one noun on one screen. Now one.
    - `hPartner.ar` was tidied in the same pass for the same reason: the product's
      Arabic for a referral is ترشيح (`dailyReport.addedFromPartner`), so the
      partner who sent the lead is الشريك المُرشِّح.
- **An Arabic export sets the sheet right-to-left** (`rightToLeft="1"` in
  `sheetView`), so the columns run from the right and Excel's own frame flips with
  them. The English file is unchanged — asserted in both directions.
- **TRAP ONE — the time zone.** An Excel date cell is a serial number with *no*
  time zone, and the library derives it from `date.getTime()`, i.e. it reads the
  `Date` as UTC. Every instant here is UTC and every screen displays Africa/Cairo
  (SPEC §2), so handing Prisma's `Date` straight to a cell would print a lead
  created at 01:30 Cairo on the 6th as **the 5th** — the app and the sheet
  disagreeing about the day, on the column he would sort by. Every date cell
  therefore carries the **Cairo wall clock pinned to UTC**, built from the same
  `utcToCairo` the screens format through. Pinned by a test at a deliberately
  nasty instant (23:30 UTC, which is 02:30 the next day in Cairo's October DST).
- **TRAP TWO — printing a clock nobody chose.** ADR-061 made follow-ups date-only
  and ADR-063 exists precisely to stop the stored 09:00 default being rendered as
  if somebody picked it. So column 16 is **per-cell**: `dueTimeSet` true → the
  Cairo clock with `dd/mm/yyyy hh:mm AM/PM`; false → the Cairo day at midnight
  with `dd/mm/yyyy`. Midnight is also what makes Excel's own date filter exact —
  "equals 10/11/2026" does not match a serial carrying a fraction. The two times
  that *are* printed are twelve-hour, ADR-068.

### 7. THE FILENAME

`byteforce-leads-2026-10-06.xlsx` and `b-systems-leads-2026-10-06.xlsx` — the
company and the **Cairo** day, the accounting export's own convention
(`{company}-accounting-{YYYY-MM-DD}.json`). The company is in it so the two
downloads cannot collide in one Downloads folder; the date is Cairo's, not the
server's, because a file stamped yesterday because the box runs UTC is a support
question nobody should have to answer.

- Alternatives considered:
  - **CSV** — rejected on correctness, §1. This is the decision the whole ADR
    turns on, and it is the one a reasonable person would have got wrong.
  - **`xlsx` (SheetJS) from npm** — rejected: abandoned on the registry with
    unfixable advisories, §2.
  - **`exceljs`** — rejected on publishing cadence, §2. The closest call here.
  - **Generating the sheet in the BROWSER** — rejected outright: it would put a zip
    library in the client bundle *and* require the whole lead list to be sent to
    the client as JSON first, which is a worse version of the same download with no
    audit log and no server wall.
  - **`staffRolesForBrand("bsystems")` as the B-Systems wall** — rejected, §3. It
    is the guard the rest of that API namespace uses, which is exactly what makes
    it the trap: it includes internal sales.
  - **A per-owner export for agents and partners** — rejected: nobody asked, and
    the roles in question cannot reach the page the buttons live on.
  - **Honouring the Leads page's filters** — rejected, §4. "Every lead, ever."
  - **One endpoint with `?company=`** — rejected: ADR-067 names this as the one way
    to widen access across companies.
  - **A client component for the buttons** — rejected: there is nothing for
    JavaScript to do. A server component with `<a download>` works with scripting
    off and keeps the library out of the bundle.
  - **Putting the buttons on the CRM board as well** — rejected: he was asked and
    said the Leads page. Asserted as an absence.
  - **Including the lead id, `description`, `requirements` or "added by"** —
    rejected, §4.
  - **Streaming today** — rejected with a measured threshold rather than a shrug,
    §5.
  - **A Boolean cell for WhatsApp** — rejected: Excel renders a real boolean as the
    English words TRUE/FALSE in every language, and this file is bilingual.
  - **A currency literal inside the money numFmt** (`"EGP" #,##0.00`) — rejected:
    it would have to be quoted into the styles XML for no gain, and the header
    already says EGP. The cell stays a plain number so it sums.
  - **`archived` losing to `won` in the Status column** — rejected, §4.

- Resolves: one founder request (no SPEC §11 A-#). Adds `lead_export` to
  `LOG_ENTITY_TYPES`. **Deviates from SPEC §2's stack** by adding
  `write-excel-file` (runtime) and `read-excel-file` (dev) — the deviation this
  ADR exists to record. No migration, no schema change, no permission change, and
  no change to any existing route or screen other than two anchors in one page
  head.
- Status: Accepted. **Needs founder confirmation (three):**
  1. **Should an ARCHIVED WON lead read "Archived" or "Won" in the Status
     column?** Archived wins today, because it answers "where did this lead go".
     The Stage column beside it still says Won, so no count is lost either way —
     this is a wording choice, and a one-line change.
  2. **Should the file respect the Leads page's filters when they are set?** It
     ignores them on purpose ("every lead, ever"). A second "export what I am
     looking at" button is a small change if he wants both.
  3. **Should the export be available anywhere else** — the CRM board, Won Leads, a
     rep's own page? He named the Leads page, and that is where it is.

## ADR-084 — 2026-10-08 — THE EXACT LOG FOR EACH SINGLE LEAD, ADDED TO THE BACKUP AND NEVER RESHAPING IT — and the two ADR-071 tables the backup had silently stopped carrying

- Context: the founder, verbatim — *"when I export the data as json I want the
  exact log for each single lead to be extracted"*. Asked WHICH export and HOW
  DEEP, he answered: **the full system backup**, and **"activities entries
  comments dates hours meetings each single action and when it happend"**.

  He was told, when he chose it, that this was the risky one — *"that file is
  what restores your system, so changing its shape can break importing it
  back"*. He chose it anyway, so honouring that caveat is the first design
  constraint rather than an afterthought.

### 1. THE GOVERNING CONSTRAINT: IT IS ADDED, NOT RESHAPED

`importBackup` wipes the database and re-inserts `payload.tables` verbatim with
ids preserved. That file is the only thing standing between this company and
starting again from nothing. So **not one byte inside `tables` moves**: no
re-keying, no nesting a lead's children under the lead, no reordering. The log
is a SECOND, DERIVED, top-level section (`leadLogs`) that the restore path never
reads.

The suite asserts the constraint in both directions, because a one-directional
check is how this kind of thing breaks six months later:

- a NEW export (log included) wipes and restores a system exactly;
- an OLD export with the keys **deleted** — exactly what a file downloaded
  yesterday looks like — still restores, unchanged;
- a file whose `leadLogs` has been replaced with nonsense restores correctly
  anyway, proving the restore really does not read it.

### 2. `BACKUP_VERSION` STAYS AT 1, AND THE REASONING IS THE OPPOSITE OF THE INSTINCT

The instinct on adding a field is to bump the version. That would have been a
bug. `importBackup` rejects a payload whose `version` is **greater than** the
build it is fed to, so that number answers exactly one question: *can this file
still be restored here?* ADR-084 adds a key the restore path never reads and
leaves `tables` untouched — so a file written today restores **perfectly** on a
build that predates the log. Bumping it would invent an incompatibility that does
not exist and refuse a restore that would have worked, which is the one failure
mode a backup system must not have. Pinned by a test.

The log carries its own `LEAD_LOG_VERSION`, for readers of the log. A real
change to the shape of `tables` is what moves `BACKUP_VERSION`.

### 3. WHAT "EACH SINGLE ACTION" WAS READ TO MEAN

Every lead gets a header (name, company, brand, stage, owner bucket, archived,
and the WhatsApp mark as *state*) and its entries **oldest first**, so the file
reads as a story. The sources, with the resolution each one needed:

- **Its history** — `ActivityLog` `entityType: "lead"`: every stage move,
  automatic transfer, same-stage record, create, edit, assignment, archive,
  didn't-answer press and its clear, WhatsApp open, undo, delete.
- **Its deal's history**, resolved through the chain the schema gives:
  `won_deal` via `WonDeal.leadId`, `client` via `Client.leadId`, `statement` via
  Statement → Milestone → WonDeal → Lead. The daily report deliberately EXCLUDES
  this post-win money admin because it is a report about a *person's day*; a
  LEAD's own log is the opposite question, and a statement paid is unarguably
  something that happened to this lead. Each entry names which record it is
  `about`, so the two kinds are never confused.
- **Its chat** (`LeadComment`) with the body text and the resolved @mentions.
- **Its field groups**: follow-ups, meetings (with the ADR-071 accounts whose
  calendars they block), proposals, lost reasons, postpone reasons, negotiation
  notes, the won figures.
- **Its milestones and statements**, each emitting a SECOND entry at the instant
  it was completed or paid — because "when it happened" for a payment is the day
  the money arrived, not the day the row was raised.
- **Its ticked To-Do tasks** (`TodoDone`), resolved through the record the mark
  is keyed to (ADR-062 keys marks to records, never to leads), with who ticked.
- **Its attached files** — the contract and the payment proofs, reachable only
  through the deal and its statements.

The phrases come from `interactionPhrase` — **ADR-081's vocabulary, imported
rather than rewritten**, so the daily report, the History panel and this file
cannot drift into three descriptions of one event.

**Deliberately outside it**, so the scope is a decision and not an oversight:
`UndoEntry` (machinery, and the undo itself is already a logged row);
`Notification` (a message to a person, derived from an action already logged — it
would print every event twice); the WhatsApp mark **columns** (every press writes
its own history row, so an entry built from the columns would duplicate the first
of them — the mark is current state, and rides the header); `MeetingAttendee` as
its own entry (folded into its meeting, the only place the roster means
anything); and **prospect cards**, because his word was "lead".

### 4. "DATES HOURS" — EVERY ENTRY ANSWERS *WHEN*, TWICE

Each entry carries `at` (the stored UTC instant, ISO-8601, for anything reading
the file as data) and `atCairo` (the same instant on the Cairo wall clock in the
product's 12-hour convention, ADR-068) — via `formatCairo`, never a clock built
in this module. Asserted on **every** entry of the fixture, not on a sample.

And the one place where printing a clock would be a lie is honoured: a follow-up
nobody gave a time to (ADR-063) reads **date-only** in its DUE reading, while its
own LOGGED-AT stamp still carries the hour. Those are two different questions and
the file answers both.

### 5. "WHO" — OR AN HONEST SILENCE

`by` is the stored actor label where the row has one, and `null` where it does
not. The field groups (§6.2) carry no actor column in this schema at all; their
author is in the paired history entry at the same instant. **Borrowing it, or
defaulting to the admin who ran the export, would be fabricating attribution
inside an audit artefact** — so the log says it does not know. Asserted per kind.

### 6. THE BUG THIS WORK FOUND: ADR-071's CALENDAR WAS NOT IN THE BACKUP

`meetingAttendee` and `calendarEvent` were in `src/tests/db-reset.ts` and **not
in `MODELS`**. The export omitted them — and far worse, **a restore DELETED
them**: both cascade from parents the restore wipes (`user`, `meeting`), so
importing a backup took out calendar data the backup had never carried. Every
personal calendar entry and every meeting's "also blocks" roster, gone, silently.
This is the second time a table has fallen out of that list (`undoEntry` was the
first, found by hand).

Both are now in `MODELS` in FK-safe order, needing no restore twin (new tables,
no legacy shape; a pre-ADR-071 payload simply has no such key, which the `?? []`
rule already handles).

And the mechanism, because a comment saying *"keep in sync with schema.prisma"*
is not one: **`backup-models.test.ts` reads the schema and the list and fails on
any difference** — plus a duplicate check, a both-ways diff against the reset
list, and a test that proves the guard can actually fail. It is deliberately NOT
an integration round-trip: one of those needs a database and would only catch a
missing table whose rows the fixture happened to create, which is precisely how
both of these got through.

### 7. WHAT IT COSTS, MEASURED — AND THE ESCAPE HATCH THAT MEASUREMENT BOUGHT

Built from the tables **already in memory**, so it costs **no extra database
queries**. Every source is bucketed by lead id in one pass; the naive
filter-per-lead shape is leads × rows, which at 10k leads and 200k history rows
is two billion comparisons inside a web request.

Measured at **2,000 leads / 20,000 history rows / 24,000 log entries**:

| measurement | value |
|---|---|
| whole file | **15.74 MB** |
| the log section | **8.68 MB — 55.1% of it** |
| full export | **898 ms** |
| the log alone | **517 ms** |
| per entry | **~379 bytes** |

So the log **roughly doubles the file**, because it restates as prose what
`tables` holds as rows. Extrapolating linearly: ~10k leads is roughly 43 MB of
log, ~80 MB of file, ~2.5 s. The real ceiling is not the log but the route, which
`JSON.stringify`s the whole payload into one string and one `Response` — and that
ceiling now arrives twice as early.

That is why **`?log=0` omits the log**: this file is the one that rebuilds the
company, and there must always be a way to produce it that the size of the log
cannot defeat. The default is to include it, because including it is what he
asked for. The keys are **absent** when omitted, never `leadLogs: []` — an empty
array would state that no lead has a history, which is a different and false
claim. `tables` is byte-identical either way, so both files restore the same
system, and a test asserts it.

Streaming the export (NDJSON per table) is the real remedy if his database ever
grows past the tens of thousands of leads. It is not built today, with a measured
threshold rather than a shrug.

- Alternatives considered and rejected:
  - **Nesting each lead's children under the lead inside `tables`** — rejected,
    §1. It is the shape he literally described, and it would break the restore.
  - **Bumping `BACKUP_VERSION`** — rejected, §2, and it would have been a bug.
  - **A separate "lead log" endpoint or file** — rejected: he was asked which
    export and said this one.
  - **Writing a second phrase vocabulary for the file** — rejected, §3: ADR-081's
    is imported, so one event cannot acquire three descriptions.
  - **Carrying a "milestone created" entry** — rejected: `Milestone` has no
    `createdAt` in this schema, so the entry would have to invent an instant. The
    milestone PLAN rides the deal entry (whose instant is real) and a COMPLETION,
    which has a real instant, is its own dated event.
  - **Emitting the phrases in both languages** — rejected: the raw fields are
    present for any other rendering, and a second string per entry on a section
    that is already 55% of the file buys nothing a reader needs.
  - **Defaulting `by` to the exporting admin where the row has no actor** —
    rejected, §5, and it is the worst available answer.
  - **Including `Notification` rows** — rejected, §3: every event twice.
  - **Making the log opt-IN** — rejected: he asked for the export to contain it.

- Resolves: one founder request (no SPEC §11 A-#), and one unreported production
  bug (§6). No migration, no schema change, no permission change. The endpoint's
  guard is **unchanged** (`requireBsAdmin()`), and the log widens what that one
  guard hands over — which is noted below, not fixed here.
- Status: Accepted. **Needs founder confirmation (three):**
  1. **The same per-lead log for PROSPECT cards (partner/agent)?** His word was
     "lead", so prospects are out. They have their own stages and groups, and
     adding them is a contained change.
  2. **`GET /api/b-systems/backup` is still unscoped** — now 44 tables *plus*
     every lead's comment text and complete history, behind `requireBsAdmin()`
     alone. It already contained password hashes; ADR-080 raised this and it
     remains open. The log makes the prize bigger, which is a reason to answer it
     rather than a new problem.
  3. **Does he want the calendar data he has already lost?** Any restore
     performed before today silently deleted the calendar entries and meeting
     rosters that existed at that moment (§6). Nothing can bring those back; what
     is in the database now is safe from here on.

## ADR-085 — 2026-10-08 — ONE SEARCH BOX, BOTH COMPANIES: the board hops when the other company has it, and says so

- Context: the founder, verbatim — *"I want the search to be valid across both
  crm so if I searched for something and it's not in bsystesm's crm but it's in
  byteforce's it will automatically switch to byteforce crm and it will show me
  the lead."*

  ADR-067 merged the two CRMs behind one shell with the company in the URL, and
  the search box has been scoped to the company you are looking at ever since —
  which is correct, and leaves one dead end: you know the lead exists, you
  cannot remember which company it is in, and the box says nothing.

### 1. IT CANNOT WIDEN ACCESS BY ONE ROW, AND THAT DECIDED THE DESIGN

The obvious implementation is a `count` by brand: *does this search match
anything in the other company?* It is also a disclosure. A partner or an agent
would learn that **somebody else's lead** matches his search — the probe names
nothing, but it answers a question he is not entitled to ask, and then
redirects him to a board that would show him nothing when he got there.

So the probe runs **the target board's own predicate**, imported and never
restated: `bsLeadsWhere` / `ownLeadsWhere` (extracted verbatim out of
`listBsLeads` / `listOwnLeads` for this purpose) and `byteforceBoardWhere`. The
account's B-Systems role is resolved by `crmEngineRole` — the same function the
page guard uses — so the three shapes the board really has are the three shapes
the probe has:

| role | what the probe can find |
|---|---|
| `bsystems_admin` | the whole company, as the board shows it |
| `bsystems_sales` | the internal bucket only |
| `bsystems_agent` / `_partner` | that account's own cards only |
| `bsystems_data_entry`, or no role for that company | **nothing** — fail closed |

A copy of a predicate is how a probe starts reporting rows the page it sends you
to would not show you. There is no copy.

And the hop is only ever offered between companies `companiesFor(roles)` already
reports, so it inherits ADR-067's law: *nobody gains access they do not have
today.* A ByteForce-only teammate holds one company, and no probe runs at all.

### 2. IT ONLY FIRES ON AN EMPTY RESULT

A search that found something is a search that worked. Moving the founder off a
screen that is answering him would be the opposite of help.

### 3. IT HOPS AT MOST ONCE — A LOOP GUARD, NOT A POLICY

Two companies that both find nothing would redirect to each other for ever:
B-Systems finds nothing → ByteForce → finds nothing → B-Systems. `switched` on
the URL is the evidence a hop already happened, and its presence forbids another.

**The parameter does two jobs on purpose**, so the guard and the notice can
never disagree about whether a hop happened:

- `switched` = the **other** company → a hop just occurred; show the notice.
- `switched` = the **current** company → he pressed *Back*. The guard still
  holds, and there is nothing to announce, so the notice renders nothing.
  Without that second case the Back link lands on a board that finds nothing and
  bounces him straight back, and he could never return to where he started.

Junk on the wire (repeated, empty, or a dead company name) reads as **absent**,
exactly as `?company=` junk does (BUG-019) — so junk cannot silently disable the
feature, and the hop's own fresh marker is what guards the next load.

### 4. IT SAYS SO, AND THE SENTENCE IS NOT OPTIONAL

He asked for it to happen by itself, so it does — and then the screen states it:
*"Nothing in B-Systems matched “X”, so you are now in ByteForce, where it does."*

A silent switch is the one way this feature could go wrong in a way that
matters. The company switch, the board's columns and every card change at once;
with no sentence, that reads as the app losing his place rather than as it
answering him. The notice names **both** companies — "we switched" without
saying from where is barely better than silence — and carries a one-click
**Back** that keeps his search.

### 5. THE SEARCH SURVIVES, THE COMPANY-SHAPED FILTERS DO NOT

`q` and `type` cross; `owner`, `stage` and `sort` are dropped. That is not a
shortcut — it is ADR-067's CompanySwitch rule, quoted in the code: *"`owner`,
`stage` and `sort` are B-Systems-shaped and mean nothing to the ByteForce
bodies, so carrying them over would leave a board that looks filtered but is
not — which reads as data loss, not as a nav bug."* The hop is a switch, so it
obeys the switch's rule.

### 6. WHAT IT COSTS ON AN ORDINARY LOAD: NOTHING

The three free questions are asked before any query — did he search, has a hop
already happened, does this account hold a second company — and three of them
end the matter. A board load with no search, or by a locked account, runs
**zero** extra queries. Only a search by a two-company account reaches the
counts, and then it is two `count`s on the predicate the board was about to run
anyway, never a `findMany`.

### 7. WHERE IT LIVES: THE BOARD, AND ONLY THE BOARD

The CRM board is the one screen both companies render with a search box. The
**Leads** page is not: under ByteForce it is a directory of sales-rep cards with
no search box at all, and under B-Systems a flat filterable table — so there is
no "the other company's Leads page" to hop to. Flagged for the founder rather
than guessed at.

- Alternatives considered and rejected:
  - **A brand-only `count` for the probe** — rejected, §1, and it is the version
    that leaks.
  - **Searching both companies at once and showing a merged board** — rejected:
    the two pipelines have different stage sets (six columns against eight), and
    a merged board is the thing ADR-067 deliberately did not build. His words
    were "it will automatically switch".
  - **Offering a banner — "3 matches in ByteForce, show them?" — instead of
    moving** — rejected: he said "automatically switch". The banner exists, but
    it explains a move that already happened and offers the way back.
  - **A silent redirect** — rejected, §4.
  - **Dropping `q` from the Back link** — rejected: undoing an automatic move
    must not also throw away what he typed.
  - **Reusing `?company=` as the loop guard** — rejected: the company is where
    he IS, and the guard is about where he CAME FROM. One parameter for two
    different facts is how the Back link became unbuildable in the first draft.
  - **Carrying `owner` / `stage` / `sort` across** — rejected, §5.
  - **Putting the hop inside the board bodies** — rejected: the answer is a
    redirect, and a redirect thrown from inside a rendered body is a worse place
    to read it from than the page guard that already resolved the company.

- Resolves: one founder request (no SPEC §11 A-#). No migration, no schema
  change, **no permission change** — `bsLeadsWhere` / `ownLeadsWhere` are
  extractions, byte-for-byte, and `bsRoleOf` / `bsRoleOrNull` / `crmEngineRole`
  only had their parameter type WIDENED from `CurrentUser` to
  `Pick<CurrentUser, "roles">`, which every existing caller satisfies.
- Status: Accepted. **Needs founder confirmation (two):**
  1. **Should the hop also work from the LEADS page?** It does not, because
     ByteForce's Leads page is a rep directory with no search box (§7). If he
     wants it there, the ByteForce side needs a searchable leads table first —
     which is a bigger change than this one.
  2. **Should it hop for a DIRECT lookup too** — pasting a phone number into a
     lead's URL, or the call sheet? Today only the board's search box hops. His
     sentence was about searching, so that is what was built.

## ADR-086 — 2026-10-16 — UNDO AND REDO FOR THE BOOKS: one step, your own, and a state hash where there is no `updatedAt`

- Context: the founder, verbatim — *"add an undo and redo button for the accounting system"*. Asked how far back Undo should reach and whose actions it may reverse, he chose **one step, then Redo** and **only your own**, which are exactly ADR-045's two semantics for the CRM's existing undo.

  So this is not a new undo system. It is ADR-045's snapshot-inverse machinery extended to the one module that never had it — and the module where getting it wrong costs money rather than a mis-sorted card.

### 0. THIS REVERSES A LOGGED DECISION, AND THAT IS THE FIRST THING TO SAY

ADR-045 is titled *"Undo: a snapshot-inverse behind an allowlist, one step, **never financial**"*, and
its HONESTY guard (5) names as NOT undoable "a Won transition, a lead delete, a
partner conversion, a milestone check/uncheck, a statement created or marked
paid". The founder has now asked for undo on the books. So the principle changes
and the record should not be coy about it.

The distinction that makes it defensible, stated precisely:

- **ADR-045's exclusion list is NOT widened by one row.** A Won transition, a
  lead delete, a partner conversion, a milestone tick and a statement created or
  paid remain non-undoable, exactly as before. Those are CRM-side records whose
  side effects reach into commissions and a closer's pay, and reversing them is
  still refused.
- **What gains undo is the ACCOUNTING MODULE (ADR-052)** — a separate module
  that ADR-045 never addressed, whose rows are a ledger rather than a pipeline
  with side effects. Nothing in the accounting module mints a statement, moves a
  deal or pays a closer; every figure in it is computed at read time from stored
  columns (§4).

So the honest reading is not "money is now undoable". It is: the *pipeline's*
money stays untouchable, and the *ledger* — where a mistyped expense currently
has to be hunted down and retyped — gets one step back. If the founder intended
the stronger reading, this ADR is the place he should say so.

And the sentence that proves the old rule was load-bearing: before this change
every accounting delete confirmation read *"Money records cannot be undone."*
That was ADR-045's principle rendered as copy, and §9 records replacing it.

### 1. NO NEW TABLE, AND THE CONSTRAINT THAT FORCED IT WAS ALSO THE RIGHT ANSWER

It reuses `UndoEntry`. Accounting entries are distinguished by a `kind` prefixed `acct_`; the company and the redo flag live inside the existing `payload` Json column. **No schema change, no migration.**

The immediate reason was a working-tree constraint: `prisma/schema.prisma` carried an unrelated unpushed feature, and a schema edit could not be separated from it by file. But the design stands on its own merits — ADR-045 already built the fingerprint discipline, the claim-first race guard, the consumed-never-deleted rule and the retire-the-rest honesty rule. A second table would have been a second set of all four, drifting.

What it costs, recorded honestly: the `kind` comment in `prisma/schema.prisma` still lists only the lead/prospect kinds and does not mention the `acct_*` family. That comment is now incomplete and should be extended the next time the schema is touched for another reason.

### 2. THE TWO STACKS ARE ISOLATED, AND THAT WAS THE REAL INTEGRATION RISK

`pendingUndoFor(userId)` and `performUndo(actor)` took the user's newest unconsumed entry **regardless of kind**, and `performUndo` then retired *all* of that user's pending entries. Without a change:

- the CRM's lead/vault undo button would have offered an accounting entry it cannot apply, and
- a lead undo would have silently retired a pending accounting undo, and vice versa.

So `acct_`-prefixed kinds are excluded from both of the CRM's queries and from its retire sweep, and the accounting stack's own sweep is scoped to `acct_` kinds. **Lead and vault undo behave byte-identically to before** — asserted by the existing suites, and four separate mutation checks (M1-M4) prove the exclusions are load-bearing rather than decorative.

### 3. REDO IS THE INVERSE OF THE UNDO, CAPTURED LIVE

Applying an accounting undo writes a counter-entry inside the same transaction: the state the undo just *read and verified* becomes the counter-entry's snapshot, and the state it just *wrote* becomes its fingerprint. So Undo and Redo can be pressed against each other indefinitely without the data drifting — proven by a test that toggles three times and compares the whole database at each stop.

### 4. THE INVERSE IS A LIST OF WHOLE ROWS, NOT A DIFF AND NOT A PER-KIND SCRIPT

Each entry carries every row in its scope, named by the key that makes it unique, with the state it must be returned to — `null` meaning "must not exist". Applying it is therefore provably a restore rather than a replay.

Prisma 7 honours an explicit `id`, `createdAt` **and** `updatedAt` on both create and update (probed before the design relied on it), so a restore is byte-exact including timestamps. That matters beyond tidiness: `loadBooks` orders by `createdAt`, so a restored row that invented a new timestamp would come back in the wrong place in every list.

All 24 mutating accounting functions participate, and each takes **both** branches — retire the user's outstanding entries, then record exactly one inverse. Not one of them records nothing.

The scopes that are wider than they look, each because of a cascade or a `SetNull`:
- deleting a roster member takes its salary segments (cascade), its payroll marks (cascade) and nulls `AcctExpense.rosterId` — all three are snapshotted, the overrides row by row so a later edit to one is still detected;
- deleting a loan takes every repayment (cascade), restored with their own ids;
- an expense create/update/toggle/delete also moves the payroll mark at `(member, month)`, so the mark is in scope — an expense edit that moves a person-month carries **both** marks, the one it left and the one it arrived at;
- `mediaReceived` writes three rows (ledger entry, fee income, held deposit) and `mediaSent` two, so their inverses delete all of them.

Nothing in the module is denormalised: treasury, dashboards, P&L, departments and payroll are all computed at read time from stored columns. An exact row restore is therefore an exact figure restore.

### 5. THE FINGERPRINT IS A STATE HASH, BECAUSE SIX ACCOUNTING TABLES HAVE NO `updatedAt`

ADR-045 fingerprints on the entity's `updatedAt`. That is unavailable here for more than half the module: `AcctTarget`, `AcctPayrollPayment`, `AcctSettings`, `AcctRosterSegment` and `AcctLoanPayment` have **neither** timestamp, and `AcctMediaEntry` has `createdAt` without `updatedAt`.

So the fingerprint is a SHA-256 over the canonical key-sorted JSON of the live state of every row in the entry's scope. Where `updatedAt` exists this is strictly stronger than ADR-045's check; where it does not it is the honest equivalent, and arguably better, because it compares *state* rather than a touch counter — it refuses exactly when the state the inverse assumed is gone.

Its one blind spot, on record: a net-zero edit (A→B→A) between the action and the undo. The restore is still correct in that case; it is simply not *detected*.

Mutation check M6 is the demonstration: reducing the fingerprint to ADR-045's `id`+`updatedAt` turns the four timestamp-less tables' tests RED while the `AcctIncome` test stays green.

### 6. THE FINGERPRINT CANNOT SEE EVERYTHING, SO FOUR HOLES ARE CLOSED EXPLICITLY

- **Naturally-keyed refs.** The payroll mark is `(member, month)`, the target `(company, period)`, settings `(company)`. Naming them by id would have made "somebody put a *different* row at this key since" invisible to the hash and left it to crash on a unique index; named by key it is an ordinary changed-since refusal.
- **Cascades inward.** Before deleting any row, the engine refuses (409) if a child exists that the entry never recorded — otherwise undoing a loan creation after a repayment arrived would delete the repayment too.
- **Database-level collisions.** A unique collision (P2002), a dangling FK (P2003) and a vanished row (P2025) all map to 409 rather than a 500.
- **ADR-058's single-owner invariant.** A payroll override is refused if another row now covers that person-month — the forward path guarded this only on the way in. This one is reachable in real life precisely because the retire sweep is per **user**: another admin's write leaves your inverse pending.

### 7. REFUSALS CARRY A MACHINE-READABLE REASON CODE

The first integration had the client choosing its explanation by pattern-matching the server's English message. That is brittle by construction, and the naive version of it was actively wrong: a bare `/already/i` test for 409 also matched the double-payroll guard, whose message contains "already" — it would have told a bookkeeper "that step was already applied" when in truth nothing applied at all.

So the two routes return a closed set of reason codes beside the human message, defined once and imported by both halves, with the text match kept only as a fallback for an unrecognised shape. A wrong explanation of a refusal on a money screen is worse than a generic one.

### 8. THE BUTTONS SAY WHAT THEY WILL DO, AND A QUIET ONE DOES NOT LOOK AVAILABLE

Both halves render together whenever either is live, so the one flip that matters — press Undo, Undo goes quiet and Redo lights up **in the same place** — is legible as a pair; hiding one would reflow the cluster mid-interaction. When neither has anything to offer, the control renders nothing at all: an undo/redo pair is not permanent furniture, and a Redo that is always lit teaches people to distrust it.

The quiet half carries `aria-disabled` and **stays focusable**, because the real `disabled` attribute leaves the tab order and would make "Nothing to redo" unreachable by exactly the people who need to hear it. Its ink is a muted token rather than an opacity multiplier, which would have landed near 3:1.

Each button's accessible name is the verb plus the stored description of the action, never a bare arrow. The label is a finished bilingual sentence stored on the entry (ADR-045's rule), composed from row values, so it describes the **action** and travels unchanged through a toggle: "Undo: Deleted expense: Office rent" then "Redo: Deleted expense: Office rent".

### 9. THE SENTENCE THAT WOULD HAVE BECOME A LIE

Before this change every accounting delete confirmation read *"Delete this record? Money records cannot be undone."* That is the one sentence a bookkeeper reads before destroying a money row, and shipping undo would have made it false. It is replaced with copy that is true.

- Alternatives considered and rejected:
  - **A new `AcctUndoEntry` table** — rejected, §1: a second copy of ADR-045's four invariants, free to drift.
  - **A full undo stack (Ctrl+Z style)** — rejected: the founder was asked and chose one step. A held button that unwinds five money entries is a different and worse product.
  - **Undo any admin's last action** — rejected: the founder was asked and chose his own only, which is also ADR-045's rule and means two admins on the books cannot reverse each other.
  - **Fingerprinting on `updatedAt`** — rejected, §5, and it would have silently failed to guard six tables.
  - **Naming the payroll mark and the target by id** — rejected, §6.
  - **A per-kind inverse function** — rejected, §4: twenty-four hand-written scripts is twenty-four places for a money bug.
  - **A shorter window for money** — considered and NOT taken: the fingerprint already refuses once the rows move, and one constant beats two. Recorded rather than changed silently.
  - **Leaving the refusal mapping on English text** — rejected, §7.

- Resolves: one founder request (no SPEC §11 A-#). **Partially reverses ADR-045** — see §0 for exactly which half, and note that ADR-045's own exclusion list is unchanged. **No migration, no schema change, no permission change** — both routes use the existing `requireAccounting()` module guard (ADR-066) plus `acctCompanyOf()` (ADR-074), and `module-access.integration.test.ts` walks the accounting route directory and would fail if either route skipped the guard.
- Status: Accepted. **Needs founder confirmation (three):**
  1. **A write in one company's books quiets the other company's buttons.** There is one pair of buttons and one chronological history, so after a B-Systems write the last thing he did *is* a B-Systems thing, and offering the older ByteForce inverse would offer something older than his last action — which ADR-045 forbids. The company filter remains the safety wall (an inverse can never be *applied* from the wrong company's view). Flagged in case he expected two independent stacks.
  2. **A non-undoable CRM action also quiets the accounting buttons.** `invalidateUndo` was deliberately left unscoped, because its other caller replaces a whole company's books and a surviving inverse could restore an old row into new books with a fingerprint that still matched. Over-retiring makes a button go quiet; under-retiring is a money bug. Per-stack independence is a small change if he wants it.
  3. **The 10-minute window is inherited from ADR-045.** Money arguably deserves a shorter one, not a longer one.

## ADR-087 — 2026-10-25 — DARK MODE FOR THE WHOLE SYSTEM: one attribute stamped by the server, "system" resolved in CSS, and print that stays light

- Context: the founder, verbatim — *"create an entire dark mode for the entire system / also research a way to make the system more animated and more modern looking and have a better UI and UX in general / don't push anything until I approve here locally first"*. He reviewed it locally and then approved shipping it together with the leads import (ADR-088): *"after you finish it test it and them push it along with the dark version"*.

  This ADR covers the dark mode. The "more animated and more modern looking" half of the same message is being answered by the dashboard redesign, which is **not in this push** and stays local for his approval (PROGRESS, 2026-10-25).

- Decision: a three-value preference (System, Light, Dark), kept in a cookie with the locale cookie's exact shape, stamped on `<html>` by the server and resolved entirely in CSS. Dark is a second set of token values, not a second set of components. Print is always light. The light theme is unchanged, down to the computed value. Nothing touches the database.

### 1. THE CONTRACT: ONE ATTRIBUTE, ON THE FIRST BYTE

`<html data-theme="light|dark|system">`, stamped **server-side** by every route group's root layout from an httpOnly `theme` cookie. The first byte of the document already carries the theme, so the first paint cannot be the wrong one.

- **"system" is the default, and it is resolved purely in CSS** by `@media (prefers-color-scheme: dark)`. No script decides it, so nothing can run late and flash.
- **The cookie copies the locale cookie:** one-year max-age, `SameSite=Lax`, and **no `Secure` flag**, because the app is also reached over plain http on a LAN, where a Secure cookie would never be set.
- **It is parsed tolerantly.** `parseTheme` (`src/lib/theme/core.ts`) treats the cookie as the user-controlled input it is. Absent, empty, junk, a non-string or a value from some future build all read as the default. It never throws and never stamps garbage into the attribute the CSS keys on.
- **One writer.** The server action `setTheme` (`src/lib/theme/actions.ts`) is the only thing that sets the cookie. `ThemeToggle` (`src/components/shared/ThemeToggle.tsx`, three segments: System / Light / Dark) writes the attribute on `<html>` directly for an instant switch and calls the action, so the next server render agrees with what is on screen. `ThemeProvider` holds the value client-side.
- **Nothing touches the database.** No migration, no column, and no database read on the stamping path.

### 2. THE TOKENS: DARK IS A SECOND SET OF VALUES

Dark blocks select `html[data-theme="dark"][data-brand=X], html[data-theme="dark"] [data-brand=X]` (the brand scope on `<html>` itself, or on an element inside it), plus the same pair under `html[data-theme="system"]` inside `@media (prefers-color-scheme: dark)`. All three scopes carry them: `branding/byteforce/tokens.css`, `branding/b-systems/tokens.css` and `src/themes/neutral.css`. `color-scheme: dark` is set with them so the browser's native controls follow.

**Five new semantic tokens** are declared in all three scopes, so ADR-019's identical token contract still holds: `--color-on-dark`, `--color-chrome`, `--color-on-chrome`, `--color-focus-ring`, `--color-border-control`.

### 3. PRINT IS ALWAYS LIGHT

Everything dark sits inside `@media screen`. A statement or a document printed from a device in dark mode comes out exactly as it did before. `PrintLight.tsx` covers the print path, and the statement document page and the `api/files/[id]` route were changed for the same reason.

### 4. THE PHONE'S BROWSER BAR

`<meta name="theme-color">` comes from `themeViewport()`:

| Theme | Meta emitted |
| --- | --- |
| light | **nothing**, exactly as before dark mode existed; the installed app keeps the manifest's colour |
| dark | `#0B0F3D`, B-Systems Indigo Deep |
| system | a media-qualified meta, so the dark bar appears only under a dark OS |

`#0B0F3D` lives in `src/themes/theme-chrome.ts`. It is a sanctioned asset literal of the same kind as `manifest.ts`, needed because a meta tag cannot read a CSS variable. It is not a colour in a component.

### 5. THE BRAND RULES HELD

- **ByteForce orange `#F15C24` does not carry white text.** White on orange is 3.34:1 and fails; Ink on orange is 4.89:1. So in ByteForce dark, `on-primary` and `on-accent` are Ink.
- **Logos are never recoloured.** In dark, the ByteForce logo sits on a light plate (`BrandLogo.tsx`). It is never inverted or tinted.
- **The B-Systems dark canvas is Indigo Deep `#0B0F3D`.** Signal Pink is never a surface and never body text.

### 6. THE LIGHT THEME DID NOT MOVE

A change this wide puts the existing theme at risk, and nobody asked for that theme to change. A pixel and computed-style audit of the light theme compared **2,456,892 values and found 0 differences**. Separately, 188 dark screenshots were reviewed.

### 7. TWO THINGS THE TESTS HAD TO KNOW

- **The landing pages (local only) never stamp `data-theme`.** The sweep tests that guard this only apply when the landing folder exists (`existsSync`). A clean checkout without the landing work therefore passes instead of failing on a missing folder.
- **`e2e/module-bar.spec.ts` now expects 8 where it expected 5**, because the theme toggle adds segments that spec counts. This was checked: the screen really has three more segments, and the assertion was not weakened.

### 8. FILES

`src/lib/theme/{core,actions,server}.ts` with `core.test.ts`, `dark-components.test.ts` and `theme-stamp.sweep.test.ts`; `src/lib/theme-tokens.test.ts`; `src/themes/theme-chrome.ts`; `src/components/shared/{ThemeProvider,ThemeToggle,PrintLight}.tsx`; the three token files, `design-system.css` and `globals.css`; every route-group root layout; `BrandLogo.tsx`; `dict/auth.ts` (the toggle's strings); the statement document page and `api/files/[id]` (the print and document paths).

- Alternatives considered:
  - **Light as the default.** Not taken: with "system", a person who never touches the toggle gets what their device already asks for. Flagged below, because some people will see the app dark the first time after this push without having chosen it.
  - **Storing the choice on the account.** Not taken: a theme is a preference of the screen, not a business record, and the locale cookie set the precedent. The cost: the choice is per browser, not per account.
  - **Resolving "system" in JavaScript.** Not taken: CSS answers it before any script runs, so it cannot flash.
  - **White text on ByteForce orange in dark.** Rejected: at 3.34:1 it fails contrast.
  - **Inverting or tinting the logos for dark.** Rejected: logos are never recoloured. The light plate shows them exactly as issued.
  - **Dark print.** Rejected: statements and documents print as they always have.
  - **A theme-color meta in light as well.** Rejected: emitting nothing in light keeps the light theme fully unchanged, browser bar included.

- Resolves: one founder request (no SPEC §11 A-#). Keeps SPEC §4 and ADR-019: zero hardcoded colours or fonts in components, and one token contract in all three scopes, now five tokens larger. **No migration, no schema change, no permission change, no new dependency**; the theme layer is the project's own code.
- Status: Accepted. **Needs founder confirmation (two):**
  1. **The default is "system", which follows the phone or computer, rather than light.** Anyone whose device is set to dark will see the app dark the first time they open it after this push, without having chosen it. Changing the default to light is a one-line change.
  2. **Where the toggle lives:** in each app's header and on the login page. Flagged in case he wants it somewhere else, or in only one place.

## ADR-088 — 2026-10-25 — IMPORT LEADS FROM EXCEL: a template that keeps its zeros, every lead Unassigned, a duplicate skipped and named, and the whole file or nothing

- Context: the founder, verbatim — *"add import lead button when I click on it it gives me the option to download the import template or import the leads actually / after you finish it test it and them push it along with the dark version"*. He answered two questions that shaped the build: imported leads land **Unassigned**, and a phone number that is already in the system is **skipped and reported**: *"Skip it and tell me"*.

  This is ADR-083 in reverse. The export is a file for reading; this is the first file the system accepts that **creates** leads.

- Decision: one "Import leads" menu on each company's Leads page with two items, **Download template** and **Import leads**. The template is named for its company. The whole file runs in one transaction, and every row is validated before anything is written. Every skip and every repair is reported by row, and every lead is created through the existing `createLead`.

### 1. WHERE IT LIVES, AND THE WALL

`LeadsImportMenu.tsx` sits on each company's Leads page. The routes are `/api/byteforce/leads/import`, `/api/b-systems/leads/import` and their `.../import/template` twins, four addresses in all, behind one shared handler, `src/lib/api/leads-import-route.ts`. The service is `src/lib/services/leads-import.ts`. The pure rules are in `src/lib/crm/leads-import.ts` and `leads-import-plan.ts`, and the strings are in `dict/leads-import.ts`. The create rules moved to `src/lib/crm/lead-create-schema.ts` and are re-exported from `leads.ts` unchanged.

**The wall is the intersection of two existing lists; no new list was written.** An account may import into a company only if it can open that company's Leads page (ADR-083's check) **and** is on that company's create-lead list:

- ByteForce: `byteforce_staff`;
- B-Systems: `bsystems_admin` only.

This is tested across all 64 role combinations × both companies. The create lists were checked against the real create routes for every role, so an import can never let someone create leads they could not create by hand.

The intersection also means **data entry (ADR-051) can add B-Systems leads by hand but cannot import them**: `bsystems_data_entry` is on the create list but cannot open the Leads page, where the menu lives. Flagged below.

### 2. THE TEMPLATE

- **The sheet is named after its company**: "B-Systems leads" / "ByteForce leads". The other company's template is refused by name, so a ByteForce file cannot land in B-Systems through a wrong click.
- **Columns:** `Name*`, `Number*`, `Type*`, `Email`, `Company*` (optional for ByteForce), `Position`, `Industry`, `Requirements`, `Description`, `Created date`.
- **The ByteForce template takes the same column set**, ADR-083's shared one, so it also accepts Company, Position, Industry and Requirements. ByteForce's lead detail and Add-lead form do not show or edit those four fields; they appear on the call sheet and in the export. Flagged below: keep them or trim them.
- **Every typing cell is formatted as Text, rows 2–1002, and the Number column most of all.** This is ADR-083's leading-zero problem in reverse: if the template let Excel read `01012345678` as a number, the zero would be gone before the file was ever saved.
- **Type has a dropdown** of the five types. The reader also accepts the internal keys and the Arabic labels.
- **Row 2 is a marked example** ("EXAMPLE —", number 01000000000) and is skipped if it is left in.
- **Instructions sheets in English and in Arabic (RTL).**
- **Headers:** a missing required header, an unknown header or a duplicate header refuses the file and names the columns. Column order does not matter.

### 3. PHONE NUMBERS: REPAIR ONLY WHAT IS CERTAIN, NEVER GUESS A DIGIT

Every number goes through the existing `normalizePhone` / `isValidPhone` after Arabic-Indic digits are converted. Where Excel has already turned a number into a numeric cell:

| Numeric cell | Done |
| --- | --- |
| 10 digits starting 10 / 11 / 12 / 15 | the leading 0 is restored |
| 12 digits starting 201[0125] | the + is restored |
| anything else | the row is skipped with "format the column as Text" |

No digit is ever guessed. Every repair is listed by row, so he can see exactly which numbers the system changed.

**This is stricter than the Add-lead form.** The import requires 7–15 digits and stores the normalised number. The form accepts any 1–50 characters and stores them as typed.

### 4. DUPLICATES: SKIPPED, NAMED, AND THE EXISTING LEAD NEVER TOUCHED

Numbers are matched by `waDigits`, the WhatsApp rule: 010…, +20… and 0020… are one number, and landlines match digit for digit. The match runs against **all** of the company's leads, archived, won and lost included. A duplicate is skipped and reported, and the existing lead is never changed. Within the file, the first good row wins. This is his "Skip it and tell me", done literally.

**Duplicates are per company.** A number the OTHER company already holds is not a duplicate, and the lead is created. Each company's lead list stays its own, as everywhere else in the product.

### 5. CREATED DATE: OPTIONAL, AND NEVER CLAMPED

- **Accepted formats:** DD/MM/YYYY or YYYY-MM-DD text (day first), Excel date cells, and General-format serials.
- **Stored as the start of that Cairo day** (`startOfCairoDay`).
- **Future dates, dates before 2000 and days that do not exist** are skipped with a reason. They are never clamped to a nearby date.
- **The ActivityLog row and `updatedAt` keep the REAL import time** (SPEC §5.6). History says when the lead entered the system; the created date says when it actually came in.
- **This backdates `Lead.createdAt`, which nothing anticipated.** SPEC §9 and §7.4 treat a lead's creation time as the moment it was created, and §11 is silent. The default chosen: the column is optional, a filled date backdates `createdAt` only, and the audit trail never moves. Flagged below.
- **Known edge:** a Mac workbook saved on the 1904 date system would read numeric date cells about four years off. Text dates are unaffected.

### 6. UNASSIGNED ON ARRIVAL

An imported lead has no owner and no sales rep, and `createdByUserId` is the importer. Imported leads appear under **Owner: Unassigned** on B-Systems and in the **Unassigned** card on ByteForce. That card is SPEC §11 A-6's bucket and still reads "Unassigned (Partner leads)"; this is flagged below rather than renamed silently.

**On B-Systems this overrides V2 §2.2.** V2 §2.2 puts a lead the admin adds into the `admin` bucket. An imported B-Systems lead instead lands `ownerType: internal` with no owner, which is the unassigned state A-6 describes. The override rests on the founder's explicit answer, "Unassigned". A lead the admin adds by hand still goes to the `admin` bucket, exactly as before. Flagged below.

### 7. THE WHOLE FILE, OR NOTHING

- **One transaction for the whole file.** All rows are validated first, so a bad row becomes a skip with a reason rather than a failure part-way through.
- **One import per company at a time.** A transaction-scoped advisory lock on `leads_import:<company>` serialises concurrent imports into the same company, so two overlapping files are checked for duplicates one after the other, not side by side.
- **Any unexpected failure rolls everything back**, and the screen says "nothing was imported". This was proven with an injected Postgres failure on row 4 of 4: zero leads and zero log rows.
- **Re-running a file is harmless.** Every lead it already created is now a duplicate and is skipped.
- **Limits:** 1000 rows, 2 MB, `.xlsx` only, and a 40 MB ceiling on the unzipped size. The ceiling is the zip-bomb guard, because the reader unpacks every entry into memory. 1000 rows take about 4.0 s locally.

### 8. ONE CREATE PATH

Every row goes through the existing `createLead`. It can now run inside the caller's transaction and takes three new options: an optional trigger, skip-undo, and a backdated `createdAt`. There is no second create path that could drift from the Add-lead form's rules.

The trigger is `leads_import`. The daily-report phrase is "Imported the lead from Excel" / «استورد العميل المحتمل من ملف Excel», and the History pill reads "Imported from Excel".

### 9. UNDO

The import writes no per-lead undo entries, and it clears the importer's pending Undo. This is ADR-045's honesty rule: the button must never offer something older than the last thing that happened. Because `invalidateUndo` is unscoped (ADR-086, needs-confirmation item 2), an import also quiets the importer's accounting Undo/Redo pair.

### 10. THE DEPENDENCY: ADR-083'S "IT NEVER SHIPS" NO LONGER HOLDS

ADR-083 §2 says: *"`read-excel-file` is a DEV dependency only. It exists so the test can read the file back with a reader that is not the writer. It never ships."* **That line no longer holds.** The import reads the uploaded file on the server with `read-excel-file`, so `read-excel-file@^9.3.10` moved from `devDependencies` to `dependencies`. ADR-083 is not rewritten; this entry is the correction. The stack deviation ADR-083 recorded ("`write-excel-file` (runtime) and `read-excel-file` (dev)") now reads: both runtime.

- **The lockfile change is only the flag.** The root dependency list changed, and so did the `dev` flag on `read-excel-file`, `saxen`, `unzipper-esm`, `worker-f` and `node-int64`. No version changed and no integrity hash changed.
- **It still never reaches a browser.** It is imported at runtime only by `src/lib/services/leads-import.ts`, which only the import routes use.
- **The template is written with `write-excel-file`**, ADR-083's library, which was already a runtime dependency.

### 11. TESTS

58 pure-rule tests, 19 template-and-reader tests, 20 integration tests (including the injected failure on row 4 of 4) and `e2e/leads-import.spec.ts` with 7 browser tests, all passed. Four mutation checks each went red and were restored byte for byte: removing the system-duplicate check failed 4, removing the in-file duplicate check failed 2, removing the leading-zero repair failed 3, and a template Number column not formatted as Text failed 1. Run 104 has the full figures.

- Alternatives considered:
  - **Assigning imported leads to the importer, or (B-Systems) to the `admin` bucket as V2 §2.2 does for a hand-added lead.** Not taken: the founder chose Unassigned.
  - **Updating the existing lead on a duplicate.** Rejected: the founder chose "Skip it and tell me", and an import that silently changes a lead someone is working is the worse failure.
  - **Committing the good rows and failing per row.** Rejected: one transaction. Validation first turns a bad row into a skip, and an unexpected failure leaves nothing half-imported.
  - **Repairing any numeric phone cell.** Rejected: only the two shapes whose missing character is certain are repaired, and everything else is skipped.
  - **Clamping an impossible or future date.** Rejected: such dates are skipped with a reason.
  - **Accepting CSV.** Not taken: ADR-083 §1's reasons (the leading zero, the Arabic) apply in both directions.
  - **A second create path for imports.** Rejected, §8.
  - **An undo entry per imported lead.** Rejected, §9.
  - **A "needs an owner" notification per imported lead.** Not sent: a big file would spam. Flagged below.

- Resolves: one founder request. **No SPEC §11 A-# is resolved**; imported leads land in A-6's Unassigned state and A-6 itself is unchanged. **Overrides V2 §2.2** for imported B-Systems leads only (§6). **Corrects ADR-083 §2** on `read-excel-file` (dev → runtime). Backdating `createdAt` is a default chosen where SPEC §11 is silent (§5). Adds the `leads_import` trigger. **No migration, no schema change, no permission change**: the wall is the intersection of two existing lists.
- Status: Accepted. **Needs founder confirmation (seven):**
  1. **The ByteForce card still reads "Unassigned (Partner leads)"**, though imported leads land there too. Renaming it is a wording change he should make, not one to make for him.
  2. **Imports send no per-lead "needs an owner" notification.** A file of several hundred leads would otherwise send several hundred notifications.
  3. **Imported numbers are stored normalised and must have 7–15 digits.** The Add-lead form stores any 1–50 characters as typed. Two leads entered two ways can look different on screen, even though duplicate matching treats them the same.
  4. **A filled Created date backdates `Lead.createdAt`**, which SPEC §9/§7.4 never anticipated and §11 does not cover. Backdated leads sort into their real dates (an imported lead dated last March sits with March, not at the top of the list), and they show **12:00 AM** in the export's Created column, because the stored instant is the start of that Cairo day. The History keeps the real import time.
  5. **Imported B-Systems leads land Unassigned (`ownerType: internal`, no owner), overriding V2 §2.2**, under which a lead the admin adds goes to the `admin` bucket. This follows his answer, "Unassigned", and A-6's unassigned state.
  6. **Data entry (ADR-051) can add B-Systems leads by hand but cannot import them**, because it has no Leads page. Widening that would mean giving data entry the Leads page, or a second door to the import.
  7. **The ByteForce template accepts Company, Position, Industry and Requirements**, ADR-083's shared column set, though ByteForce's lead detail and Add-lead form do not show or edit them. They are visible on the call sheet and in the export. Keep or trim.

## ADR-089 — 2026-10-25 — THE HOME'S NUMBERS: B-Systems money read from the records B-Systems actually writes, a cell for every stage, and no count-up from zero

- Context: the founder, verbatim — *"we need to upgrade the dashboord and make sure that it works"*. An audit of the Home before any redesign found four wrong numbers, filed as three bugs. BUG-024 covers both B-Systems money tiles (Won value and To be collected), BUG-025 covers Leads per stage, and BUG-026 covers the count-up. Asked *"The four dashboard number bugs — ship the fixes with dark mode and import?"*, he chose *"Yes, ship them in this push"*.

  **The new dashboard design is not part of this.** It stays local for his approval. This ADR fixes the numbers on the Home that exists today and changes no layout.

- Decision: B-Systems money is read from `WonDeal` and its milestones, which are what a B-Systems win writes. Leads per stage is keyed by the pipeline's own stage list. A figure animates only when it changes, never on page load.

### 1. B-SYSTEMS MONEY (BUG-024)

`src/lib/services/metrics.ts` computed **Won value** as Σ `WonInfo.estimatedValue` and **To be collected** as Σ `Client.toBeCollected` for BOTH companies. But a B-Systems win (`create_won_deal`, V2 §4) writes a `WonDeal` and its milestones and never a `WonInfo`, and B-Systems Clients were dropped in V2. So every B-Systems win confirmed since V2 counted as **EGP 0** on its Home, and its To be collected stayed frozen at the legacy rows. The demo seed hid this, because it gives a B-Systems lead a ByteForce-style `WonInfo`. No test covered B-Systems money at all.

**The decision was already on record, and the code had moved away from it.** ADR-012 names `WonDeal.estimatedValue` as the won record for portal deals and `WonInfo` for internal ones. Reading `WonInfo` for B-Systems went against ADR-012; this ADR puts the code back in line with it.

**Which record holds a win is now a table**: `WON_RECORD: Record<Brand, "wonInfo" | "wonDeal">`. It is a table rather than a ternary for ADR-073's reason: the compiler then demands an answer for every company that exists.

**Won value** is computed per won, non-archived lead:

- **B-Systems:** `WonDeal.estimatedValue` ?? (legacy) `WonInfo.estimatedValue` ?? 0. A pre-V2 B-Systems win keeps its value instead of vanishing, and a lead with both records is counted once.
- **ByteForce:** unchanged (`WonInfo`).

Won value and Won count now describe the same set of leads.

**To be collected (B-Systems)** is the sum of the milestones not yet completed on the company's won deals, archived deals included, because client money survives archiving (ADR-043). Any legacy B-Systems Client balance is added on top, so nothing the tile showed before silently disappears. The hint changed from "Across all clients", which named a Clients screen B-Systems does not have, to "Open milestones on won deals" / «المراحل غير المكتملة في الصفقات المكسوبة». **ByteForce To be collected is unchanged** (Σ `Client.toBeCollected`, SPEC §6.4 / ADR-024).

**The legacy-Client part can only ever hold pre-V2 rows.** ADR-067 §9 says no B-Systems lead ever gets a Client, so the term cannot grow. It is also the one part of the figure the new hint does not mention. Flagged below.

### 2. A CELL FOR EVERY STAGE (BUG-025)

Both Homes hand-listed six stages. B-Systems left out Negotiation and Postpone, and ByteForce left out Postpone (ADR-072). A parked lead was counted in Total leads but appeared in no cell. `leadsPerStage` is now keyed by `configForBrand(brand).stages`, and both pages render one cell per key. Labels come from `stageLabel` ("new" keeps "New / not actioned") and colours from `stageKey`. **The cells now sum to Total leads**, and a stage added to a pipeline later gets its cell without anyone having to remember it.

**Doc drift, recorded rather than hidden.** SPEC §6.5's "Leads per stage" row and DESIGN-BRIEF §4.1 both list six cells. The Home now shows one cell per configured stage: **B-Systems 8, ByteForce 7**. That follows SPEC §10's own T-11 (Postpone, ADR-072) and B-Systems' Negotiation stage. SPEC §6.5's row predates both and should be updated to say "one cell per stage of the company's pipeline". This entry does not edit SPEC.md.

### 3. THE COUNT-UP FROM ZERO (BUG-026)

`AnimatedValue` counted up from 0 on every mount. The server painted the real figure, the first animation frame replaced it with 0, and it climbed back over 700 ms, on every visit. A real change also restarted from 0. It now animates **only on change**:

- the first frame is the server's figure, with no mount animation;
- a later change eases from the number on screen to the new one (600 ms, ease-out cubic);
- with reduced motion, it snaps.

### 4. WHAT THE FOUNDER WILL SEE

- **B-Systems "Won value" will jump**, because it now counts the wins it always missed. That jump is the fix, not a new error.
- **B-Systems "To be collected" changes meaning**: it now shows the value of open milestones.
- **More stage cells on both Homes**, and they add up to Total leads.
- **Numbers no longer count up from zero** when a page opens.

### 5. FOUND IN THE SAME AUDIT, NOT FIXED HERE, AND RECORDED AS OPEN

These are labelled with the dashboard audit's own numbers. **They are not SPEC §11's A-5, A-6 or A-8.**

- **Audit A5.** The B-Systems Won count still counts `stage = won`, while the Won Leads page lists `WonDeal` rows including archived ones, so the two can disagree.
- **Audit A6.** ByteForce Won value reads `WonInfo`, while edits on the Clients screen write `Client`.
- **Audit A8.** The Agents count includes pending, rejected and deactivated agents.
- **The demo seed** still gives a B-Systems lead a `WonInfo`, the exact shape that hid BUG-024.

Two code follow-ups from the review of this fix, also not done in this push:

- **Hand-typed stage names.** `metrics.ts` and the two Home pages still write `"won"`, `"lost"` and `"new"` by hand instead of taking the config's stage names. That is the same habit that caused BUG-025, in a smaller place.
- **The count-up ignores a minus sign.** `AnimatedValue`'s number regex does not read a leading minus. A negative ByteForce To be collected that crosses zero can therefore show the wrong sign mid-animation, though it settles on the correct figure.

### 6. TESTS

New: `src/lib/services/metrics.integration.test.ts`, with 9 tests:

- a milestone-tab win is counted;
- a pre-V2 `WonInfo` win is kept;
- a lead with both records has one value;
- open-milestone value falls 900k → 600k → 0 as milestones are checked;
- a legacy Client balance is kept;
- archiving drops value and count but keeps the open milestones;
- no cross-company leak;
- B-Systems has a cell for every stage, Negotiation and Postpone included, and the cells sum to Total;
- ByteForce has Postpone and no Negotiation, and its cells sum to Total.

Mutation check: mapping B-Systems back to `WonInfo` failed 6 of 9; restored, 9 passed. The related suites (leads, bsystems, company-scope integration, the datetime sweep) passed 70. **BUG-026 has no automated test**, which is recorded as a gap in Run 104.

- Alternatives considered:
  - **Read only `WonDeal` for B-Systems.** Rejected: pre-V2 B-Systems wins recorded in `WonInfo` would vanish from Won value.
  - **Add `WonDeal` and `WonInfo` together.** Rejected: a lead holding both would count twice. One value per lead.
  - **For B-Systems To be collected, remove the tile, or keep only the legacy rows.** Not taken. Open milestone value is the dashboard redesign's D6 recommendation; the other two remain open to the founder, below.
  - **B-Systems To be collected = Won value − completed milestone value.** Not taken, but offered to the founder. It gives a different answer whenever a deal's milestones do not add up to its estimate (A-11 allows that, with a non-blocking warning only), or when a deal has no milestones yet. A deal with no milestones, for example, is owed its whole estimate under this formula, and nothing under the chosen one until its milestones are defined.
  - **Count the money of archived won deals in Won value (the redesign's D7 recommendation).** Not changed here: ADR-043 is kept, and this push fixes numbers, not rules.
  - **Add the two missing stages by hand.** Rejected: keying by the pipeline config means the next stage cannot go missing the same way.
  - **Keep the count-up on page load.** Rejected: the load animation itself was the flash. The new design adds entrance motion to bars and cards instead.

- Resolves: no SPEC §11 A-#. ByteForce's To be collected keeps A-1's definition. B-Systems' gets a new one because the Client card that A-1 assumes no longer exists for B-Systems after V2 (ADR-067 §9). Restores ADR-012's won record for B-Systems. Keeps ADR-043. Departs from SPEC §6.5's six-cell list in favour of SPEC §10's stage set (§2, doc drift noted). Fixes BUG-024, BUG-025 and BUG-026. **No migration, no schema change, no permission change.**
- Status: Accepted. **Needs founder confirmation (four):**
  1. **B-Systems "To be collected" now means open milestone value**, the redesign's D6 recommendation, plus any pre-V2 Client balance, which the hint does not mention. The alternatives are to remove the tile under B-Systems, to keep only the legacy Client rows, or **Won value − completed milestone value**. That last one differs when milestones do not sum to the estimate (A-11) or a deal has no milestones yet.
  2. **Legacy B-Systems `WonInfo` wins still count** in Won value, where no `WonDeal` exists for that lead.
  3. **Archived won deals still drop out of Won value** (ADR-043 kept). The redesign's D7 recommends counting the money of archived deals; that was not changed here.
  4. **The count-up no longer plays on page load.** The new dashboard design adds entrance motion to bars and cards instead.

## ADR-090 — 2026-10-25 — THE APP LAUNCHER IS THE HOME AFTER SIGN-IN: one grid of the apps you can open, an "All apps" icon in every header, and a tile only where the door really opens

- Context: the founder, verbatim — *"add import lead button … also I need to change the interface alittle bit / it should be something like this [an Odoo-style app grid] / with little icons opening each section / accounting / Each CRM byteforce and bsystems / vault / to-do / reports +dashboards / Partners and agents group them in a icon also"*. Asked where it should live, he chose **"Home after sign-in"**, with a home icon in the header to come back to it. Approving the push: *"finish everything and push"*.

  The PROGRESS entry of 2026-10-25 recorded the launcher as LOCAL: its files existed, but the sign-in redirect and the header icon were not wired, and it was promised its own ADR on approval. This is that ADR. Both are now wired, and it ships.

- Decision: signing in lands every account on `/apps`, a grid of at most seven tiles. A tile is shown only when the page behind it renders for that account **without any redirect**, judged by the same predicate the destination's own guard runs, imported rather than restated. The grid narrows what an account can already open; it grants nothing.

### 1. WHERE IT LIVES, AND ITS WALL

- `/apps` (`src/app/(home)/apps/page.tsx`) and `/apps/reports` (`.../apps/reports/page.tsx`) sit in the neutral `(home)` route group. That group's root layout already stamps `data-brand="neutral"`, the theme and the language, so the launcher has no layout of its own.
- **It is outside `src/proxy.ts`'s matcher**, so nothing at the edge stops an anonymous request. The page guard is the only wall: `requireLauncherUser()` (`src/lib/launcher/guard.ts`) wraps the house `requireUser`, which re-reads `active`, the registration status, the roles and both module flags from the database on every request (ADR-017 / ADR-066). Anything short of a live, approved account goes to `/login`: no session, a deactivated account, a pending signup, or a session whose user no longer exists.
- **An account that can open no app is not shown an empty grid.** It goes to its old `landingFor(roles)` page; for a role-less account that is `/login?error=1`, the answer sign-in itself gives it.
- `/apps/reports` with no report to list sends the account back to `/apps`, which will not show it the tile either.
- This does not contradict the root's "no hub stop" directive (`src/app/(home)/page.tsx`). That directive is about the page before sign-in; an anonymous visitor never sees the grid.

### 2. EVERY WAY IN NOW LANDS ON IT

- `login` in `src/lib/auth/actions.ts` redirects to `LAUNCHER_PATH` (`/apps`) instead of `landingFor(roles)`.
- `impersonate` and `endImpersonation` redirect to `/apps` too. **This part is the builder's recommendation, not the founder's words**, and is flagged below.
- `landingFor` stays. It still serves the page guards and the launcher's no-app fallback.

### 3. THE WAY BACK

`LauncherHomeLink` (`src/components/launcher/LauncherHomeLink.tsx`) is the first child of the header in the CRM shell (`src/app/(bsystems)/b-systems/(app)/layout.tsx`), the Accounting layout and the Vault layout. Its accessible name and hover title are "All apps". It wears `.bell`, the header's existing 36px icon button, so it needed no new CSS and inherits every scope's hover treatment.

The glyph is a 3×3 grid of rounded squares, **not a house**: the CRM's own menu already has a "Home" (the dashboard), and two "home" icons in one header would point at two different places. Flagged below.

### 4. THE TILES, AND THE PREDICATE BEHIND EACH

`src/lib/launcher/apps.ts`, `launcherTilesFor(user)`:

| # | Tile | Opens | Shown when |
| --- | --- | --- | --- |
| 1 | ByteForce CRM | `/b-systems/crm?company=byteforce` | the account holds ByteForce (`companiesFor`, which only reports a company a role carries, i.e. `byteforce_staff`) |
| 2 | B-Systems CRM | `/b-systems/crm?company=bsystems` | any of `BS_PIPELINE_ROLES` (admin, sales, agent, partner) |
| 2′ | B-Systems CRM (data entry) | `/b-systems/entry?company=bsystems` | `bsystems_data_entry` without a pipeline role: its one destination (ADR-051), never the board that would bounce it |
| 3 | Accounting | `/accounting` | `canUseModule(user, "accounting")` (ADR-066) |
| 4 | Data Vault | `/vault` | `canUseModule(user, "vault")` (ADR-066) |
| 5 | To-Do | `/b-systems/todo?company=…` | `workingCompanyFor(roles)`: the first company, in the shell's order, where the account holds a role that works leads |
| 6 | Reports & Dashboards | `/apps/reports`, or straight to the only report | `reportsFor(user)` is not empty |
| 7 | Partners & Agents | `/b-systems/partners-pipeline?company=bsystems` | `bsystems_admin` (the board is B-Systems-only and admin-only) |

- **The To-Do names its company on purpose.** An account whose only B-Systems role is data entry but which is also ByteForce staff would default to B-Systems and be sent away; it gets ByteForce's To-Do instead.
- **Reports & Dashboards is one tile for six screens spread over three app chromes**: the B-Systems dashboard (admin only, because the page bounces every other B-Systems role to its board), the ByteForce dashboard (anyone holding ByteForce), ONE daily report (it spans every company the account holds, ADR-081), and, with accounting access, the accounting dashboard, the monthly P&L and department profitability. `/apps/reports` lists only the ones this account can open, grouped as CRM and Accounting. **When there is exactly one, the tile opens it directly** (a sales rep's daily report): a list of one is a click that asks nothing. Flagged below.
- **Partners & Agents is one click to the pipeline** that already carries both kinds of card (ADR-059). The Partners and Agents lists stay one click away in that app's own header menu, which the founder kept for moving inside an app.

### 5. WHO SEES WHAT

| Persona | Tiles |
| --- | --- |
| Founder (`bsystems_admin` + `byteforce_staff`, both modules on) | **7**: ByteForce CRM, B-Systems CRM, Accounting, Data Vault, To-Do, Reports & Dashboards, Partners & Agents |
| B-Systems admin blocked from Accounting (ADR-066) | **5**: B-Systems CRM, Data Vault, To-Do, Reports & Dashboards, Partners & Agents. The accounting reports leave the Reports screen with the tile |
| B-Systems admin blocked from both modules | **4**: the above without the Vault |
| B-Systems sales, agent or partner | **3**: B-Systems CRM, To-Do, Reports (straight to the daily report) |
| ByteForce-only staff | **3**: ByteForce CRM, To-Do, Reports (the Reports screen: his dashboard and his day) |
| Data entry | **1**: B-Systems CRM, which opens the entry page |

A non-admin is never offered Accounting, the Vault or Partners & Agents, whatever its flags say. `canAccessAccounting` defaults to true on every row, so the flags alone must never be enough; that is ADR-066's whole point.

### 6. THE LOOK

- **Two kinds of tile.** The two CRMs are the companies' own apps and wear their brand as a solid plate. They are brand artwork and do not re-skin with the theme, exactly as the logos do not.
  - ByteForce: Bold Orange plate, white cards, one Ink "won" card.
  - B-Systems: Systems Indigo plate, Process Lavender cards, one Signal Pink "won" card. Pink is a small cue, never the surface.
  - `AppIcon` re-stamps `data-brand` on the plate (ADR-054's idiom), so each brand file's palette resolves on that one element and nowhere else.
- **The five shared apps** sit on the neutral card with the neutral ink glyph and one accent each, so they read as one family and still tell themselves apart. Almost everything is a semantic token, so they switch with the theme.
- **Three colour literals, all in `src/themes/launcher.css`, each with its contrast recorded there.** None is in a component.
  - `#FFFFFF`, the ByteForce icon's cards: 3.34:1 on the orange, the brand's own on-primary pairing. It is fixed because `--color-on-primary` turns to Ink in dark mode and an icon does not re-skin. Off-white would measure 2.96:1, under the 3:1 a graphic should hold.
  - `#F15C24`, the To-Do's done tick: 3.34:1 on white, 5.05:1 on the dark card.
  - `#D4ADFC`, the partner figure standing behind the agent: 8.97:1 in dark, and a deliberately quiet 1.88:1 in light, where the charcoal agent in front carries the silhouette.
- **Accessibility and layout.**
  - Every tile is a real link named by its visible text.
  - Tab order follows the tile order.
  - Phones show 3 across; 560px and wider, up to 4 across at 128px. Nothing scrolls sideways at 320px, and every tile is at least 44px.
  - Logical properties only, so Arabic mirrors.
  - The entrance is a short staggered fade-and-rise (transform and opacity), only under `prefers-reduced-motion: no-preference`.
  - The page ships no JavaScript of its own, so every tile is on screen without it.
- **The greeting** goes by the Cairo hour, never the server's ("Good morning, {first name}"), above the Cairo date.

### 7. THE E2E SUITE HAD TO LEARN THE NEW LANDING

- Every spec that signed in and then waited for its old role landing now calls `afterSignIn(page, landing)` (`e2e/helpers/after-sign-in.ts`). It waits for `/apps` and its h1, then opens the page the spec goes on to test through a **strict** regex→path table that throws on an unknown landing, so a new spec cannot silently land somewhere it never asserted.
  - The builder reported **79 waits across 53 spec files**. A grep of the tree at writing time counts **83 `await afterSignIn(` call sites in 54 spec files**. That count includes the two new Home specs (`dashboard`, `motion`), the impersonation spec's two non-sign-in steps, and `e2e/i18n.spec.ts`'s Arabic sign-in, which was converted by hand afterwards because the migration script only matched the English "Sign in" click.
- `e2e/impersonation.spec.ts` waits for the launcher after Impersonate and after Back to admin.
- New **`e2e/launcher.spec.ts`**, 8 tests:
  - the founder's seven tiles in order;
  - tiles open their apps (B-Systems CRM, Accounting, Vault, Reports), and "All apps" comes back each time;
  - a sales rep sees exactly three tiles, and `/accounting` does not open for him;
  - signed out, `/apps` → `/login`;
  - at 320, 375, 768 and 1024 wide, in English and then Arabic: no sideways scroll, seven tiles, every tile at least 44×44.

### 8. UNIT AND INTEGRATION

- **`src/lib/launcher/apps.test.ts`, 18 tests.**
  - The tile set per persona.
  - All 64 role combinations × 4 flag pairs: a company in a tile's href is always one the account holds; the module tiles follow `canUseModule` exactly; no tile repeats; the Reports tile exists exactly when a report does.
  - Every href, over every combination, resolves to **exactly one** real `page.tsx`, read off the disk, across 11 destinations. A page renamed tomorrow fails this test by name instead of shipping a tile that 404s.
  - The greeting reads the Cairo hour, DST included.
- **`src/lib/launcher/launcher.integration.test.ts`, 27 tests.** Real User rows in the test Postgres; the session is the only stub.
  - For 9 personas it renders `/apps`, then every tile's destination (the section's layout guard, then the page, with the tile's query string), and fails on **any** redirect. The same is done for every entry on the Reports screen.
  - Anonymous, deactivated, pending and deleted accounts are refused.
  - The doors the launcher withholds are really shut: the blocked admin's Accounting → `/no-access?module=accounting`; a sales rep sent to Partners & Agents or to the admin dashboard is bounced; data entry sent to the board → `/b-systems/entry`; a ByteForce-only teammate sent to B-Systems → `/b-systems?company=byteforce`.

- Alternatives considered:
  - **A permission list of the launcher's own.** Rejected: it would drift from the guards. Every rule is the destination's own predicate, imported.
  - **Keeping `landingFor` as the sign-in landing, with the launcher reachable only from the header icon.** Not taken: the founder chose "Home after sign-in".
  - **A Reports tile that opens "the main dashboard".** Rejected: it hides the other five, and for a sales rep the B-Systems dashboard is a redirect.
  - **A Partners & Agents sub-grid (Partners list, Agents list, pipeline).** Not taken: one click to the pipeline that holds both, with the lists one click further in its menu.
  - **A house glyph.** Not taken: the CRM menu already has a "Home". Flagged.
  - **Sending data entry straight to its page instead of a one-tile grid.** Not taken, so that every account has the same Home. Flagged.
  - **Ending impersonation on the target's (or the admin's) old role landing.** Not taken, so that impersonation behaves like a sign-in. Flagged.

- Resolves: one founder request; **no SPEC §11 A-#**. Changes where the consolidated sign-in (ADR-028) sends an account after authentication, which was `landingFor(roles)`; ADR-028 is not rewritten. **No permission change, no migration, no schema change, no new dependency.**
- Status: Accepted. **Needs founder confirmation (five):**
  1. **The tile order.** The grid puts the two CRMs first: ByteForce CRM, B-Systems CRM, Accounting, Vault, To-Do, Reports & Dashboards, Partners & Agents. His message named Accounting first.
  2. **Data entry gets a one-tile grid** rather than going straight to its entry page.
  3. **"One report means straight to it":** a sales rep's Reports tile opens his daily report directly instead of a list of one.
  4. **Starting and ending impersonation also land on the grid**, not inside the impersonated account's app or back on the admin's old landing.
  5. **A grid icon rather than a house** for "All apps" in every header.

## ADR-091 — 2026-10-25 — THE NEW HOME: one dashboard for both companies, period figures that say what they compare against, charts drawn on the server with a table behind each, and numbers that move only when they change

- Context: the founder, verbatim — *"we need to upgrade the dashboord and make sure that it works / you can use some of these refrences / but we need to make the system more modern and more animated and professional looking"*. Asked three questions, he chose KPI cards compared **"This month vs last"** (D4), cards **"Rounded, like the references"** at 20px (D1), and **"Ranked bars"** for lead sources rather than a donut (D5). Approving the push: *"finish everything and push"*.

  ADR-089 fixed the numbers on the old Home in the previous push and recorded that the redesign would stay local for his approval. It now ships.

  **Where the D- and audit numbers come from.** The design is an implementation spec written on 2026-10-25 in the session's scratchpad (`dashboard-spec.md`, not committed). Its §8 lists 21 founder decisions, D1–D19 plus D7b and D11b, and its §1 is an audit labelled A1–A16. **The audit labels are not SPEC §11's A-#s**, as ADR-089 §5 already warned. The spec's §9.6 proposed logging its decisions as ADR-087 to ADR-091; those numbers went to dark mode, the import, the Home's numbers and the launcher, so its five proposed ADRs are folded into this one. The D-items are restated in §9 so this entry stands on its own.

- Decision: `/b-systems` renders one body, `DashboardBody` (`src/components/dashboard/DashboardBody.tsx`), for the B-Systems admin and for ByteForce staff, fed by one service call, `dashboardFor()` (`src/lib/services/dashboard.ts`). The four headline figures are period figures with an honest comparison. The charts are drawn on the server as SVG/HTML with no chart library, each with a "View as table". A number animates only when it changes.

### 1. ONE BODY, ONE CALL, AND THE TO-DO'S WALL

- **Who gets it.** The B-Systems admin (`scope: all`, plus the backup buttons) and ByteForce staff (`scope: all`). Every other B-Systems role is still redirected to its own first destination, exactly as before. Homes for sales, agents and partners are D9 (Phase B) and are not built.
- **Every lead predicate is `leadScopeWhere(brand, scope)`**, the To-Do's and the daily report's own branches of `requireLeadAccess`. No dashboard query writes an owner filter of its own. The money records (`WonInfo`, `WonDeal`, `Client`, `Milestone`) are reached through their lead, so they inherit the same wall.
- **Under ByteForce, the agent and partner roster, "Needs you" and the milestone money are never computed at all**: not hidden, absent.
- **One dictionary**, `src/lib/i18n/dict/dashboard.ts`, holds every string the Home prints. It replaces the two that had drifted into two Arabic words for one figure (§5).
- **One period read.** The KPIs, the funnel cohort, the sources, the trend and the team table are all counted over the same single lead read, so they cannot disagree with each other.

### 2. THE WIDGETS, IN ORDER

- **Head.** A mono eyebrow ("B-SYSTEMS · HOME" / "BYTEFORCE · HOME"), the h1 **"Welcome back, {name}"** / «مرحبًا بعودتك، {name}», the Cairo date, the range picker and (B-Systems admin) the backup buttons. The range picker is zero-JavaScript: a Popover-API button over plain links to `?company=…&range=…`. It is a bottom sheet on phones.
- **Four KPIs.**
  - **K1, the hero, "Won this month"** (the title follows the range): booked value, the delta, "Deals won: N", a 6-month sparkline, and the line "Booked value · not cash collected". On Systems Indigo (D3).
  - **K2, New leads**: count, delta, 6-month sparkline.
  - **K3, Win rate**: the rate on a semicircle gauge, the change in points, and "{won} won · {lost} lost", so a 100% from one deal reads as what it is.
  - **K4, Pipeline value, NOW**: no delta, "Open: N", "of which EGP X parked", and a thin stacked bar by stage.
- **Cards.**
  - **Leads per stage** (now): one bar per stage from the pipeline config, in board order. The footer carries every remaining SPEC §6.5 figure: Total leads · Won value · Won · Lost · To be collected (ByteForce) or Milestones outstanding (B-Systems). For the B-Systems admin, an "Agent & partner pipeline" section follows, with Agents (and "+N pending"), Partners, and the same bars over agent- and partner-owned leads.
  - **Pipeline funnel**: the cohort (§3).
  - **Lead sources**: ranked bars over all five lead types, zero rows kept; on B-Systems, "N referred by partners".
  - **Today's tasks**: the To-Do's own projection (`todoFor`, called as the To-Do page calls it), the first 6 rows, the To-Do's own `TodoCheckbox`, and an "N of M done" ring.
  - **Needs you** (B-Systems admin only): ready-to-close leads, with up to 5 named, and pending registrations.
  - **Recent wins**: the newest 5 in the period.
  - **Win rate, last 6 months**: a line in which a month with nothing decided is a gap, never 0%.
  - **Team performance**.
  - **Activity**: the newest 8 history rows.
- **Every chart is a `<figure>`** with a caption, an eyebrow naming its time scope (TODAY, NOW, or the period's dates), a one-sentence summary, and a `<details>` **"View as table"** holding the exact values. The chart marks are `aria-hidden`. Tooltips hang off focusable HTML elements that carry the label and value as text, and open on hover, focus and tap.

### 3. THE DEFINITIONS, READ FROM THE CODE

**Periods** (`src/lib/dashboard/periods.ts`). Pure and string-based, the discipline of ADR-081's `cairoDatesBack`. Every boundary is a Cairo calendar date, stepped with date arithmetic, and becomes an instant only at the end through `startOfCairoDay`. A period is inclusive in dates and half-open, [start, end), in instants, the To-Do's and the daily report's own tiling, so no lead falls between two adjacent periods or counts in both. Nothing subtracts hours from an instant, because Egypt has a 23-hour day (2026-04-24) and a 25-hour day (2026-10-29/30). `parseRange` reads an unknown or missing value as the default and never throws, so a stale link still renders.

| Key | Label | Current | Compared with |
| --- | --- | --- | --- |
| `mtd` (**default**) | This month | 1st of this month → today | 1st of last month → the same day of the month, **clamped** to that month's length. On 25 Oct that is 1–25 Sep; on 31 Oct, 1–30 Sep |
| `last_month` | Last month | the whole previous month | the whole month before it |
| `7d` | Last 7 days | today−6 → today | the 7 days before |
| `30d` | Last 30 days | today−29 → today | the 30 days before |
| `qtd` | This quarter | 1st of the quarter → today | the same number of elapsed days from the previous quarter's 1st, clamped to that quarter's end |
| `ytd` | This year | 1 Jan → today | 1 Jan last year → the same month and day last year, clamped (29 Feb → 28 Feb) |

"vs last month" therefore always means **"vs the same point last month"**, and the card prints the compared dates. The trend is the six Cairo months ending with the month of the period's last day.

**The delta badge** (`src/lib/dashboard/delta.ts`):

| Case | Badge |
| --- | --- |
| a count equal on both sides, 0 and 0 included | "No change" |
| previous 0, current above 0 | **"New"**, never "+∞%" |
| previous above 0 | `round((cur − prev) ÷ prev × 100)`%, so a fall to 0 is −100% |
| a real change that rounds to 0% | **"<1%"**, with its direction |
| a rate (win rate) | the change in **percentage points**, never "% of a %": 33% → 50% is "+17 pts"; "<1" when it rounds to 0 |
| a rate with nothing decided on either side | "—" (n.a.), with "Not enough closed deals to compare" |

The badge uses the true minus sign U+2212, vertical arrows (↑ ↓, which need no mirroring) and Latin digits inside `<bdi>`. Every KPI treats ↑ as good, and the tone is a second channel beside the arrow and the sign, never the only one. The screen-reader sentence names both periods' figures.

**Won** (K1, the trend, Recent wins, the team). A lead counts as won in a period when it is not archived, its **current** stage is the config's won stage, and its won record's `createdAt` falls in the period. The won record is ADR-089's `WON_RECORD`: `WonDeal` for B-Systems (a pre-V2 win falls back to its `WonInfo`), `WonInfo` for ByteForce. The value follows `metrics.ts` field by field: B-Systems `WonDeal.estimatedValue ?? WonInfo.estimatedValue ?? 0`, ByteForce `WonInfo.estimatedValue ?? 0`. **The B-Systems win date is `WonDeal.createdAt`**, the moment the win was confirmed in the CRM, never the back-datable `contractDate` (D15). The contract date is printed on Recent wins and never used for bucketing, so back-dating a contract cannot rewrite last month's figure.

**Legacy B-Systems wins** (a `WonInfo` and no `WonDeal`) **still count** in the period figures and are listed in Recent wins. This matches ADR-089 (its needs-confirmation item 2) and **contradicts the spec's older A1/A5 note**, which said such a win should not inflate Won value. ADR-089 is the decision on record.

**Win rate** (K3 and the 6-month line) = won ÷ (won + lost), **decided in the period**; null, shown "—", when nothing was decided. **The lost date is the newest `LostInfo.createdAt` of a lead whose current stage is the lost stage**, not archived. Lost is terminal, and undoing a Lost move deletes its `LostInfo`, so an undone loss leaves no trace. The lead-to-win rate of the leads *added* in the period was not chosen: those leads have not had time to close, so every month in progress would look like a collapse.

**New leads** (K2): non-archived leads in scope whose `createdAt` falls in the period. An imported lead with a filled Created date (ADR-088 §5) counts in its backdated period, not on the day of the import. That is a consequence of ADR-088's needs-confirmation item 4.

**Pipeline value** (K4): SPEC §6.5's figure, unchanged, from `internalDashboard(brand, scope)`, i.e. the latest-proposal value (ADR-012) of every non-won, non-lost, non-archived lead. Beside it are the open count and the **parked** value and count, the same restricted to the Postpone stage. **Postpone stays inside the figure** (§6.5 is normative) and is shown as "of which EGP X parked" (D14). There is **no delta**: no pipeline history is stored, and proposals are corrected in place (ADR-078), so last month's pipeline cannot be rebuilt honestly.

**The funnel is a cohort**: *"of the leads added in the period, how many got at least this far"*.

- **The cohort** is the non-archived leads in scope created in the period (D13).
- **The steps come from the config**, never a hand list: Added → Following up → Meeting → Proposal → Negotiation (B-Systems only) → Won.
- **A lead's rank** is the highest step among its current stage and every `stage_change` / `auto_transfer` log row into a step stage. Postpone, Lost and New have no rank, because they are not progress.
- **The Won step counts only leads that are Won now.** Log rows into Won are ignored, so the funnel can never claim a win the Won KPI on the same screen does not.
- **Known overcount:** an undone move leaves its `stage_change` row behind, so an earlier step can count a move that was undone. The undo row carries no stages. The tests pin this behaviour.
- A snapshot of current stage counts drawn as a narrowing shape was rejected: those numbers are not nested (ADR-011's direct Won, skipped stages, Won accumulating), so the shape would invent conversions. Current counts are shown honestly in Leads per stage.

**Lead sources**: the cohort grouped by `type` over all five `LEAD_TYPES`, zero rows kept, ranked by count. A legacy type outside the list still counts rather than vanishing.

**Team credit goes to each lead's CURRENT owner**: the owner account, else the sales-rep card, else the referring partner company, else Unassigned (`ownerNameOf`, now exported from `todo.ts`). A row shows new, won (count and value), lost and open-now. Only owners with activity in the period or open leads get a row, sorted by won value and then new leads. There is no card for an "own" scope (agents and partners, not reached in this phase). Owner history is not recorded, so a reassigned lead's earlier credit moves with it.

**The activity feed** shows only the reader's own leads' history, **queried, not filtered after**. The reader's leads are read first through `leadScopeWhere`, archived leads included (badged, as in the daily report, ADR-081). Only their `ActivityLog` rows are then asked for, in chunks of 2,000 ids, keeping the newest 8 overall. Another company's history, and its actors' names, never leave the database. A deleted lead has no row, so its history drops out. Rows are phrased by the daily report's own `interactionPhrase`, so the two screens can never describe one row differently. **This departs from the spec**, which proposed fetching newest rows and filtering them afterwards; the wall in the query is the stronger form of the same rule.

**Agents** (D8) counts `bsystems_agent` holders who are `active` **and** `registrationStatus = approved`, the assignable roster's own predicate. Still-pending sign-ups are shown beside it as **"+N pending"**, never inside it. This closes the dashboard audit's A8, which ADR-089 §5 left open.

**Needs you** (B-Systems admin only): ready-to-close leads in an active stage, not archived (the count, plus up to 5 by name), and pending registrations, the Registrations page's own "Awaiting approval" set.

**"Milestones outstanding"** is the B-Systems label in the Leads-per-stage footer for the figure ADR-089 computes as B-Systems "To be collected": open milestones on won deals, **plus any legacy B-Systems Client balance**, which the new label does not mention either (ADR-089's needs-confirmation item 1 carries). ByteForce keeps **"To be collected"** = Σ `Client.toBeCollected` (SPEC §6.4 / A-1 / ADR-024).

### 4. WHAT EACH COMPANY SEES

The same body. ByteForce has no "Needs you", no agent and partner section and no milestone money, and its footer shows To be collected. **The ByteForce Home wears the B-Systems skin** (D19): ADR-067 makes the merged CRM shell `data-brand="bsystems"` for both companies, so ByteForce's orange and violet tokens do not appear on the CRM Home.

### 5. WORDS, TYPE AND SURFACES

- **One Arabic wording per metric (D17).** "Pipeline value" → **قيمة الصفقات الجارية** (ByteForce's Home also said قيمة خط المبيعات); "To be collected" → **المطلوب تحصيله** (B-Systems' Home also said قيد التحصيل); "Milestones outstanding" → قيمة المراحل المتبقية. The English labels the journeys read are kept verbatim: "Pipeline value", "Total leads", "Won value", "To be collected", "Agents", "Agent & partner pipeline".
- **KPI numerals are Inter 700 with `tabular-nums lining-nums` (D2)**, following the B-Systems brand book's "KPIs/data 700". Raleway has no tabular figures, so a changing number jittered in width. `.tile-value` and `.stage-cell-value` also get tabular lining figures app-wide.
- **The hero is Systems Indigo** (`--color-chrome`) in both themes (D3), with a lavender sparkline. No gradient.
- **Tiles no longer lift on hover anywhere (D18).** A lift promises a click, and a `.tile` is not a link. The rule in `src/themes/design-system.css` now lifts only `.ecard`, the entity cards, which are links. This reaches every non-link tile: the Vault, the daily report, the import result and the accounting sub-page heads (`AcctHead.tsx`). The accounting dashboard's `.acct-kpi` never lifted and is untouched (D16). The Home's own cards lift only when they are links (`a.db-card`, under `@media (hover: hover)`).
- **This month is the default, and the company switch keeps `range` (D11).** `targetFor()` in `src/lib/crm/switch-target.ts` (used by `CompanySwitch.tsx`) carries `range`, and only `range`, only to `/b-systems`, and only when it is a known key. A period is company-neutral; every other parameter is still dropped.
- **Time axes run left to right in Arabic too (D11b)**, on the 6-month line and the sparklines. Material's bidirectionality guide lists charts and graphs among the things not mirrored. It is one flag in `src/lib/dashboard/geometry.ts`. Category charts follow the document direction, and meters fill from the inline start.

### 6. TOKENS

- **`--radius-panel`** (D1), on dashboard cards only: **B-Systems 20px**, ByteForce 14px, neutral 14px. The Home lives in the B-Systems scope, so its cards are 20px. It is theme-invariant, like the other `--radius-*`.
- **`--color-chart-1..3`** is declared in all three scopes, `branding/byteforce/tokens.css`, `branding/b-systems/tokens.css` and `src/themes/neutral.css`, in the light, dark and system blocks, so ADR-019's identical token contract still holds. Nothing on the Home uses more than one series yet. They exist so that the first multi-series chart does not invent colours.
- The layout, the cards, the charts and the motion live in **`src/themes/dashboard.css`**. Components carry no literals.

### 7. THE CHARTS ARE HAND-ROLLED, AND THAT DEVIATES FROM SPEC §2

SPEC §2's stack table reads: **"Charts (dashboards) | Recharts or simple stat cards | Dashboards are numeric-first; charts vary tints of the brand palette only"**, under the rule "The agent may substitute any item with justification logged as an ADR".

The Home now draws seven chart forms: bars, a ranked bar list, a centred funnel, a line with gaps, sparklines, a semicircle meter and a progress ring. They are server-rendered SVG/HTML from pure geometry in `src/lib/dashboard/geometry.ts`. That is neither of SPEC §2's two options: not Recharts, and more than simple stat cards. **It is a deviation from SPEC §2's charting default, and this ADR is the justification SPEC §2 asks for.** The note's two other conditions hold: the dashboards stay numeric-first, because every chart prints its values and has "View as table", and the charts use brand tokens only.

The deciding facts are the bundle and server rendering. Sizes are minified + gzipped, from bundlephobia, 2026-10-25:

| Option | gzip | Why not |
| --- | --- | --- |
| Recharts 3.10.1 | **149.9 KB** | +62% on a shell measured at about 243 KB; responsive charts measure after mount; no RTL mode |
| Chart.js 4.6.1 | **69.6 KB** | canvas: client-only, cannot read CSS variables, re-draws on every theme switch, no DOM for focus or tooltips |
| ECharts 6.1.0 | **368 KB** | size; theme objects rather than CSS variables; a second render path for SSR |
| **Hand-rolled SVG/HTML** | **≈1–2 KB client JS in total** (`LiveNumber`, `DashboardRefresh`; `TodoCheckbox` already ships with the To-Do) | chosen: in the HTML, visible without JS, tokens and dark mode for free, mirrors through logical properties |

The `@visx/*` packages present in `node_modules` are a transitive dependency of `@prisma/studio-core`, not ours, and are not imported.

### 8. MOTION

- **`LiveNumber`** (`src/components/dashboard/LiveNumber.tsx`) is where **BUG-026's count-on-change fix now lives**.
  - Its first render is the server's figure, with no mount animation.
  - When the prop changes (a range switch, a To-Do tick's refresh, a refresh on returning to the tab), it eases from the number on screen to the new one over 600 ms, cubic-out.
  - While it runs, the moving digits are `aria-hidden` and a visually hidden twin holds the final value.
  - Under reduced motion it swaps.
  - It animates the numeric prop, not parsed text, so the regex that ignored a leading minus (ADR-089 §5) went with `AnimatedValue`.
- **Bars, funnel steps and meters draw once**, scaling from their baseline. **Lines, sparklines and the gauge draw once** by `stroke-dashoffset`. `router.refresh()` keeps the DOM, so a range switch eases them rather than redrawing.
- **`DashboardRefresh`**: when the tab becomes visible again and the last refresh is more than 60 s old, it calls `router.refresh()`. Changed numbers then count to their new values.
- **All motion is inside `@media (prefers-reduced-motion: no-preference)`**, and only transform, opacity and stroke properties animate. Without JavaScript every chart is at its final geometry.

### 9. THE FOUNDER'S DECISIONS (D1–D19), AND WHERE EACH STANDS

| D | Decision | In this push |
| --- | --- | --- |
| D1 | `--radius-panel` 20px on dashboard cards only | **his choice** ("Rounded, like the references") |
| D2 | KPI numerals Inter 700, tabular | applied from the recommendation |
| D3 | hero on Systems Indigo, not the gradient | applied from the recommendation |
| D4 | four period KPIs replace the four all-time tiles; every §6.5 figure kept in Leads per stage | **his choice** ("This month vs last") |
| D5 | lead sources as ranked bars, not a donut | **his choice** ("Ranked bars") |
| D6 | B-Systems figure = open milestones, now labelled "Milestones outstanding" | applied from the recommendation (meaning since ADR-089; the label is new) |
| D7 | money of archived won deals | **untouched**: ADR-043 kept (ADR-089 item 3) |
| D7b | ByteForce won money from `Client` rather than `WonInfo` | **untouched**: `WonInfo`, ADR-012 |
| D8 | Agents = active and approved, "+N pending" | applied from the recommendation |
| D9 | Homes for sales, agents and partners | **untouched** (Phase B) |
| D10 | no cash collected on the CRM Home | applied from the recommendation ("Booked value · not cash collected") |
| D11 | This month by default; the company switch keeps the range | applied from the recommendation |
| D11b | time axes left to right in Arabic | applied from the recommendation |
| D12 | draw once, count on change, refresh on return | applied from the recommendation |
| D13 | funnel = cohort "got at least this far", archived excluded | applied from the recommendation |
| D14 | Postpone stays in Pipeline value, parked share shown | applied from the recommendation |
| D15 | B-Systems win date = `WonDeal.createdAt` | applied from the recommendation |
| D16 | accounting dashboard kept; its A15/A16 not fixed | **untouched** |
| D17 | one Arabic wording per metric | applied from the recommendation |
| D18 | non-link tiles stop lifting, app-wide | applied from the recommendation |
| D19 | the ByteForce Home in the B-Systems skin | applied from the recommendation |

### 10. DELETED, AND THE TESTS THAT MOVED

- **Deleted:** `src/components/shared/StatCard.tsx` and `src/components/shared/AnimatedValue.tsx`. Nothing else used them.
- **Journeys 1, 2 and 5 and `e2e/company-switch.spec.ts` read `data-value`**, the server's figure, never animated, instead of polling animated text. `e2e/byteforce-redirects.spec.ts` was updated because it asserted the old "Home" h1.
- **New `e2e/dashboard.spec.ts`, 7 tests**, with reduced motion set in this spec:
  - both companies' Homes, each with only its own furniture;
  - range switching: the URL, the eyebrows and the counts follow;
  - a tooltip reachable by keyboard, and "View as table";
  - a tap opens a tooltip on a phone, with no sideways scroll at 320px in either language;
  - Arabic right to left, figures Latin inside `<bdi>`;
  - dark theme paints no pure-white surface;
  - ticking a task on the Home marks it done on the To-Do.
- **New `e2e/motion.spec.ts`, 3 tests**, under `no-preference`:
  - on first load, every KPI shows its server value from the first frame, so no frame shows 0. **This is the automated test BUG-026 lacked**, the gap Run 104 recorded;
  - the bars draw once, and switching the period keeps the DOM so they ease;
  - under reduced motion nothing on the Home animates.
- **New unit and integration:** `src/lib/dashboard/{periods,delta,geometry}.test.ts` and `src/lib/services/dashboard.integration.test.ts`; `src/lib/crm/switch-target.test.ts` extended for `range`.
- **Reduced motion is set per spec, not suite-wide.** Setting `reducedMotion: "reduce"` in `playwright.config.ts` made `e2e/zoom.spec.ts`'s case "A5" fail, with a 15px sideways shift at 50% zoom that could not be reproduced by hand. It is recorded as an open investigation in Run 105. ("A5" there is that spec's own case label: not SPEC §11's A-5 and not the dashboard audit's A5.)

### 11. VERIFIED BY THE BUILDER

`npx tsc --noEmit` → exit 0. Vitest `Test Files 96 passed (96)` / `Tests 2118 passed (2118)`. Full Playwright in its own copy of the tree: **`254 passed (22.2m)`, 2 skipped**, `.last-run.json` passed. The Home specs re-run after the last CSS change: **`28 passed (2.8m)`**. **48 full-page screenshots** (B-Systems and ByteForce × 320/375/390/768/1024/1440 × light/dark × EN/AR) with **0 horizontal overflow**. Every interactive Home element is at least 44px tall at 320, 375 and 390. **42 first-load motion frames** in which every KPI shows its server value in every frame. Brand audit **PASS** after four Low findings were fixed. Run 105 has the figures in context.

### 12. DEFERRED, AND RECORDED

- **The `ActivityLog` `@@index([entityType, createdAt])`.** No schema change this round, because `prisma/schema.prisma` carries the local landing work. The feed reads per lead id through the existing `[entityType, entityId, createdAt]` index.
- **Phase B Homes** for sales, agents and partners (D9).
- **The seed fix**: the B-Systems demo win is still a `WonInfo`, the shape that hid BUG-024.
- **Custom ranges, pipeline snapshots** (which would give K4 a delta), and a **7-day task look-ahead** (ADR-061 keeps the To-Do to today).
- **Removing the now-unused `home` entries** (`dict/crm.ts`) and **`dash` entries** (`dict/internal.ts`).
- **Stage-bar tooltips open at the chart's top corner** rather than above their own bar.
- **B-Systems chart slot 2 (`#D8468B`, light) is pink-ish**, though unused today. Pink is meant for Won only, so the first multi-series chart should check it.
- **The team table can list one sales person twice**, once as the account and once as a name-matched rep card, because ADR-038 deferred that foreign key.
- **Noticed while writing this entry:** the launcher's Reports descriptions (`dict/launcher.ts`) still say «ما زال قيد التحصيل» for the money still to collect, a third Arabic phrasing beside D17's choice.

- Alternatives considered:
  - **Recharts, Chart.js, ECharts or visx.** Rejected, §7.
  - **A snapshot funnel.** Rejected, §3.
  - **A donut for lead sources.** Not taken: the founder chose ranked bars (D5). Five categories also cannot get five distinguishable in-brand hues; the palette validator passed in-brand sets at three slots and failed them at four.
  - **Bumping `--radius-card` to 20px app-wide.** Not taken: D1 confines 20px to dashboard cards.
  - **The signature gradient for the hero.** Not taken (D3).
  - **"Revenue" as a KPI.** Rejected: in this product it is three different numbers (booked, commission, cash). Cash is accounting's, behind ADR-066's per-admin flag, and not linked to any lead (D10).
  - **"Total leads" as a KPI.** Rejected: it only ever grows, so a delta on it means nothing. It moved into the Leads-per-stage footer, still the tested query.
  - **Lead-to-win rate of the period's new leads.** Rejected, §3.
  - **Reduced motion suite-wide in `playwright.config.ts`.** Tried and reverted, §10.
  - **Adding the `ActivityLog` index now.** Deferred, §12.

- Resolves: one founder request; **no SPEC §11 A-#**. **Deviates from SPEC §2's chart default** ("Recharts or simple stat cards"); this ADR is the justification SPEC §2 requires. Keeps every SPEC §6.5 formula, backed by tested queries (§6.5: "Each dashboard number must be backed by a tested query"), and A-1's ByteForce To be collected. Keeps ADR-043 (archive), ADR-012 and ADR-089 (the won record) and ADR-061 (today-only To-Do). Restores DESIGN-APPLICATION-SPEC screen-map items that were approved and never built: the activity feed, the reps card, and the "Needs the admin" card. Departs from ADR-031's approved prototype on D1, D2 and D3. Closes the dashboard audit's A8 (ADR-089 §5) and BUG-026's missing automated test. **No migration, no schema change, no permission change, no new dependency.**
- Status: Accepted. **Needs founder confirmation (fourteen),** every D-item applied from a recommendation rather than chosen by him: **D2** Inter KPI numerals; **D3** the indigo hero; **D6** "Milestones outstanding" for B-Systems, which still includes legacy Client balances (continues ADR-089 item 1); **D8** Agents counted active and approved, plus "+N pending"; **D10** no cash on the CRM Home; **D11** This month by default, and the company switch keeps the range; **D11b** time running left to right in Arabic; **D12** draw once, count on change, refresh on return (continues ADR-089 item 4); **D13** the cohort funnel with archived leads excluded; **D14** Postpone kept inside Pipeline value as a parked share; **D15** B-Systems wins dated by `WonDeal.createdAt`, not the contract date; **D17** one Arabic wording per metric (قيمة الصفقات الجارية, المطلوب تحصيله); **D18** tiles stop lifting app-wide, the Vault, the daily report, the import result and the accounting sub-pages included; **D19** the ByteForce Home in the B-Systems skin. Untouched and still his to decide: D7, D7b, D9, D16.

## ADR-092 — 2026-10-25 — THE GLASS SIGN-IN: the same form and the same action behind frosted glass, both real logos on their own flat plates, motion only for those who want it, and no other way to sign in

- Context: the founder, verbatim — *"upgrade the log in page to something like this / add crazy high quailty animations and designs and the glassy effect also I like it / don't add sign in with other methods like google or facebook thata's just in the reference / after you finish everything do a copmlete round of testing to make sure everything works perfectly for a phone interface and a tablet interface also"*. Approving the push: *"finish everything and push"*.

- Decision: `/login` renders `LoginGlass` (`src/components/login/LoginGlass.tsx`), styled only by `src/themes/login.css`. It **supersedes DESIGN-APPLICATION-SPEC §2.14**'s split form + brand billboard, which had itself replaced ADR-028's centred card. That document is not edited. Everything a sign-in does is unchanged; only the glass is new.

### 1. WHAT DID NOT CHANGE

- The `login` server action and its two fields, `identifier` and `password`.
- The four `?error=` messages (default, pending, rejected, health), each in a `role="alert"`.
- The `/portal` link.
- The heading **"One door, every account."**, kept because `e2e/i18n.spec.ts` checks it.
- Every label and placeholder. These and the items above are still read from `dict/auth.ts`, byte-identical, because about 50 e2e specs sign in through them.
- The shared `LanguageToggle` and `ThemeToggle`.
- **No Google, Facebook or any other sign-in method.** The reference has them; the founder said they were only in the reference.
- After sign-in, every account lands on `/apps` (ADR-090).

### 2. THE LAYOUT, BY WIDTH

- **Phones** (under 600px): the elements float directly on the background, like the reference.
- **600px and wider**: one frosted card.
- **900px and wider**: the language and theme toggles move to the top corners.
- The theme toggle is icon-only, the reference's moon (`ThemeToggle compact`).

### 3. THE HERO: TWO REAL LOGOS, EACH ON ITS OWN PLATE

- Two glass tiles read **"ByteForce × B-Systems"**, announced as one image with that name.
- **Each holds its real logo file, unaltered** (`src/themes/assets.ts`), on a **flat, opaque plate in its own brand's background colour**: ByteForce Off-white, B-Systems Paper, **in both themes**.
- Why plates: the ByteForce logo's tagline is near-black and may not be filtered, so it can never sit on dark. The B-Systems mark is a gradient, so it cannot sit on a gradient. Glass and the sweeping sheen live only in the frame around the plate; nothing passes over or behind the artwork.
- ByteForce shows `logoHorizontal`, because `logoMark` is `null` (pending from the founder, SPEC §11 A-13). At this size its tagline renders about 3px tall, until he supplies the mark.

### 4. COLOUR

- **No colour literal in the components or in `login.css`.** `src/themes/login-glass.test.ts` enforces both, and allows system colours only under forced-colours mode.
- **Background:** B-Systems Paper, Lavender Mist, Lavender and Indigo. In dark it runs from Indigo Deep into the neutral near-black.
- **The button** is flat Systems Indigo with a white gloss. In dark it is lavender-indigo with dark text.
- **Not used at all:** Signal Pink; ByteForce orange outside the logo; a hero gradient; any two-hue gradient outside the background's own wash.
- **Glass highlights use `--color-on-dark` as their white**, in both themes.
- **Dark follows ADR-087's contract:** `html[data-theme="dark"]` inside `@media screen`, with a verbatim `system` twin inside `@media screen and (prefers-color-scheme: dark)`. Print stays light.

### 5. MOTION, ALL OF IT OFF UNDER REDUCED MOTION

- **Entrance, about 1.2 s, staggered:** the tiles converge with a spring, the "×" pops, the heading comes into focus, then the fields, the button and the arrow badge.
- **Ambient:** drifting glows and bubbles; the tiles float, with a sheen every 7 s.
- **Interaction:** floating labels, a focus glow, the button lifting with an arrow nudge, a spinner and shimmer while signing in (`GlassSubmit` reads `useFormStatus`), and a shake on the error banner.
- **Desktop with a mouse only:** a pointer-following light and a slight background parallax, from `LoginAmbient`, a small client island that is inert on touch and under reduced motion.
- Only transform and opacity animate, plus one blur on the heading's entrance. Every animation, transition and `will-change` sits inside `prefers-reduced-motion: no-preference`, and reduced motion leaves nothing hidden. There are also rules for `prefers-reduced-transparency`, forced colours, and browsers without `backdrop-filter` (the glass thickens).

### 6. THE PASSWORD FIELD

`GlassPasswordField` replaces `PasswordInput` on this page. `PasswordInput`'s eye sits inside the field's label, so it is `aria-hidden` with `tabIndex=-1`, and keyboard and screen-reader users can never reach it.

Here the eye sits outside the label and is a real toggle button in the tab order (identifier → password → eye → Sign in), with `aria-pressed` for its state. **Its name is "Show" / «إظهار», not "Show password"**: Playwright's `getByLabel` matches any aria-label that contains the text, so "Show password" would make `getByLabel("Password")` match two elements in about 50 specs. The full "Show password" / "Hide password" rides on `title`, which no label query reads.

A mouse-down on the eye does not steal focus from the field. The input is the same: `name="password"`, `autocomplete="current-password"`, required.

### 7. PERFORMANCE

- Backdrop blur on **6 elements on phones and 3 when wider**: on wider screens the card's own blur replaces the per-element ones.
- Added client JavaScript **≈3.2 KB minified (≈1.3 KB gzipped)**.
- The page's CSS chunk is **25.7 KB (5.3 KB gzipped)**.
- Measured layout shift: **0.0000**.

### 8. TESTS

- `npx tsc --noEmit` → exit 0.
- **Vitest**, the new `src/themes/login-glass.test.ts` with the theme, brand and i18n sweeps: `Test Files 10 passed (10)` / `Tests 246 passed (246)`.
- **`e2e/login-glass.spec.ts`: `51 passed (1.6m)`, 7 skipped**; the touch sign-in runs once by design. It covers:
  - sign-in by email, by phone and by touch; a wrong password; all four errors;
  - the eye toggle; tab order, with visible focus in both themes;
  - no horizontal scroll at 320, 375, 768 and 1024, in English and Arabic;
  - the whole form on screen at 375×812 and 768×1024, even with an error;
  - targets of at least 44px; Arabic mirroring;
  - reduced motion with zero animations; smoked glass in dark; no other sign-in methods.
- The existing sign-in specs: **20 passed**.

### 9. BRAND AUDIT

The first pass **failed**, on five counts: two-colour gradients, ByteForce colours in the background, effects behind the logos, unsafe notch padding, and letter spacing. All were fixed, and the re-audit **passed**. It left three items for this ADR:

1. The neutral page's background and shadows use **B-Systems colours only**.
2. The B-Systems S-mark cannot have its full clear space at app-icon size.
3. The ByteForce tagline renders about 3px tall until the founder supplies the ByteForce mark (§3).

### 10. LEFT BEHIND, ON PURPOSE

- **Dead CSS, not removed**, in `src/themes/neutral.css`: `.login-error`, `.login-error-icon`, `.login-form` and its children, `.login-billboard`, `.login-bb*`, the 900px billboard lines, and their dark and system twins. **Keep** `.login-shell`, `.login-pane`, `.login-inner`, `.login-eyebrow`, `.login-title`, `.login-sub` and `.login-foot`: `/no-access` still uses them.
- **Unused strings kept** in `dict/auth.ts` under the never-delete-a-key rule: `login.eyebrow`, `bbAEyebrow`, `bbALine`, `bbBEyebrow`, `bbBLine`.

- Alternatives considered:
  - **Restyling `PasswordInput`.** Rejected: its eye cannot be reached by keyboard, and fixing it in place would change every other password field in the product.
  - **Naming the eye "Show password".** Rejected, §6.
  - **Logos straight on the glass, or filtered for dark.** Rejected: logos are never recoloured (ADR-087 §5), and the ByteForce tagline cannot sit on dark.
  - **"Remember me" and "Forgot password?", as in the reference.** Left out: neither would work today, and a control that does nothing is worse than none. What building each would take is listed below.
  - **Google, Facebook or any third-party sign-in.** Rejected: the founder's instruction.
  - **The reference's "Welcome back" heading.** Not taken: `e2e/i18n.spec.ts` checks "One door, every account.". Flagged.
  - **Removing the dead billboard CSS now.** Deferred, so that this change touches only the login.

- Resolves: one founder request; **no SPEC §11 A-#** (A-13's ByteForce mark is still pending, §3). **Supersedes DESIGN-APPLICATION-SPEC §2.14** for the sign-in screen. Keeps ADR-028 (one consolidated sign-in) and ADR-087 (the dark contract; logos never recoloured). **No migration, no schema change, no permission change, no new dependency.**
- Status: Accepted. **Needs founder confirmation (three):**
  1. **"Remember me" is left out.** Sessions have one fixed length (24 hours). Building it means a flag through the credentials provider, a per-session expiry in the auth callback, a session-only versus long-lived cookie, and choosing the two lengths.
  2. **"Forgot password?" is left out.** There is no reset flow. Building one means a delivery channel (email, or SMS/WhatsApp for phone-only accounts), a reset-token table and migration, a `/reset` page, rate limiting, and hashed, expiring tokens. The no-build alternative is one line on the page: "Forgot your password? Ask your admin."
  3. **The heading stays "One door, every account."** rather than the reference's "Welcome back".

### ADR-088 addendum — 2026-10-25 — the import button also sits on the CRM board

- Context: the founder, verbatim — *"also push the import leads button I don't see it"*. It had shipped in `efb6a24`, but only on each company's **Leads** page (ADR-088 §1). He works from the **CRM board**, where "Add lead" lives, so he never met it.
- Change: `src/app/(bsystems)/b-systems/(app)/crm/page.tsx` computes `importCompany = canImportLeads(user.roles, company) ? company : null`. That is the same predicate the import route enforces (`src/lib/api/leads-import-route.ts`) and the Leads page already used. The page passes it to both board bodies, `CrmBoardBody` in `src/components/internal/pages.tsx` (ByteForce) and `BsCrmBoardBody` (B-Systems), which render the same `LeadsImportMenu` beside Add lead.
- Who sees it is unchanged from ADR-088 §1:
  - ByteForce board: `byteforce_staff`.
  - B-Systems board: `bsystems_admin` only. **A sales rep on the B-Systems board gets no button**, and the route would refuse him regardless.
  - Data entry has no board (ADR-051), so ADR-088's needs-confirmation item 6 is unchanged.
- **Nothing else about the import changed**: the same menu, the same four routes, the same wall. No new route, no permission change.
- Test: `e2e/leads-import.spec.ts` → **"the CRM board carries the same button beside Add lead — and only for whom the server would accept"**. The admin sees only B-Systems' button on the B-Systems board and only ByteForce's on the ByteForce board; the menu opens from the board as from the Leads page; internal sales sees the B-Systems board with no button. The spec now holds 8 tests.

## ADR-093 — 2026-10-26 — THE GLASS FRAME: glass and glow on what frames the work, solid cards under the data, the sign-in's motion on every screen, and a skeleton that never costs a page its JavaScript-off paint

- Context: the founder, verbatim — *"the log in page is very nicely animated and designed the rest of the system is still not"*. Asked how far the glass should go, he chose **"Glass frame, solid data"**: glass and glow on what frames the work (headers, menus, the launcher, pop-ups, panels, notifications); boards, tables and forms on solid cards; the login's motion everywhere. Asked whether to push or preview, he chose **"Preview locally first"**.

  **This is LOCAL work and is not pushed.** It sits uncommitted in the D:/CRM working tree, with ADR-094 and ADR-095, for the founder's local preview before any push. The reference is ADR-092's sign-in. This ADR does not touch `src/themes/login.css`; ADR-094 removes its system twin.

- Decision: a glass and motion layer for the app **frame only**. It consists of new tokens in all three scopes, two new sheets, and six small shared components. Every board, table and form stays on its solid card, so text and numbers stay sharp and phones stay fast. Print is unchanged.

### 1. THE TOKENS: ONE CONTRACT, NINETEEN LARGER

- **Ten colour tokens, each with a light and a dark value, in all three scope files** (`branding/byteforce/tokens.css`, `branding/b-systems/tokens.css`, `src/themes/neutral.css`): `--color-glass`, `--color-glass-strong`, `--color-glass-chrome`, `--color-glass-edge`, `--color-glass-highlight`, `--color-glass-quiet`, `--color-glow`, `--color-ground-halo`, `--color-ground-wash`, `--shadow-float`.
- **Nine invariant tokens:** `--glass-blur`, `--glass-blur-strong`, `--ease-standard`, `--ease-spring`, `--ease-exit`, `--duration-short`, `--duration-medium`, `--duration-long`, `--stagger-step`.
- A grep at writing time counts **29 declarations in each scope file** (10 × 2 themes + 9), so ADR-019's identical-contract rule still holds.
- `src/app/globals.css` maps the glass tokens for Tailwind (`--color-brand-glass`, `-glass-strong`, `-glass-edge`, `-glass-quiet`, `--shadow-brand-float`).
- **Three glass weights, each with one job:**
  - `--color-glass` is a thin frost, used over the ground only: in-flow panels, and the bezel ring around a solid plate.
  - `--color-glass-strong` is a dense frost, used where text sits over arbitrary content: the phone menu and the import menu.
  - `--color-glass-chrome` is for the sticky headers. B-Systems keeps Systems Indigo there, at **88%** in light and 86% in dark.
- Quiet text on glass uses `--color-glass-quiet`, never `--color-muted`.

### 2. TWO NEW SHEETS

- **`src/themes/glass.css` and `src/themes/motion.css`** are imported after `design-system.css` in all four app root layouts: `(home)`, `(bsystems)`, `(accounting)` and `(vault)`. The landing layout is not touched.
- **glass.css has no literal colour.** It uses tokens or `color-mix()` over tokens. It spends four brand palette variables, each only where its brand is the nearest scope: `--bf-ink`, `--bs-indigodeep`, `--bs-paper` and `--bf-offwhite`.
  - Everything visual sits inside `@media screen`, so glass never prints, and the ground is removed from print.
  - `backdrop-filter` is used only on frame elements: the header (on a `::before`, so the header never becomes the containing block of the fixed phone menu inside it), the phone menu, the bell, the import menu, a dialog's scrim and a toast. It is never on a card, row, column or tile, and no blur is animated.
- **The frame's motion moved out of `design-system.css` into `motion.css`.** All of it sits inside `prefers-reduced-motion: no-preference`.
  - Entrance keyframes fill **backwards**, so with motion off every element is already in its final state.
  - Only transform and opacity animate. The one exception is the width of the switch indicator pill.
  - Nothing runs longer than about 600 ms, and a stagger never totals more than 250 ms (a 40 ms step, at most five steps).
  - **No pop-up scales**, so a size read during the entrance is already the real size (§6).

### 3. NEW COMPONENTS (`src/components/shared/`)

- **`AppGround`**: the fixed, `aria-hidden` ambient glow behind every app screen. A richer variant serves the launcher, `/no-access` and the portal sign-up.
- **`SwitchIndicator`**: a sliding pill, used on the language and theme toggles only.
- **`usePresence`**: a close animation, used for the phone menu and the bell.
- **`RoutePending`, `RouteSkeleton` and `LoadingLabel`**: the skeleton shown on a click (§5).

### 4. THE FRAME, PIECE BY PIECE

- **Headers.** Sticky glass headers.
  - The B-Systems header stays Indigo, at 88%.
  - The first **248px** under the logos is painted solid in the header's own colour, so content never shows through a logo (brand audit; ADR-092 §3).
  - The call sheet's sticky identity block now sits below the sticky header.
- **The phone menu** is on dense glass, with a close animation.
- **The bell** is a glass frame around a solid list, with a close animation. **The import menu** is on glass.
- **Dialogs** get a frosted backdrop and a **6px glass frame** around the solid form. **None of the 12 dialog components changed.**
- **Notifications and panels.** Toasts and the undo pill are frosted. The filter panel is glass.
- **Buttons** get gloss, glow and a press effect. Three brand exceptions:
  - ByteForce buttons have **no gloss**: the brand book asks for flat colour blocks.
  - ByteForce frame controls carry **Ink on orange**.
  - B-Systems pink buttons carry **Indigo Deep text in light** (5.84:1), because white on pink is **3.12:1**.
- **Inputs** get the sign-in's focus glow.
- **Every page heading** gets an entrance.
- **The ambient glow** sits behind every app screen. It is very faint in light, so muted text still clears 4.5:1, and richer in dark. ByteForce's dark corner glow is off.
- **Pages brought up to the sign-in's level.** The launcher and the Reports page; `/no-access` and `/portal`, now glass cards with the B-Systems mark on a flat Paper plate.

### 5. WHY NOT `loading.tsx` — RECORDED AS A DECISION

A `loading.tsx` is a Suspense boundary, so Next streams every page through it, the first document load included. The skeleton is sent first. The real content arrives hidden and is revealed by an inline script.

- **With JavaScript off**, the page stays a skeleton forever. `e2e/fallen-behind.spec.ts` checks the no-JS paint, and it **failed**.
- **With JavaScript on**, React shows the content a moment after load. **Two more specs broke.**

Both break promises this product keeps: every page is complete without JavaScript, and the first byte is already the page. So **no route has a `loading.tsx`**. Instead:

- **`RoutePending` wraps the content in all three shells:** the CRM, Accounting and the Vault (`<RoutePending>{children}</RoutePending>`).
- **What it catches:** a plain click to a different page inside the app. After **120 ms** it shows that page's `RouteSkeleton` until the new address loads, and it gives up after 8 s.
- **What it leaves alone:** filter, period and company changes keep the page on screen.
- **The server still sends complete pages.**
- **A vitest guard** in `src/themes/glass-motion.test.ts` fails if a `loading.tsx` appears in any shell.

### 6. TESTS

- **New `src/themes/glass-motion.test.ts`.** It computes every contrast figure from the tokens, and checks the motion and frost rules. It also checks that there is no `data-theme="system"` rule and no `prefers-color-scheme` rule (ADR-094), and that `loading.tsx` stays absent (§5).
- **New `e2e/glass-frame.spec.ts`, 7 tests (counted at writing):**
  - the toggle offers exactly Light and Dark, and a stored `system` cookie renders light (ADR-094);
  - the sticky header, with the phone menu still covering the screen;
  - the glow is behind the content, `aria-hidden`, and never prints;
  - motion on: the entrance plays, then everything clickable is still; the sliding pill;
  - under reduced motion, nothing moves;
  - a click shows the skeleton, and the document itself is always the whole page.
- **The first full e2e run had 12 failures, all fixed** (none in shipped code, so no BUG id):
  - 8 × the login touch-target count, which went from 10 to 9 with the System segment gone (ADR-094);
  - 1 × the import menu's 44px items measuring 43.6px mid-entrance, which is why pop-ups no longer scale;
  - 3 caused by `loading.tsx`, now removed (§5).
- **Results reported by the foundation agent:**
  - `tsc` exit 0;
  - vitest `Test Files 98 passed (98)` / `Tests 2263 passed | 1 skipped (2264)`;
  - full Playwright `334 passed (34.9m)`, 9 skipped, `.last-run.json` passed.

  These are figures from one point in the build; TESTING Run 106 has the detail.

### 7. BRAND AUDIT

- **The first pass FAILED, and both causes were fixed:** logos over glass (now the 248px solid zone, §4) and ByteForce's dark corner glow (now off). Every remaining finding is Low.
- **Its third Medium is this ADR:** the departures in §4 needed writing down.
- **Open for the founder or the skill owner:** the `byteforce-brand` skill (`.claude/skills/byteforce-brand/SKILL.md`, line 33) still says *"Primary buttons and focus states = orange on white text"*. The frame now puts Ink on orange (ADR-087 §5: white on orange is 3.34:1). The docs-keeper does not edit skills.

- Alternatives considered:
  - **Glass reaching the data too (boards, tables, forms).** Not taken: the founder chose "Glass frame, solid data".
  - **`loading.tsx` route skeletons.** Rejected, §5.
  - **Scale on pop-up entrances.** Rejected: a 44px item measured 43.6px mid-entrance (§6).
  - **White text on B-Systems Signal Pink in light.** Rejected: 3.12:1.
  - **Gloss on ByteForce buttons.** Not taken: the ByteForce book asks for flat colour blocks.
  - **Frost right up to the logos.** Rejected: nothing passes behind or over the artwork (ADR-092 §3), so the logo zone is solid.
  - **A richer glow in light.** Not taken: muted text must still clear 4.5:1 on the ground. Flagged below.

- Resolves: one founder request; **no SPEC §11 A-#** (A-13's ByteForce mark is still pending). Carries ADR-092's glass and motion language from the sign-in to the app frame. Keeps SPEC §4 and ADR-019 (zero literals in components, one token contract), ADR-087's dark contract (now light and dark only, ADR-094), ADR-092 §3 (no effect behind a logo) and BUG-026 (numbers never animate at load). **No migration, no schema change, no permission change.** No animation library appears in `package.json` (grep at writing time); the layer is the project's own CSS and components.
- Status: Accepted. **LOCAL, not pushed: awaiting the founder's preview.** **Needs founder confirmation (five):**
  1. **ByteForce frame controls carry Ink on orange with no gloss.** Page bodies still use the white-text token.
  2. **B-Systems pink buttons carry Indigo Deep text in light** (5.84:1; white is 3.12:1).
  3. **The light-mode glow is very faint**, so muted text stays readable. Dark is richer.
  4. **The header is now sticky.** The call sheet's sticky block sits below it.
  5. **Dialogs, menus and toasts animate in; only the phone menu and the bell animate out.**

  Also open, for the founder or the skill owner: the `byteforce-brand` skill's "orange on white text" line (§7).

## ADR-094 — 2026-10-26 — LIGHT AND DARK ONLY: the System theme is removed, light is the default again, and a stored "system" reads as light (amends ADR-087)

- Context: the founder, verbatim — *"remove the system theme option"*. It came during the same pass as ADR-093. **This is LOCAL work and is not pushed.** The founder previews it before a push.

- Decision: the theme preference has two values. Everything else in ADR-087's contract stands: the cookie, its one writer, the server stamp on `<html>`, and print that stays light.

### 1. THE PREFERENCE

- **`Theme` is `"light" | "dark"`** (`src/lib/theme/core.ts`): `THEMES = ["light", "dark"]`, and `DEFAULT_THEME = "light"`, which is what everyone saw before dark mode existed.
- **`parseTheme` reads a stored `system` cookie as light, and anything else too.** It never throws, and a cookie set before this change needs no migration.
- **The browser bar has no system case.** `themeColorFor` emits nothing in light and the dark chrome in dark, so ADR-087 §4's third row (a media-qualified meta) is gone.
- **The toggle shows Light · Dark.** The `shell.themeSystem` key (`dict/auth.ts`, "System" / «حسب الجهاز») is kept and unused, under the never-delete-a-key rule.

### 2. THE CSS

- **Every `data-theme="system"` block is removed**, together with its `prefers-color-scheme: dark` wrapper, from:
  - the three token files;
  - `design-system.css`;
  - `login.css`, which retires ADR-092 §4's "verbatim system twin";
  - `glass.css`.

  This also removes the system blocks that ADR-091 §6 had added for `--radius-panel` and `--color-chart-1..3`.
- Light and dark render as before.
- **No landing file was touched.**

### 3. THE TESTS THAT HOLD IT

- **Vitest:** `theme-tokens`, `theme-stamp`, `dark-components`, `core`, `login-glass` and `glass-motion` now require light and dark only. Each **fails** if a system selector or a `prefers-color-scheme` rule comes back.
- **e2e:**
  - the login tab order loses its System stop, and the login button count drops by one (ADR-093 §6's 8 failures were this count);
  - the phone menu's segment count goes from 8 to 7 (ADR-087 §7 had raised it to 8);
  - new assertions check that the toggle offers exactly Light and Dark and that a `system` cookie renders light (`e2e/glass-frame.spec.ts`).

### 4. LEFT ON PURPOSE

The standalone "file missing" page in `src/app/api/files/[id]/route.ts` still follows the OS for anyone who has not chosen Dark. It is a document outside the app shells with its own `prefers-color-scheme` block. Its comment was updated; its behaviour is untouched.

- Alternatives considered:
  - **Keeping System as an option with light as the default.** Not taken: the founder asked for the option to be removed.
  - **Rewriting stored `system` cookies.** Not needed: `parseTheme` already reads them as light, and the next press of the toggle overwrites the cookie.
  - **Removing the `themeSystem` dictionary key.** Not taken: the house rule never deletes a key.

- Resolves: one founder request; **no SPEC §11 A-#**.
  - **Amends ADR-087**, which is not rewritten: §1 goes from three values to two, and the default from "system" to light; §2 loses the system twin of every dark block; §4 loses its system row; the toggle goes from three segments to two.
  - **Resolves ADR-087's needs-confirmation item 1** (the default was "system"). ADR-087's item 2, where the toggle lives, stays open.
  - **No migration, no schema change, no permission change, no new dependency.**
- Status: Accepted. **LOCAL, not pushed: awaiting the founder's preview.** **Needs founder confirmation (one):** the standalone "file missing" page still follows the device for anyone not on Dark (§4). Should it be pinned light like the rest?

## ADR-095 — 2026-10-26 — ONE WAY TO EACH PAGE: the launcher is the only way between apps, each app's menu the only way to its pages, no switches, no logo links, and no shortcut that repeats a menu (amends ADR-067, ADR-054/ADR-060 and ADR-090; supersedes the navigation lines of SPEC §5.8, §6 and §7.1)

- Context: the founder, verbatim — *"there is multiple ways to get to each page there should be one way each for each page to get to"*. He answered four questions:
  1. On the two CRMs: **"Two CRM icons, no switch"**.
  2. On the dashboards: **"Only in Reports & Dashboards"**.
  3. On the accounting reports: **"Inside Accounting only"**.
  4. On shortcut links: **"Remove them"**. Links to a specific record stay.

  **This is LOCAL work and is not pushed.** The founder previews it before a push.

- Decision: **the launcher (`/apps`) is the only way between apps, and each app's own menu is the only way to its pages.** A link to a specific record stays, because it is the only way to reach that record.

  A tile is the door to its app and opens that app's **first menu item**. A tile counts as a door of its own only when its app has no menu item for the page it opens: the To-Do, the data-entry page, and the Reports screen (`src/lib/launcher/menus.ts`).

### 1. THE MENUS, PER ROLE

| App / role | Menu |
| --- | --- |
| Launcher tiles | **unchanged** (ADR-090 §4): ByteForce CRM, B-Systems CRM (data entry → its entry page), Accounting, Data Vault, To-Do, Reports & Dashboards, Partners & Agents (admin) |
| Reports & Dashboards list | B-Systems dashboard (admin), ByteForce dashboard, Daily report. **Nothing from Accounting.** |
| ByteForce CRM | CRM, Leads, Calendar, Clients |
| B-Systems CRM, admin | CRM, Leads, Calendar, Won Leads, Statements, Users |
| B-Systems CRM, sales | CRM, Calendar, Won Leads |
| B-Systems CRM, agent / partner | CRM, Calendar, Won Leads, Payments, Profile |
| B-Systems CRM, data entry | **no menu** (ADR-051: one page, reached from its one tile) |
| Partners & Agents (admin) | Pipeline, Partners, Agents, Registrations |
| To-Do, the two dashboards, the Daily report | **no menu** |
| Accounting, Data Vault | **unchanged** (the accounting reports stay in Accounting's own menu) |

- **The header names the app in words:** "B-Systems CRM", "ByteForce CRM", "Partners & Agents", "To-Do" or "Reports & Dashboards". It truncates with "…" on phones. `crmAppNameFor` (`src/lib/crm/nav.ts`) reads the launcher tile's own label, so the header and the tile cannot drift apart.
- **The To-Do has ByteForce · B-Systems tabs** (`CompanyTabs`) for an account that works leads in both companies. The tabs filter the one page; they are not a second way in.
- **ADR-085's search hop is untouched.** Its notice and its way back pass e2e.

### 2. REMOVED

- **The switches.**
  - `EntitySwitch`: all three copies (CRM, Accounting, Vault), and the component is deleted. This was ADR-054's module switcher and ADR-060's phone module bar.
  - `CompanySwitch` and `src/lib/crm/switch-target.ts`, with its test, are deleted. This was ADR-067 §5.
- **The logo links.** The CRM, Accounting and Vault header marks and the launcher lockup are now plain marks, not links.
- **CRM menu items:** Home, To-Do, Daily report, Partners & Agents, Partners, Agents, Registrations and Data entry. Also the three accounting entries on the Reports list.
- **Dashboard shortcuts:**
  - the New leads and Pipeline cards' links;
  - Open the board; Add lead;
  - the Agents and Partners count tiles;
  - the HeroKpi link;
  - the Funnel's Add lead;
  - NeedsYou's Review registrations;
  - RecentWins' All won deals and All clients;
  - TasksCard's Open the To-Do.
- **Back links:**
  - Back to board (×2), Back to Won Leads, Back to all reps, Back to pipeline, Back to all partners;
  - the statement document's Back;
  - View in Agents.
- **Import and dashboard extras:** the import result's "Show the unassigned leads", and its prop at 4 call sites; the accounting dashboard's extra Import button.
- **Unused dictionary keys are kept.**

### 3. KEPT ON PURPOSE

**"View in Partners directory"** (the agent's report calls it "View in directory"; the visible string is `dict/partners.ts` `viewInDirectory`). It links to a specific partner record.

### 4. WHERE A PERSON LANDS

- **`crmHomeFor`** is the role's first menu item, which is the board. For data entry it is `/b-systems/entry`. It is never the dashboard any more.
- **`landingFor`** sends the admin to `/b-systems/crm` and ByteForce staff to `/b-systems/crm?company=byteforce` (`src/lib/auth/landing.ts`).
- **Payments, Profile, Entry and the statement document** bounce a refused user to their board.
- **The `/no-access` button** goes to `/apps` and reads "Back to all apps".
- **To-Do money rows** link to their own record (the statement document, or the won deal) with `?company=bsystems`.
- **`page-guards.ts` and push's `appHomeFor` are unchanged** (as reported).

### 5. PERMISSIONS: UNCHANGED

`spec-guardian` confirmed that every guard admits the same accounts as before. Its FAIL was only that SPEC.md contradicted the new navigation. The coordinator answered it by adding **"Amended by ADR-095 (one way to each page)"** notes to SPEC.md, verified at writing time:

| SPEC section | Superseded navigation line | Note added at |
| --- | --- | --- |
| §5.8 | line 193 | line 194 |
| §6 | line 201 before the notes, 202 now | line 204 |
| §7.1 | line 313 before the notes, 316 now | line 318 |

The original lines are kept.

### 6. THE GUARD: `src/lib/launcher/one-way.test.ts`

- **No page has more than one menu-level way in.** That covers the tiles, the Reports entries and every app menu, for 9 modelled accounts and for every role/flag combination (64 role sets × 4 flag pairs).
- **Every tile opens its app's first menu item**, or its app has no menu.
- **No menu lists a page twice**, and **no section page is orphaned.**
- **Page code is scanned for content links to menu pages.**
- **It fails if the removed switches or the logo links come back.**
- **Proved by mutation:** re-adding To-Do to the admin menu, and a To-Do link on the dashboard, both failed it.

### 7. TESTS CHANGED

- **Vitest:**
  - `nav.test` sweeps the Partners & Agents menu and pins the menus and the header names;
  - `apps.test` checks that there are no accounting reports and covers the To-Do tabs;
  - `launcher.integration` renders every menu item through the real guards, and its agent fixture gains a profile row.
- **e2e, rewritten to assert that the controls are GONE:** `company-switch.spec` and `module-bar.spec`.
- **e2e, adjusted:**
  - `nav-slider`: it clips at 900px, and the zoom check now runs on Accounting's 12 items;
  - `qa-sweep`, `module-access`, `data-entry`, `daily-report`, `calendar`, `dashboard`, `launcher`, `device-sweep`, `glass-frame`, `search-cross-company`, `company-inventory`, `impersonation`;
  - `helpers/after-sign-in.ts`: each landing names its launcher tile and checks that it is shown.
- **Results reported by the navigation agent:**
  - `tsc` exit 0;
  - vitest `Test Files 98 passed (98)` / `Tests 2321 passed | 1 skipped (2322)`;
  - full Playwright `339 passed (34.5m)`, 9 skipped, `.last-run.json` passed.
- **Brand audit:** one Medium, the app name wrapping on desktop, fixed; most Lows fixed.
- **A CSS ordering bug found in testing, and fixed:** a 5–26px sideways scroll at 320px and 601px. It was never shipped, so it has no BUG id.

### 8. WHAT THIS DOES TO EARLIER DECISIONS (noted by the docs-keeper from the logs, not from the agents' reports)

- **ADR-091 D11, second half.** "The company switch keeps `range`" was `switch-target.ts`, which is now deleted. There is no switch left to carry the period. The two dashboards are separate Reports entries. D11's first half (This month by default) stands.
- **ADR-081 §7.** Its answer to the shared daily report was "the switch REORDERS the day". There is no switch left to press. The Reports entry opens the report with the account's working company (`src/lib/launcher/apps.ts`).
- **ADR-090.**
  - §3 explained the grid glyph by saying "the CRM's own menu already has a 'Home'". That menu no longer has one, so the reason has gone, though the glyph stays. ADR-090's item 5 stays open.
  - §4 and §5 listed the three accounting reports on the Reports screen. They are now in Accounting's menu only.
- **PROGRESS Entry 019 (2026-08-12, a founder fix with no ADR):** "header logos link to the CURRENT app's landing" (*"when I click on the logo it takes me to home"*). It is **reversed here**: the marks are no longer links, and the "All apps" grid icon is the one way back. Flagged below.
- **ADR-067 §5 and §6.**
  - The company switch, its labelled current-company sentence, and its fallback to "the target company's Home" are gone.
  - So is the one `CRM` segment §6 put on the module bar.
  - The rest of ADR-067 stands: the company in the URL, the per-company and per-role menus, the `/byteforce` redirects and the wall.

- Alternatives considered:
  - **Keeping the company switch for accounts that hold both companies.** Not taken: "Two CRM icons, no switch".
  - **Dashboards in the CRM menus as well as in Reports.** Not taken: "Only in Reports & Dashboards".
  - **The accounting reports on the Reports list as well.** Not taken: "Inside Accounting only".
  - **Keeping the shortcut and back links.** Not taken: "Remove them".
  - **Removing record links too.** Rejected: a record link is the only way to that record, and the founder kept them.
  - **Logos that link to the app's first menu item.** Not taken: that would be a second way to the board.

- Resolves: one founder request; **no SPEC §11 A-#**.
  - **Amends ADR-067** §5 (the company switch) and §6 (the module bar's CRM segment); **ADR-054** (modules at the switcher, `EntitySwitch`); **ADR-060** (the phone module bar); and **ADR-090** (the launcher lockup was a link; the Reports list's accounting entries, §4/§5). None of them is rewritten.
  - **Supersedes the navigation lines of SPEC §5.8 (line 193), §6 (line 201) and §7.1 (line 313)**. The amendment notes are now in SPEC.md (§5).
  - **Keeps** ADR-051 (data entry's one page), ADR-066 (the module flags), ADR-085 (the search hop) and every page guard.
  - **No migration, no schema change, no permission change.**
- Status: Accepted. **LOCAL, not pushed: awaiting the founder's preview.** **Needs founder confirmation (six):**
  1. **Statement To-Do rows open the statement document.** That costs the admin a click when he marks payments on the list.
  2. **"ByteForce CRM" in words beside the B-Systems mark** (ADR-067's skin; a brand-auditor advisory).
  3. **The To-Do tab order is ByteForce · B-Systems**, while the tile opens B-Systems first.
  4. **Some landings still point at a dashboard.** A wrong-company bounce lands on that company's dashboard, and a push notification without a lead opens `/b-systems`.
  5. **Page titles:** "To-Do"; the dashboard and the daily report end with "— Reports & Dashboards".
  6. **The header logos are no longer links**, reversing Entry 019's founder fix (§8). The "All apps" icon is the one way back.

## ADR-096 — 2026-10-26 — THE MEETING FORM ASKS FOR THE MEETING: no "Arranged?" step and no Technical support field on the internal forms, and every meeting set there is arranged (amends SPEC §6.2's Meeting setting field group and the Today-chip note of ADR-061/ADR-064)

- Context: the founder sent a screenshot of the board's drop window, which read *"NEW→MEETING SETTING … Complete this stage's details to confirm the move — cancel reverts it. ☐ Arranged?"*. He wrote, verbatim, in Egyptian Arabic:
  - *"شيل الخطوة دي ملهاش اي معنى خش في المعاد علطول"*: remove this step, it means nothing, go straight to the appointment.
  - *"و شيل برضو ال technical support"*: and also remove the technical support.

  **Before this change:**
  - SPEC §6.2's Meeting setting group opened with an **"Arranged?" checkbox**, and the date, time, mode and With fields appeared only once it was ticked.
  - The box started unticked, which is the state in his screenshot. ADR-064's review had already recorded that the drop form *"defaults to 'not arranged'"*.
  - A free-text **Technical support** field, with a rep datalist, sat in the same group.

  **This ships in one push with ADR-093, 094, 095 and 097**, on the founder's instruction recorded in PROGRESS "2026-10-26 (later)".

- Decision: moving a card to Meeting Setting asks for the meeting itself. On every internal form, the meeting is **arranged**.

### 1. THE FORMS

| Form | Used by | Now |
| --- | --- | --- |
| ByteForce `MeetingFields()`, `src/components/internal/LeadEventPanel.tsx` | the ByteForce lead page (`LeadEventPanel`) and the ByteForce board's drop window (`InternalBoard.tsx`) | **No props** (it took `arranged`, `setArranged` and `reps`). Date, Time and Mode are always shown and required, and With is always shown. **No Technical support input and no rep datalist.** `meetingFromForm(fd)` always sends `arranged: true` and never sends `technicalSupport`. The lead page's reschedule handler no longer toggles `arranged`. |
| B-Systems `MeetingFieldsV2` / `meetingPayload`, `src/components/bsystems/roleForms.tsx`, **internal roles** (admin, sales: `light === false`) | the B-Systems board's drop window and the B-Systems lead page | **No "Arranged?" checkbox.** `meetingPayload` sends `arranged: light ? agreed : true`. Technical support input and datalist are gone. ADR-071's "Also blocks" account picker stays. |
| The same form, **agents and partners** (`light === true`) | the agent/partner lead flow | **Unchanged.** It keeps its own question, V2 §3's *"Did you agree with the client on a time?"*. A "no" answer relabels the fields "date/time that suits" and records a **proposed** slot for the admin to confirm, which is a different record from this step. It also keeps *"Do you need a technical colleague with you?"*. It never had the Technical support input. |
| `MeetingFields`, `src/components/portal/groupForms.tsx` | **nothing.** It is dead code: the 12 files that import from `groupForms.tsx` take only its class constants (grep at writing time). | Lost its Technical support input. Its own "Arranged?" checkbox is still in the dead code (line 74), where no screen can reach it. |
| Partners & Agents pipeline, `src/components/partners/ProspectEventPanel.tsx` | the prospect board | **No change.** It already always sent `arranged: true` (line 234). |

### 2. UNCHANGED ON PURPOSE: THE SERVER AND THE DATA

- **`meetingSchema`** (`src/lib/services/groups.ts`) still accepts `arranged: false` and `technicalSupport` (≤ 200 characters). Its refine still requires date, time and mode on an arranged meeting. Two things still need `false`:
  - older records;
  - the agents' proposal flow.
- **The column stays.** Prisma's `Meeting.technicalSupport` (`prisma/schema.prisma` line 218) is still there. `persistGroup` in `leads.ts` still stores the field if a caller sends one, and the backup log still carries it.
- **Older meetings still show what they hold.** `GroupHistory` prints "Technical support: …" on any meeting that stored one.
- **Dictionary keys are kept**, under the never-delete-a-key rule. "Arranged?" stays in `dict/internal.ts`, `dict/auth.ts` and `dict/crm.ts`, and so do the `technicalSupport` labels.
- **No migration, no schema change, no permission change, no engine change.** T-2 still opens the Meeting group; only the group's fields changed.

### 3. WHAT THIS DOES TO EARLIER DECISIONS

- **SPEC §6.2, the Meeting setting table** (SPEC.md lines 234–243). Its "Arranged?" row and its "Technical support" row no longer describe the internal forms.
  - The coordinator added an **"Amended by ADR-096"** note after the table, at line 245 (verified at writing time). The table itself is kept.
- **SPEC §6.3, the Today chip** (ADR-061, extended by ADR-064; line 280). The coordinator corrected the sentence. It now says the drop form *used to* default to "not arranged" and that *"since ADR-096 it always asks for the date and time"* (verified at writing time).
- **ADR-064's finding on the Today chip** ("A default drop into Meeting Setting vanished behind its own new Today chip", DECISIONS.md line 3540). On the internal boards its premise is now history. **Its fix stays:**
  - the `landedHere` release is still in all three boards and `TodayChip` (grep at writing time);
  - it still covers any drop whose date is not today.
- **ADR-064's "Meeting not arranged is a real, common state of that column"** (line 3387). The internal boards no longer create that state. Older cards and an agent's proposal still can, so the sort that puts a card with no meeting time last stays.
- **Kept:** V2 §3's agent flow, ADR-071's "Also blocks", ADR-064's diary order, and A-3's Delayed and Cancelled outcomes.

### 4. TESTS

- **New `src/components/internal/meeting-form.test.ts`, 3 tests.** Each test form also posts a stale `technicalSupport` field, so a forwarding bug would show.
  1. The ByteForce payload is exactly `{ arranged: true, date, time, mode, withAttendees }`, has no `technicalSupport`, and passes `meetingSchema`.
  2. B-Systems internal roles are always arranged, even when the old toggle state is `false`. They send no `technicalSupport` and pass `meetingSchema`.
  3. The agent flow keeps its answer: not agreed → `arranged: false`; agreed → `true`.
- **`e2e/journey1-byteforce-full-cycle.spec.ts`** no longer clicks "Arranged?". It asserts there is no "Arranged?" and no Technical support field, and that Date is `required`.
- **`e2e/fallen-behind.spec.ts`**, on the B-Systems board's drop window into Meeting Setting (the founder's screenshot window), asserts:
  - Date and Time are visible;
  - there is no "Arranged?";
  - there is no Technical support field.
- **Targeted vitest after the change:** `Test Files  28 passed (28)` / `Tests  759 passed (759)`. `tsc` exit 0.
  - No isolated e2e figure was reported for the two changed specs.
  - The full runs and the clean-checkout gate in TESTING Run 107 speak for them.

### 5. NOTED, NOT CHANGED

- **The boards' drop window is not marked `role="dialog"`.** This accessibility gap was already there. A grep at writing time finds `role="dialog"` only in `CalendarBoard` and `LeadsImportMenu`; the e2e reaches the window by its `.modal` class.
- **Unused `reps` props (docs-keeper's grep at writing time, not reported by the agent).** `LeadEventPanel`, `InternalBoard` and `MeetingFieldsV2` still declare a `reps` list that none of them reads now. It does no harm, and removing it is a tidy-up.
- **The dead `groupForms.tsx` meeting form** still carries "Arranged?" (§1).

- Alternatives considered:
  - **Tick "Arranged?" by default.** Not taken: the founder asked for the step to go, not for a different default.
  - **Remove the agents' "Did you agree on a time?" question too.** Not taken: a "no" there records a proposed slot the admin confirms, which is a different flow (V2 §3). Flagged below.
  - **Drop `arranged` and `technicalSupport` from the schema and the database.** Rejected:
    - older records hold them;
    - the agent flow still sends `arranged: false`;
    - a migration would add no behaviour.
  - **Keep Technical support as an optional field.** Not taken: he asked for it to go.

- Resolves: one founder request. **No SPEC §11 A-#.** A-3, the Delayed and Cancelled outcomes, is untouched.
  - **Amends SPEC §6.2's Meeting setting field group** (note at SPEC.md line 245).
  - **Amends the Today-chip note** of ADR-061/ADR-064 (SPEC §6.3 line 280; ADR-064's finding at DECISIONS.md line 3540). Neither ADR is rewritten.
  - **No migration, no schema change, no permission change.**
- Status: Accepted. **Ships in the same push as ADR-093–095 and ADR-097** (TESTING Run 107). **Needs founder confirmation (one):** should the agents' and partners' own *"Did you agree with the client on a time?"* and *"Do you need a technical colleague with you?"* go too? They are kept because they belong to a different flow.

## ADR-097 — 2026-10-26 — THE BODIES MOVE LIKE THE SIGN-IN: the CRM, Accounting and Vault page bodies get ADR-093's motion on solid cards, the boards get a working keyboard drag, the To-Do ticks at once, and the Vault filters stop reloading the page

- Context: this is the area pass that ADR-093 left running ("the CRM and Accounting/Vault body polish", PROGRESS 2026-10-26). The founder's words are ADR-093's, verbatim: *"the log in page is very nicely animated and designed the rest of the system is still not"*. So is his choice, **"Glass frame, solid data"**. ADR-093 did the frame; this ADR does what sits inside it.
  - **Two agents did the work:** one on the CRM, and one on Accounting and the Vault.
  - **It ships in one push with ADR-093–096**, on the founder's instruction recorded in PROGRESS "2026-10-26 (later)".

- Decision: one body layer per area, held to ADR-093's rules:
  - screen only;
  - tokens only, with no literal colour;
  - **no frost on any card, row, column or tile**;
  - every motion inside `prefers-reduced-motion: no-preference`;
  - keyframes move transform and opacity only;
  - nothing runs past about 600 ms, nothing loops, and a figure never animates at load (BUG-026).

  **No figure, formula, EGP formatting, permission, schema or business rule changed.** Three behaviours are new, and §1–§2 say so where they appear: the keyboard drag, the optimistic To-Do tick, and the Vault filters without a reload.

### 1. THE CRM: `src/themes/crm.css`

- **Files.**
  - New `src/themes/crm.css`, imported by `src/app/(bsystems)/layout.tsx` after `glass.css` and `motion.css`. `crm.test.ts` pins that order, and checks that no other shell loads the sheet.
  - New `src/themes/crm.test.ts`; `src/components/shared/BoardMotion.tsx` and `BoardMotion.test.ts`; `src/components/shared/Meter.tsx`.
  - Edits across `src/components/bsystems/**`, `src/components/internal/**`, `src/components/partners/**`, `TodoBody`, `TodoCheckbox`, `CalendarBoard`, `CalendarPageBody`, `LeadChat` and `DailyReportBody`.
  - **The CRM body motion moved out of `design-system.css` into `crm.css`, inside the reduced-motion guard.** `design-system.css` line 1150 now points to the new home.
- **The three boards** (B-Systems, ByteForce, Partners & Agents):
  - the columns rise in once per visit, and the cards fade up;
  - a card that moved fades in on its own;
  - column wells are lit in their stage colour and glow while a card is held over them;
  - cards get a hover edge and a glow;
  - a picked-up card springs up, tilts toward the reading direction (mirrored in Arabic), leaves a dashed outline where it was, and settles flat on the drop;
  - **a column count pops only when it changes.** `CountPill` arms 1.2 s after mount. The Cairo-day Fallen-behind split lands a beat after first paint, and that is still the load, so it must not pop (BUG-026).
  - **Reduced motion: nothing moves.**
- **New behaviour: keyboard drag.** The card handle already announced "press space to pick up", but nothing happened when you did.
  - Space lifts the card.
  - The arrow keys jump column to column. The jump follows what is on screen, so Arabic works.
  - Space drops the card and opens the same stage form a pointer drop opens. Escape cancels.
  - Under the hood, `useSensors(PointerSensor, KeyboardSensor)` and a column-jump coordinate getter, unit-tested in `BoardMotion.test.ts`.
  - **A keyboard drop lands in the same `onDragEnd` as a pointer drop**, so no rule or request is new.
- **Lists and tables.**
  - Rows respond to hover and focus, and lead rows are edged in their stage colour.
  - Link cards (reps, partners) tint and nudge an arrow.
  - Non-link cards (Clients) **no longer lift**, in line with ADR-091 D18.
- **Lead details.**
  - a stage-colour bar;
  - records edged in their stage colour;
  - History dots coloured by the stage each move went to;
  - stage forms unfold.
- **New behaviour: the To-Do ticks at once.**
  - The tick shows at once with a pop, and the title strikes through while saving. On failure the tick reverts and the error shows.
  - The row then rises into Done.
  - Today's header carries an **x/y progress bar**.
  - The checkbox is a **44px** target on touch.
- **The rest of the CRM.**
  - **Calendar:** the month fades in and the day's list rises.
  - **Daily report:** tiles rise, and "+N more" opens smoothly.
  - **Won deal:** a milestone x/y progress bar (`Meter`).
  - **Empty states:** small drawn icons, as CSS masks in `currentColor`.
  - **Lead chat:** messages rise in, and the WhatsApp ✓ pops.
- **Defects found on the way, all shipped before this pass and fixed here** (BUGS.md):

| BUG | What was wrong | Fix |
| --- | --- | --- |
| BUG-028 | Done To-Do tasks were never visibly struck through: the `underline` utility overrode the strike, against ADR-062 | `crm.css` states the strike in the body layer |
| BUG-029 | the Calendar was inset 26px further than every other page, by a nested `.page` | a plain wrapper (`CalendarPageBody.tsx`) |
| BUG-030 | the won-deal page scrolled sideways by 32px at 390px | `grid-cols-1` (`minmax(0, 1fr)`) on phones (`BsWonDealBody.tsx`) |
| BUG-031 | "Mark ready to close" was pink text with too little contrast, and the Ready-to-close badge was white on pink (3.12:1) | dark rose text with a pink border; the badge carries Indigo Deep (5.84:1, ADR-093's pair) |
| BUG-032 | the chat bubble's tail and the milestone date arrow did not mirror in Arabic | both now flip |

### 2. ACCOUNTING AND THE VAULT: `src/themes/modules.css`

- **Files.**
  - New `src/themes/modules.css`, imported by both module root layouts (`src/app/(accounting)/layout.tsx`, `src/app/(vault)/layout.tsx`).
  - New `src/components/accounting/module-ui.tsx`, which the Vault uses too: `ModSwap`, the period cross-fade; `ModGroup`, the folding ledger groups; and the row effects.
  - New `src/components/accounting/module-art.tsx` (the empty-state drawings) and `src/components/accounting/modules-css.test.ts`.
  - Edits to `AcctHead`, the forms, the importer, the exporter, the controls, the Vault forms and data panel, and every Accounting and Vault page.
  - `AcctUndoRedoButtons` changed by one line. **Its focus logic and BUG-023's fix are untouched.**
- **Entrances.**
  - Sections rise once per visit, and the KPI cards, tiles and employee cards are dealt in.
  - Charts, the target meter and the KPI accent edges draw once.
- **Numbers count only on change**, through the Home's `LiveNumber`. A month switch counts to the new figures. A company switch cross-fades. These are Accounting's own company and month controls, which choose the books on the page; they are not the switches between apps that ADR-095 removed.
- **Rows.**
  - A new row glows once, and an edited row flashes.
  - A deleted row dims and slides out. A failed write leaves the row where it was.
  - Rows restored by Undo glow.
- **Layout.**
  - The Payroll/Other, Borrowed/Lent and Archive sections fold.
  - Both imports show a **three-step rail**.
  - Filter cards and the company and month controls are glass **with no blur**.
  - Row actions sit on one line.
  - Arabic labels have no letter-spacing.
  - Every target is at least 44px on touch.
- **New behaviour: the Vault's filters and search update without a page reload** (`next/form`).
  - Six pages use it (grep at writing time): the Vault home, Tasks, Sheets, Forms, Links and Documents.
  - **They still work without JavaScript**, because a plain GET form sits underneath.
- **No figure, formula or EGP formatting changed.**

### 3. BRAND AUDIT: WHAT CHANGED, AND WHAT IS LEFT FOR THE FOUNDER

- **The ByteForce accounting hero now runs violet→orange in English, so its white words sit on Royal Violet** (white 8.6:1, per the `modules.css` comment).
  - **Why:** ADR-054 kept the SPA's orange→violet banner (DECISIONS.md lines 1825–1827). With the words at the start of the line, that put white text on orange at **3.34:1**, which breaks the ByteForce book's hard rule. **This reverses the look ADR-054 kept.**
  - **How:**
    - The gradient moves onto a `::before`, drawn `scaleX(-1 × --mo-dir)` under ByteForce: mirrored in English, as-is in Arabic.
    - The `--gradient-hero` token is untouched.
    - It also holds in print.
  - **The target meter still runs orange→violet.**
- **The B-Systems hero is unchanged and flagged.** In Arabic its words sit near the pink exit at about **3.4–4.3:1**.
  - This was already the case before this pass.
  - The 135° is kept, because SPEC §4.3 (line 133) says *"always 135°, never radial, never reversed (pink is the exit)"*.
  - Mirroring it is a one-line change, and the two portal heroes would need the same decision.
- **Under ByteForce, the Edit button, the resting ✓ and ⇄ now use the link violet** instead of orange text (3.3:1).
- **No sheen on ByteForce.** The ByteForce book asks for flat colour blocks, so only the B-Systems hero gets the one pass of white light.
- **Leftovers, not changed:**
  - Vault Archive rows, which use the shared `ArchiveButton`, disappear without the slide-out.
  - The pink dashboard eyebrow under B-Systems and the orange-on-tint "Pending" chips under ByteForce are earlier decisions, left alone.

### 4. TESTS

- **`src/themes/crm.test.ts` holds `crm.css` to ADR-093's law**, the way `glass-motion.test.ts` holds the frame:
  - no `backdrop-filter`;
  - no literal colour, and only allow-listed `var()`s;
  - empty-state icons as masks only;
  - every rule screen-only;
  - every motion fenced; keyframes on transform and opacity only; no `forwards`/`both` fill; nothing infinite or over 600 ms; staggers within 250 ms;
  - a hover lift only under `(hover: hover)`;
  - no figure animated, and the count pill animated only behind `data-bump` (BUG-026);
  - vertical entrances only;
  - logical properties, with sideways inset shadows mirrored by `--mo-dir`;
  - dark rules positive and screen-only, with no system twin;
  - the wiring.
- **`BoardMotion.test.ts`** covers the keyboard coordinate getter's column jumps.
- **`src/components/accounting/modules-css.test.ts`** holds `modules.css` the same way.
- **One spec fix:** `e2e/qa-sweep.spec.ts:185` now waits for the phone menu to finish opening (TESTING Run 107).
- **The figures are in TESTING Run 107.** Both agents report `tsc` 0 and full Playwright green. The clean-checkout gate is the authority for the push.

### 5. WHAT THIS DOES TO EARLIER DECISIONS

- **ADR-054:** the ByteForce hero's direction (§3). The token and its two consumers stand; the hero is now drawn in the reading direction.
- **ADR-062:** done rows were always meant to be struck through. Now they visibly are (BUG-028).
- **ADR-091 D18** (tiles stop lifting on hover): extended to non-link cards in the CRM lists.
- **ADR-093:** extended to the page bodies. The frame is still the only frost.
- **ADR-093, 094 and 095 still read "LOCAL, not pushed: awaiting the founder's preview".** Those lines are overtaken by the founder's instruction to push (PROGRESS "2026-10-26 (later)"). They are not rewritten, and their decisions and open items stand.

- Alternatives considered:
  - **Glass on the data too.** Not taken: "Glass frame, solid data".
  - **Count the numbers up on load.** Rejected: BUG-026.
  - **Remove the handle's "press space to pick up" announcement instead of honouring it.** Not taken: making the announcement true gives keyboard users the board.
  - **Keep the ByteForce hero orange→violet, as ADR-054 did.** Rejected by the brand audit: white on orange is 3.34:1. Flagged.
  - **Mirror the B-Systems hero in Arabic.** Not taken: SPEC §4.3 says never reversed. Flagged.
  - **A sheen on the ByteForce hero.** Not taken: the ByteForce book asks for flat colour blocks.
  - **Fetch the Vault filters on the client.** Not taken: `next/form` keeps a plain GET form underneath, so the filters still work without JavaScript.
  - **A motion library.** Not taken: the layer is the project's own CSS plus dnd-kit's own `KeyboardSensor`. A grep of `package.json` at writing time finds no animation library and no new dependency.

- Resolves: the body half of the founder's request in ADR-093. **No SPEC §11 A-#.**
  - **Fixes BUG-028–032.**
  - **Keeps** SPEC §4 and ADR-019 (zero literals, one token contract), ADR-093's frame, BUG-026, and BUG-023's focus fix.
  - **Amends ADR-054's** hero direction under ByteForce (§3). ADR-054 is not rewritten.
  - **No migration, no schema change, no permission change.**
- Status: Accepted. **Ships in the same push as ADR-093–096** (TESTING Run 107). **Needs founder confirmation (ten):**
  1. **The ByteForce accounting hero runs violet→orange in English**, which reverses ADR-054's SPA look. The target meter still runs orange→violet.
  2. **The B-Systems hero's words in Arabic** sit near the pink exit at about 3.4–4.3:1. Should it be mirrored? If so, the two portal heroes would need the same decision, and SPEC §4.3 would need amending.
  3. **Under ByteForce, the Edit button, the resting ✓ and ⇄ are link violet**, not orange.
  4. **No sheen on ByteForce.**
  5. **The keyboard drag on the boards** (new behaviour).
  6. **The To-Do's optimistic tick:** it shows at once and reverts on failure.
  7. **Done tasks are now visibly struck through** (BUG-028).
  8. **The Calendar is re-aligned** with every other page (BUG-029).
  9. **"Mark ready to close" is restyled:** dark rose text with a pink border (BUG-031).
  10. **The Vault filters update without a reload.**

## ADR-098 — 2026-11-08 — ASSIGNED LEADS ONLY: the company admin sees every lead, unassigned included, and everyone else who works leads sees only the leads he owns — both companies, every surface, one predicate family (amends SPEC §3 and the scope lines of ADR-036, ADR-038, ADR-041, ADR-043, ADR-047, ADR-051, ADR-067 §10, ADR-071, ADR-083, ADR-085, ADR-088, ADR-090, ADR-091 and ADR-095)

- Context: the founder, verbatim: *"Currently, all the unassigned leads are seen by everyone. I want them just to be seen by the admin. And whenever I assign a lead for a new user, a new sales especially the internal sales, they can see the lead then. They don't see the entire leads which is unassigned or whatever, just assigning for them."* Two of his three answers belong here:
  1. On ByteForce: **"Both companies now"**. ByteForce works the same way, he is ByteForce's admin, and every other ByteForce user sees only his own leads.
  2. On the leads a sales user added that nobody owns: **"Give them to whoever added them"**. From now on, a lead a sales or staff user adds is his. The one-time hand-out of the leads that exist today is ADR-101.

  **Before this change, two scopes were wider than "own".** The ADRs that wrote them down:

  | Scope | Where it is written |
  | --- | --- |
  | B-Systems sales saw **every internal-bucket lead**, owned or not | ADR-036 (the mentionable set: "internal-sales on internal-bucket leads"); ADR-041 (the To-Do: "internal sales the internal bucket"); ADR-043 (archive: "sales internal"); ADR-051 ("sales own the internal bucket"); ADR-071 §1 (the calendar's full detail: "sales the internal bucket"); ADR-085 (the search hop: "the internal bucket only") |
  | ByteForce staff saw **every ByteForce lead** | ADR-041 ("ByteForce staff all byteforce leads"); ADR-071 §1 ("ByteForce staff every ByteForce lead"); ADR-083 (the export: `byteforce → ["byteforce_staff"]`); ADR-088 §1 (the import: "ByteForce: `byteforce_staff`"); ADR-091 §1 (the dashboard: "ByteForce staff (`scope: all`)") |

  So every unassigned lead was in front of every sales user on B-Systems, or every teammate on ByteForce. That includes data entry's (ADR-051), an import's (ADR-088) and a partner-sourced one (A-6). **ADR-067 does not itself say who sees which lead inside a company.** The line of it this overtakes is §10's premise (§7).

- Decision: **inside each company, the company admin sees every lead, and everyone else who works leads sees only the leads he owns (`Lead.ownerUserId === user.id`).** This holds in both companies, on every surface, enforced on the server. A hidden control is never the wall.

### 1. THE RULE

| Account | Sees and works |
| --- | --- |
| B-Systems admin (`bsystems_admin`) | every B-Systems lead, unassigned included (unchanged) |
| **ByteForce admin** (`byteforce_staff` **and** `bsystems_admin`) | every ByteForce lead, unassigned included |
| B-Systems sales (`bsystems_sales`) | **only the leads he owns.** The internal-bucket scope is gone. |
| ByteForce staff who are not the admin | **only the leads he owns** |
| B-Systems agents and partners | only their own (unchanged) |
| Data entry | its one page (unchanged, ADR-051; see §8) |

- **Unassigned means no owner account** (`ownerUserId` null), in any bucket, whatever legacy `salesRepId` card the row still carries. Only the company admin sees it.
- **ByteForce has one staff role and no admin role.** Its admin is the platform admin: an account holding both roles, which today is the founder. SPEC A-8 already lets one account hold both. **A dedicated `byteforce_admin` role could replace this later by changing one table row** (§2), with no caller changing.

### 2. ONE PREDICATE FAMILY: `src/lib/auth/lead-scope.ts`

This is a pure module, with no next-auth and no Prisma. The guards, the services, the pages and the tests all import the same answer, and no screen re-derives it inline.

| Export | What it does |
| --- | --- |
| `COMPANY_ADMIN_ROLES` | the rule as data: the roles an account must hold ALL of. `bsystems: ["bsystems_admin"]`, `byteforce: ["byteforce_staff", "bsystems_admin"]`. It is a table for ADR-073's reason: no company inherits another's admin off the end of a ternary. |
| `isCompanyAdmin(user, company)` | the account holds every role in that row |
| `companyAdminUserWhere(company)` | the same rule as a filter over User rows. It serves the one query that asks the database who a company's admins are: the lead chat's mentionable set. An unknown company gets a filter no row can satisfy. |
| `LeadScope` | two shapes only: `{ kind: "all" }` (the admin) or `{ kind: "own", userId }` (everyone else). The old third shape, sales' internal bucket, collapsed into "own". |
| `leadScopeFor(user, company)` | the scope. It only narrows: whether the screen opens at all is the page or route guard's question, asked first. |
| `scopeOwnerWhere(scope)` | the Prisma fragment: `{ ownerUserId }` for "own", `{}` for "all" |
| `scopeReaches(scope, lead)` | the in-memory twin, for the calendar's per-row full/busy split |

`src/lib/auth/lead-scope.test.ts` checks that the in-memory predicate and the database filter agree for every role subset, in both companies.

**The guards** (`src/lib/auth/guards.ts`):

- **`requireLeadAccess(leadId)`.**
  - **A ByteForce lead** needs `byteforce_staff`. The ByteForce admin reaches any. Anyone else reaches only his own (403 "You can only access your own leads").
  - **A B-Systems lead:** the admin reaches any. Sales, agents and partners reach only their own (403).
  - **A brand this build does not know** is still a 404 (ADR-080).
  - **Its `isAdmin` is now `isCompanyAdmin` for the lead's company, so it is true for the ByteForce admin.** ADR-099 §5 says what that would have opened.
- **`requireCompanyAdmin(company)`**: 403 "Only the admin can hand leads to people". It is the wall for the assign routes (ADR-099) and for the `/reps` endpoints.
- **`requireBrandLeadAccess(brand, leadId)`.** ByteForce's per-lead routes used to stop at the staff check (`requireBrandStaff`). Now there are three steps, in this order:
  1. the namespace's staff roles, before any read;
  2. the lead must belong to this namespace's brand, or it is a 404 (ADR-073's ruling);
  3. `requireLeadAccess`.

  It backs the internal-CRM handler factory (`src/lib/api/internal-crm.ts`: PATCH and stage events) and the ByteForce archive, no-answer and WhatsApp routes (grep at writing time).

### 3. EVERY SURFACE

Every surface reads the scope through the predicates above, never through a copy of them:

- **The boards:** `bsLeadsWhere` / `listBsLeads`, `ownLeadsWhere` and `byteforceBoardWhere`.
- **The Leads pages:** B-Systems' stays the admin's. ByteForce's shows the admin owner cards, and everyone else "My leads" (ADR-099).
- **The lead detail and the call sheet:** anyone else's lead is refused.
- **The To-Do:** `leadScopeWhere`.
- **The calendar:** someone else's meeting is still a busy block, and the viewer's own is shown in full. These are ADR-071's two levels; only the "full" scope narrowed.
- **The daily report:** a lead he worked and that was then handed away still counts on the day he worked it, but can no longer be opened (ADR-081's existing "no longer yours" row). Both companies.
- **The search hop:** `countMatchesIn` runs the target board's own predicate (ADR-085).
- **The dashboards, Won Leads and ByteForce Clients.** Won Leads uses `salesWonLeads`: the wins he owns.
- **Notifications and chat mentions:** `mentionableUsersFor`, through `companyAdminUserWhere` plus the lead's owner.
- **Exports and imports** (§4).

**Writes go through the same guard:** PATCH, stage events, chat, attachments, meetings and proposals. A non-owner gets the 403 or 404 he would have got before this change for any lead outside his scope.

### 4. THE DASHBOARD, EXPORTS, IMPORTS AND CLIENTS

- **The ByteForce dashboard is the ByteForce admin's alone**, like the B-Systems one, because it shows company-wide figures.
  - `reportsFor` (`src/lib/launcher/apps.ts`) lists it only for `isCompanyAdmin(…, "byteforce")`.
  - The page sends every other teammate to his board.
  - So a ByteForce-only teammate's Reports tile now opens his daily report directly, under ADR-090's list-of-one rule.
  - The one-way guard (`one-way.test.ts`) stays green.
- **Exports and imports belong to the company admin, in both companies.**
  - `canExportLeads` (`src/lib/crm/leads-export.ts`) still requires the company and `LEADS_EXPORT_ROLES`, and now also `isCompanyAdmin`. On B-Systems that changes nothing. On ByteForce it narrows `byteforce_staff` to the admin.
  - `canImportLeads` (`src/lib/crm/leads-import.ts`) builds on it.
  - Imported leads still land unassigned, which now means they are the admin's.
- **ByteForce Clients:** the admin sees all. Anyone else sees only the clients of leads he owns. When a non-admin edits a client, `requireLeadAccess` runs on that client's lead (`updateClient` in `internal-crm.ts`).

### 5. UNASSIGNED IS ONE STATE, IN EVERY BUCKET

- **B-Systems' Unassigned filter is now `{ ownerUserId: null }`, in any bucket** (`src/lib/services/bsystems-admin.ts`).
  - ADR-051 §3 defined it as `{ ownerType: "internal", salesRepId: null, ownerUserId: null }`.
  - Now a lead with a legacy rep card but no account is unassigned too. So is an admin- or agent-bucket lead with no owner, for example one whose owner account was deleted (user deletion parks it as `ownerType: "admin"`, `ownerUserId` null, per ADR-049 and ADR-055's review).
- **ByteForce's Unassigned count** is `ownerUserId: null` and not archived (`countUnassigned`, `src/lib/services/sales-reps.ts`).

### 6. CREATION DEFAULTS

| Who adds the lead | Where it lands |
| --- | --- |
| B-Systems admin | the admin bucket, owned by him (unchanged, `bucketFor`) |
| **B-Systems sales** | **the internal bucket, owned by him.** It used to land unowned, which under this rule would have hidden it from the person who typed it in. |
| B-Systems agent or partner | his own bucket, owned by him (unchanged) |
| B-Systems data entry | internal and unowned, with `salesRepId` stripped: the admin's (unchanged, ADR-051) |
| The admin, inside a partner's detail (SPEC §7.4) | the partner bucket. It is owned by the partner's account when one exists, otherwise unowned. A posted `salesRepId` is no longer written. |
| **A ByteForce teammate (not the admin)** | **owned by him.** His form offers no owner choice, and naming anyone else is refused: 403 "Only the admin can choose who owns a lead". |
| **The ByteForce admin** | the Add-lead form's **Owner** picker, listing staff accounts. The default is Unassigned, which is his own queue. A chosen owner is checked by `resolveAssignee` (ADR-099). **If he picks a teammate, the lead also gets an `assigned` history row, and the teammate an `assigned` notification.** |
| An Excel import, in either company | unassigned (unchanged, ADR-088) |

### 7. WHAT THIS DOES TO EARLIER DECISIONS (none is rewritten)

- **ADR-036, ADR-041, ADR-043, ADR-071 §1 and ADR-085** each described their scope by mirroring `requireLeadAccess`'s old shape (the table in the Context). They now mirror the new shape, and the mirroring was always the rule.
- **ADR-047, Consequences:** "internal-bucket views … filter by ownerType". They now filter by `ownerUserId`, so the person whose name ADR-047 put on the lead is now the one who sees it.
- **ADR-051:** "sales own the internal bucket" (Context and Alternatives), and §3's Unassigned definition (§5 above). Its role, its two permissions, its own page and its unowned landing all stand.
- **ADR-067 §10's premise:** "a ByteForce lead has never carried an `ownerUserId`, because `createLead` leaves it null and only `assignLeadOwner` sets it, which is B-Systems-locked". Both halves are now false (§6 above, and ADR-099). §10's fix, the company in every WHERE, is what keeps `closerWonLeads` right now that they are.
- **ADR-083 and ADR-088 §1:** the export and import walls for ByteForce narrow from `byteforce_staff` to the ByteForce admin.
  - ADR-083's test stays an equivalence. An account exports a company exactly when it can open that company's company-wide Leads directory, and on ByteForce that directory is now the admin's alone (`pageReaches` in `leads-export.test.ts`).
  - The ByteForce Leads page still opens for every teammate, as his own list.
- **The ByteForce dashboard is now the ByteForce admin's (§4).** That amends three lines: ADR-090 §5 ("ByteForce-only staff: … the Reports screen: his dashboard and his day"), ADR-091 §1 ("ByteForce staff (`scope: all`)") and ADR-095 §1 (the Reports list's ByteForce dashboard).
- **ADR-038:** its B-Systems rep cards, auto-provisioned from sales account names and matched by exact name, now decide nobody's visibility. ADR-099 §4 says what happens to the cards, and ADR-101 uses the exact-name match once.

### 8. KNOWN GAPS

These are the implementing agent's. The files involved were out of bounds for this change.

- **A backup taken before this deploy restores unowned leads.** `src/lib/services/backup.ts` has no twin of ADR-101's rule. Nothing leaks, because an unowned lead is the admin's alone, but those leads would have to be handed out again.
- **Any `bsystems_admin` can download a backup that holds every ByteForce lead.** Under this rule, a `bsystems_admin` without `byteforce_staff` is not ByteForce's admin.
- **Data entry still sees, on its own page, the leads it typed after they are handed on** (ADR-051 §5's read-only list, marked "Picked up"). This is the one exception to "own leads only".
- **Notifications carry no company**, so an account in both companies sees a ByteForce assignment in both bells.

- Alternatives considered:
  - **Keep sales on the internal bucket and hide only the unowned rows.** Not taken: *"They don't see the entire leads which is unassigned or whatever, just assigning for them"*.
  - **Apply the rule to B-Systems only.** Not taken: **"Both companies now"**.
  - **Add a `byteforce_admin` role now.** Not taken: nothing in the request asked for a role, and the founder already holds both. The table makes it a one-row change later.
  - **An owner filter written on each surface.** Rejected: a copied predicate is how a surface drifts (ADR-085's lesson). One module answers.
  - **Keep the ByteForce dashboard open to every teammate.** Not taken: it shows company-wide figures, which is exactly what a teammate who sees only his own leads is no longer shown anywhere else. Flagged.

- Resolves: one founder request.
  - **No SPEC §11 A-# is resolved.** The ByteForce admin rule rests on **A-8** (one account may hold both roles). ADR-099 amends A-6's default.
  - **Amends SPEC §3.** An "Amended by ADR-098 (assigned leads only)" note was added to SPEC.md §3; the table itself is kept.
  - **Amends** ADR-036, ADR-038, ADR-041, ADR-043, ADR-047, ADR-051, ADR-067 §10's premise, ADR-071 §1, ADR-083, ADR-085, ADR-088 §1, ADR-090 §5, ADR-091 §1 and ADR-095 §1, as §7 describes. None of them is rewritten.
  - **No schema change.** The data half is ADR-101's SQL-only migration.
- Status: Accepted. **Needs founder confirmation (four):**
  1. **ByteForce's admin is any account holding `byteforce_staff` and `bsystems_admin`**, not only the founder. A second account given both roles would see every ByteForce lead.
  2. **When the ByteForce admin adds a lead straight into a teammate's list, the teammate is notified**, and the lead gets an `assigned` history row. This was the implementing agent's default.
  3. **The ByteForce dashboard is admin-only.**
  4. **B-Systems' Unassigned filter covers every bucket** (§5), not only the internal one.

## ADR-099 — 2026-11-08 — BYTEFORCE LEADS ARE OWNED BY STAFF ACCOUNTS: an admin-only assign route, one assignment path for both companies, owner cards instead of rep cards, and the rep card kept only as history (amends ADR-038, ADR-047, ADR-055 and ADR-079; keeps ADR-078; amends SPEC §6.1, §6.3, §7.4 and A-6)

- Context: the founder's answer **"Both companies now"**. ByteForce leads are assigned to staff ACCOUNTS instead of rep cards, he is ByteForce's admin, and every other ByteForce user sees only his own leads. The sentence it answers is *"whenever I assign a lead for a new user, a new sales especially the internal sales, they can see the lead then"*.

  **Before this change, a ByteForce lead had no owner account at all:**
  - `salesRepId` pointed at a SalesRep card, which is a nameplate, not a login. ADR-055: "ByteForce leads have no account ownership at all".
  - Its Leads page was a grid of rep cards with an "Add rep" form (SPEC §6.1).
  - The only moment to choose a rep was creation. ADR-079: "there is no UI anywhere that reassigns a ByteForce lead's rep after creation".
  - `assignLeadOwner` was B-Systems-only, behind `requireBsAdmin` (ADR-047).
  - The ByteForce To-Do had no assign controls (ADR-055, "B-SYSTEMS ONLY", flagged for the founder at the time).

- Decision: **a ByteForce lead's owner is a ByteForce staff account (`Lead.ownerUserId`).** The ByteForce admin hands leads out through the same assignment path B-Systems uses.

### 1. THE ROUTE: `POST /api/byteforce/leads/[id]/assign`

`src/app/api/byteforce/leads/[id]/assign/route.ts` is the twin of `/api/b-systems/leads/[id]/assign`.

- **The ByteForce admin only:** `requireCompanyAdmin("byteforce")`, so anyone else gets a 403. Handing a lead to someone is a management act, so the wall is the admin guard, not `requireLeadAccess`. A teammate can never push his lead onto a colleague, nor pull one to himself (ADR-047's reason).
- **The body is `{ userId }`** (Zod). **The response is `{ ok, ownerUserId, ownerType }`.**
- **The brand is the route.** `assignLeadOwner(…, "byteforce")`:
  - 404s a B-Systems id sent through this door;
  - refuses an archived lead ("Unarchive this lead first", ADR-043);
  - refuses an invalid target (§2).

### 2. ONE ASSIGNMENT PATH, BOTH COMPANIES (`src/lib/services/leads.ts`)

| Function | What it does |
| --- | --- |
| `resolveAssignee(brand, userId, client?)` | Refuses a target that cannot own a lead of this company: 404 if there is no such user; 400 if he is deactivated or still awaiting approval. **ByteForce:** the target must hold `byteforce_staff`, and the admin is included ("Take it"). The lead keeps its own `ownerType`, because ByteForce has no buckets to move between. **B-Systems:** unchanged. An admin comes first and gets `admin`; otherwise `ownerTypeForRole` gives agent, partner or internal; otherwise 400. It takes a transaction client, so ADR-100 can re-check the target inside its own transaction. |
| `writeOwnerChange(tx, lead, target, actor, note)` | Runs inside the caller's transaction. If the lead already sits with the target, it does nothing. Otherwise it writes `ownerUserId` and `ownerType`, an ActivityLog row (`update` / `assigned`), and a notification to the new owner (`assigned`, deep-linked by `leadId`). **There is no notification when the admin assigns himself** (ADR-055's rule). The message reads "… made you the owner of …", or, for ADR-100's hand-over, "… handed you the follow-up on … — you are now its owner." |
| `assignLeadOwner(leadId, userId, actor, brand = "bsystems")` | Backs the Assign button and "Take it". It runs `getLead(brand)`, `assertNotArchived` and `resolveAssignee`, then one transaction with `writeOwnerChange` and the `lead_assign` undo entry. The undo's inverse is exactly the two ownership columns (ADR-047). |

**The screens offer exactly the sets `resolveAssignee` accepts:**
- **ByteForce:** `listByteforceOwners()` (`src/lib/services/users.ts`): active, approved `byteforce_staff` accounts, the admin included.
- **B-Systems:** `listAssignableOwners()`, unchanged.

### 3. THE SCREENS

- **The ByteForce Leads page** (`src/components/internal/pages.tsx`):
  - **The admin** sees one **owner card per staff account**, with its lead count, plus the **Unassigned** card.
  - **A teammate** sees **"My leads"**, his own list, with the note "The leads assigned to you. The admin hands out the rest."
  - **With no staff accounts yet**, the page says to create them in the Users app.
- **The owner pages keep their address**, `/b-systems/leads/rep/[repId]?company=byteforce`, so every link still opens.
  - `repId` is now an owner account's id, or the literal `unassigned`.
  - A teammate who opens anyone else's id, or `unassigned`, is sent back to his Leads page, which is his own list. The page body 404s the same case.
  - The route is still the only door to the ByteForce archive and the Unassigned bucket (ADR-043).
- **"Add rep" is gone**, because accounts are made in the Users app (ADR-102). `POST /api/byteforce/reps` and `POST /api/b-systems/reps` now use `requireCompanyAdmin`; before, every staff member could call them.
- **The lead detail shows Owner** where it showed the assigned rep, with **Assign** for the admin.
- **To-Do rows carry Assign and Take it for the admin**, as B-Systems' do (ADR-055).
- **Add lead:** the admin gets the Owner picker (ADR-098 §6). On the owner pages, the old fixed rep becomes a fixed `ownerUserId`. The picker and the fixed owner are mutually exclusive by construction, as in ADR-079 §2.
- **The Unassigned card now reads plain "Unassigned"** (`common.unassigned`), not "Unassigned (Partner leads)". This is the docs-keeper's reading of `pages.tsx` at writing time. Flagged below, because ADR-088 left that rename to the founder.

### 4. THE REP CARD BECOMES HISTORY

- **`SalesRep` cards and `Lead.salesRepId` no longer decide who sees or owns a lead**, in either company.
  - The column, the table and the cards' history display stay.
  - No screen writes `salesRepId` any more (grep of `src/components` at writing time).
- **The partner add-lead "Assign to rep" select is removed**, and `/api/b-systems/partners/[id]/leads` drops a posted `salesRepId`.
- **The export already had an Owner column** (ADR-083, `owner`). **"Sales rep" is kept beside it, as history.** No test or import template depends on it, so it can go if he prefers.
- **Noted, not changed** (the docs-keeper's grep at writing time, not in the agent's report):
  - **The API schemas still accept a `salesRepId`.** `createLeadSchema` (A-6's optional field) does, on the ByteForce create route and the B-Systems admin/sales create route, and so does `updateLeadSchema` on PATCH. An API caller could still set one, and it would decide nothing.
  - **ADR-038's read-side provisioning still mints B-Systems `SalesRep` rows.** `listBsOwnerReps()` runs when the admin or a sales user opens the B-Systems board or a lead page (`BsCrmBoardBody.tsx`, `BsLeadDetailBody.tsx`). Its roster goes to stage forms that no longer read it (ADR-096 §5). So "rep cards are no longer written" holds for `Lead.salesRepId`, not for the SalesRep table.

### 5. PROPOSAL EDIT ON BYTEFORCE STAYS REFUSED (ADR-078)

- ADR-078 opened proposal edit to `access.isAdmin`, and noted that this meant **"nobody on ByteForce, which has no admin role at all"**.
- `requireLeadAccess` now reports `isAdmin` for the ByteForce admin (ADR-098 §2). Inheriting the flag would have opened the edit to him without anyone asking for it. spec-guardian caught this.
- `src/app/api/byteforce/proposals/[id]/route.ts` still runs `requireLeadAccess` first, and then refuses everyone: 403 "Only the admin can edit a proposal".
- The B-Systems twin is unchanged. Widening the ByteForce edit is his call (flagged).

### 6. WHAT THIS DOES TO EARLIER DECISIONS (none is rewritten)

- **ADR-047:** assignment was B-Systems-only, behind `requireBsAdmin`. It now runs in both companies, behind each company's admin. Its "admins are deliberately not offered" still holds for B-Systems' roster. ByteForce's roster includes the admin, which makes "Take it" a roster choice there.
- **ADR-055:** "B-SYSTEMS ONLY. The ByteForce To-Do gets no controls", flagged for the founder at the time. **"Both companies now" answers it.** ByteForce To-Do rows carry Assign and Take it for the ByteForce admin, and assigning yourself still sends no notification.
- **ADR-079:** the board's rep picker becomes the admin's Owner picker.
  - Its reason 1 (no UI reassigns a ByteForce lead) is overtaken by §1.
  - Its reason 2 (the "Unassigned (Partner leads)" heading) is overtaken by the card's new label (§3).
- **ADR-038:** its cards decide nothing, and its provisioning still runs (§4).
- **ADR-078:** kept. The refusal is now stated in the route rather than inherited (§5).
- **SPEC §6.1** (a grid of sales rep cards, reps added without limit) and **§6.3** (cards display the assigned rep): an "Amended by ADR-098/ADR-099" note was added at the §6 intro.
- **SPEC §7.4** and **A-6** ("Optional assign-to-rep at creation; else 'Unassigned (Partner leads)' bucket"): a note was added under §7.4.

- Alternatives considered:
  - **Keep the rep cards and link each one to an account** (ADR-038's deferred `userId` column). Not taken: it needs a schema change, and the founder asked for accounts.
  - **Let a teammate assign his own leads.** Rejected, as in ADR-047: assigning is a management act.
  - **Open ByteForce proposal edit to the new admin.** Not taken: nothing asked for it, and ADR-078 left it to him.
  - **Drop the export's "Sales rep" column.** Not taken: it is history, and dropping it is his call.
  - **Move the owner pages to a new path.** Not taken: the old address keeps every link, nav test and e2e working.

- Resolves: the founder's answer "Both companies now".
  - **Amends A-6's default** ("Optional assign-to-rep at creation; else 'Unassigned (Partner leads)' bucket"). There is no assign-to-rep any more, ownership is an account, and Unassigned means no owner account. Flagged.
  - **Answers ADR-055's open flag.** Overtakes ADR-088's item 1 (the card's name). Keeps ADR-078's item 1 open, restated below.
  - **No schema change.**
- Status: Accepted. **Needs founder confirmation (four):**
  1. **ByteForce proposal edit stays refused for everyone**, the ByteForce admin included (ADR-078's "nobody on ByteForce").
  2. **The export keeps "Sales rep" as history** beside Owner. No test or template depends on it.
  3. **No screen writes rep cards any more, and partner-sourced leads have no "Assign to rep".** This amends SPEC A-6.
  4. **The ByteForce Unassigned card now reads "Unassigned"** instead of "Unassigned (Partner leads)". This overtakes ADR-088's item 1, which left the rename to him. It is the docs-keeper's finding from the code, not on the agent's list.

## ADR-100 — 2026-11-08 — "HAND THIS FOLLOW-UP TO": the company admin hands the lead over as he records a follow-up, in one transaction, and the undo gives it back (amends ADR-082 §4; extends ADR-045 and ADR-047)

- Context: the founder, verbatim: *"And also when I log a follow-up, I should be able to assign it to somebody so the have that follow-up in their follow-up column. Even if they are not assigned the lead from the first or from the beginning, I can like redirect the lead for them for follow-up. Through the system."* Asked what assigning a follow-up should mean, he chose **"The lead moves to them"**:
  - the person becomes the lead's owner;
  - it appears in their Following Up column and their To-Do;
  - they are notified;
  - there is one owner at a time.

- Decision: **the company admin's follow-up forms get an optional "Hand this follow-up to" select.** Submitting with a name records the follow-up and makes that person the lead's owner, in one transaction.

### 1. THE CONTROL

- **`src/components/shared/AssignToField.tsx`**, with its strings in `src/lib/i18n/dict/owners.ts`:
  - the label **"Hand this follow-up to"** / «سلّم هذه المتابعة إلى»;
  - the default **"Keep the current owner"** / «إبقاء المالك الحالي»;
  - the hint *"The lead moves to them: it becomes theirs, sits in their Following Up column and To-Do, and they are notified."*

  The label points at the select (`htmlFor`), and the hint is tied to it by `aria-describedby`. TESTING Run 108 says why.
- **It is rendered only for the company admin**, in both boards' drop windows and on both lead pages.
- **The options come from `followUpAssignees`** (`src/lib/services/assignees.ts`):
  - **B-Systems:** the admin himself ("{name} (me)"), then `listAssignableOwners`: the active, approved agents, partners and internal sales, each labelled with role and company.
  - **ByteForce:** `listByteforceOwners`: every active, approved staff account, the admin among them.

  These are exactly the sets `resolveAssignee` accepts (ADR-099 §2), so the select never offers a name the server would refuse.

### 2. WHICH MOVES CAN CARRY IT

Any move whose engine demand is the follow-up group (`result.requiredGroup.group === "follow_up"`):

- a move into Following Up;
- **Log another follow-up**, the same-stage action (ADR-046);
- the negotiation's **response date** (ADR-068);
- a **meeting outcome back to Following Up**;
- a proposal marked **Sent**, which returns the card to Following Up automatically.

Any other move that carries an assignee gets a 400, "Only a follow-up can be handed to someone". No transition row changed (SPEC §10).

### 3. THE WALL, ON THE SERVER

- **`leadEventSchema` gains an optional `assignTo`.**
- **Both event routes refuse it from anyone but the company admin**, with a 403 "Only the admin can hand a follow-up to someone". These are the B-Systems `/api/b-systems/leads/[id]/event` and the internal-CRM factory's `applyLeadEvent`, and both use `isAdmin` from `requireLeadAccess`.
- **The service checks again** (`applyLeadEvent`'s `canHandOver`), so no future caller can skip the wall.
- **The assignee is checked twice:** by `resolveAssignee` before the transaction, and again inside it, in case the account was deactivated between the two reads.

### 4. ONE TRANSACTION

- **The follow-up, the stage move and the new owner commit together, or not at all.** `writeOwnerChange(…, "follow_up")` writes three things:
  - the two ownership columns;
  - an `assigned` history row;
  - the new owner's notification: *"{admin} handed you the follow-up on "{lead}" ({company}) — you are now its owner."*
- **The owner before the hand-over is read inside the same transaction**, beside the existing stage check (a 409 if the lead has just moved).
- **The previous owner loses the lead**, unless he is the admin, who sees everything anyway. There is one owner at a time.
- **"Keep the current owner" writes no hand-over at all**, and a hand-over to the current owner does nothing. Both are pinned by `assigned-only.integration.test.ts`.
- **No schema change, and nothing new is stored on FollowUp.** The `assigned` ActivityLog row records the hand-over.

### 5. UNDO GIVES THE LEAD BACK

- **The follow-up's `lead_event` undo snapshot gains an optional `owner`** (`ownerUserId`, `ownerType`), and only when the lead changed hands. Every other entry is byte-identical to before.
- **`src/lib/services/undo.ts` restores it with the rest:** one action, one inverse.
- **The notification already sent stays** in the assignee's bell.
- Pinned by the integration test "B-Systems: the admin hands a follow-up to Omar — same transaction, he sees it; undo gives it back".

### 6. WHAT THIS DOES TO EARLIER DECISIONS (none is rewritten)

- **ADR-082 §4**: "The Owner select is removed from the follow-up form" and "ONLY THE INPUT GOES".
  - **The new select is not that field coming back.** ADR-082's Owner set `FollowUp.ownerSalesRepId` / `ownerPortalRepId`, a label on the follow-up record. The new one moves the LEAD's owner, is the company admin's only, and writes nothing to FollowUp.
  - **`FollowUp.ownerSalesRepId` / `ownerPortalRepId` stay stored but unused, as ADR-082 left them.** `followUpSchema` still accepts both, and the forms send neither. ADR-082's item 6 (the inherited columns) is unchanged.
- **ADR-047:** "Letting the lead's own owner reassign it — rejected" still holds. Only the company admin hands a lead over.
- **ADR-045:** the `lead_event` inverse grows one optional field, under the same allowlist and the same author rule.
- **ADR-055:** when the admin hands a follow-up to himself, no notification is sent.

- Alternatives considered:
  - **Assign the follow-up only, and leave the lead with its owner.** Not taken: he chose **"The lead moves to them"**, and an assignee who cannot open the lead could not work the follow-up.
  - **Store the assignee on FollowUp.** Not taken: it needs a schema change, and the history row already records the hand-over.
  - **Make the hand-over non-undoable and retire the pending undo.** Not taken: undoing the follow-up while leaving the lead with someone else would be half an inverse. Flagged.
  - **Offer it only on the move into Following Up.** Not taken: every move that records a follow-up is the same act to him. Flagged.
  - **Let sales hand on their own follow-ups.** Rejected: handing on is a management act (ADR-047).

- Resolves: one founder request and his answer "The lead moves to them". **No SPEC §11 A-#.** Amends ADR-082 §4 as described above. No schema change and no engine change.
- Status: Accepted. **Needs founder confirmation (two):**
  1. **Undoing a follow-up that handed a lead over also gives the lead back** (pinned by a test). The notification already sent stays.
  2. **The hand-over is offered on every move that records a follow-up:** into Following Up, Log another follow-up, the negotiation response date, a meeting outcome back to Following Up, and a proposal marked Sent. **The server also accepts any active B-Systems admin as the target**, though the select offers only the admin himself.

## ADR-101 — 2026-11-08 — THE OWNERSHIP BACKFILL: a one-time, SQL-only data migration that hands each plainly-owned lead to its person and leaves the rest unassigned (follows ADR-080's precedent)

- Context: under ADR-098, a non-admin sees only the leads he owns.
  - Until now, a B-Systems sales user saw the whole internal bucket, and a ByteForce teammate saw every ByteForce lead, so neither ever needed to own one.
  - **So on the morning this deploys, every one of them would open an empty board.**
  - Asked about the leads a sales user added that nobody owns, the founder said **"Give them to whoever added them"**. Asked about ByteForce, he said **"Both companies now"**.

- Decision: **`prisma/migrations/20261108120000_assigned_leads_only/migration.sql`.**
  - It changes data only: no table, column or index.
  - It runs two statements inside `BEGIN; … COMMIT;`, one per company.
  - **It only ever touches rows with `"ownerUserId" IS NULL`.** A lead that already has an owner is never re-decided.

### 1. WHY A MIGRATION (ADR-080 §4's precedent)

The production launcher runs `prisma migrate deploy` at boot, and never a seed or a script (`scripts/start.mjs`). So a migration is the only thing that runs by itself on the live database, exactly once and in order, before the new code serves a request. The file's header comment says so.

### 2. THE RULE

**B-Systems** (`brand = 'bsystems'`, `ownerType = 'internal'`, no owner):
1. **If the lead's rep card name (`SalesRep.name`) exactly equals the name of exactly one active, approved account holding `bsystems_sales`**, that account owns it. The match is exact because B-Systems cards were minted from those very account names (ADR-038).
2. **Otherwise, if the creator (`createdByUserId`) is an active, approved `bsystems_sales` account and not a `bsystems_admin`**, the creator owns it ("give them to whoever added them").
3. **Otherwise nothing changes:** the lead stays unassigned, and the admin's.

**ByteForce** (`brand = 'byteforce'`, no owner, any `ownerType`). Here "staff" means active, approved `byteforce_staff` accounts that are **not** `bsystems_admin`, so the founder never becomes an owner by this rule.
1. **If the card's name matches exactly one staff account**, that account owns it. The match ignores case and surrounding whitespace (`lower(regexp_replace(name, '^\s+|\s+$', '', 'g'))`), because ByteForce cards were typed by hand.
2. **Otherwise, if the creator is a staff account**, the creator owns it.
3. **Otherwise the lead stays unassigned**, and the ByteForce admin hands it out.

**For both companies:**
- **An ambiguous card never guesses.** When two accounts share the name, `HAVING COUNT(*) = 1` fails, and the lead falls to the creator rule, then to unassigned.
- **Archived leads follow the same rule.** This is about ownership, not about whether the archive is visible.
- **`ownerType` and `salesRepId` are untouched.** B-Systems' `ownerType` stays `internal`, and the card stays on the row as history.

### 3. HISTORY

**Every lead it hands over gets one ActivityLog row:**
- `entityType` `'lead'`, `action` `'update'`, `trigger` `'backfill_owner'`;
- `actorLabel` `'System'`, `actorId` null;
- `createdAt` = the moment the migration runs.

**The History panel shows it with its own pill:** "Owner set when leads became assigned-only" / «عُيّن المالك عند قصر العملاء على المُسندين» (`dict/owners.ts`).

**The row id is derived:** `'backfill_owner_' || md5(lead id)`.
- `ActivityLog.id`'s cuid default lives in the Prisma client, not in the database, so a SQL insert must supply its own id.
- With `ON CONFLICT (id) DO NOTHING`, a second run cannot write a second row.

### 4. `updatedAt` IS DELIBERATELY NOT BUMPED

- **Prisma's `@updatedAt` is client-side, so raw SQL leaves it alone** (ADR-057 met this first). Here that is the wanted outcome: the boards order by `updatedAt`, and bumping it would reshuffle every board on deploy morning for a change no person made.
- **The unchanged fingerprint puts no pending undo at risk.** The only inverse that writes the owner columns (`lead_assign`) belongs to leads that already have an owner, and this migration never touches those.

### 5. IDEMPOTENT

Every plan and every `UPDATE` is gated on `"ownerUserId" IS NULL`, and the log insert cannot duplicate. A second run changes nothing.

### 6. THE PROOF: `src/lib/services/assigned-leads-backfill.integration.test.ts`

- **It executes the migration file's own text**, read from disk and never copied, through a plain `pg` client. Its BEGIN/COMMIT, its comments and both its statements run exactly as `migrate deploy` runs them.
- **Its fixtures cover every branch, in both companies:**
  - a matched card, an ambiguous card name and an unmatched card;
  - a sales creator, an admin creator, a pending creator and an inactive one;
  - an already-owned lead, an admin-bucket lead with no owner, and a ByteForce card that names the admin;
  - archived leads.
- **It asserts four things:**
  - exactly which rows changed, with every other row identical;
  - the history row each change writes;
  - an untouched `updatedAt`;
  - that a second run changes nothing.
- **A second case:** a lead created after a first run is decided by a second run, and only that lead is.

### 7. KNOWN GAPS (stated, not discovered)

- **Restoring a backup taken before this deploy brings back the old unowned leads.**
  - `src/lib/services/backup.ts` has no twin of this rule, because it was out of bounds for this change.
  - Earlier data migrations do have twins inside `importBackup`: ADR-057/059's stage normalisation, ADR-063's `dueTimeSet`, and ADR-064's `backfillNoAnswerCount` ("the RESTORE path needs the migration's twin").
  - Nothing leaks, because an unowned lead is the admin's alone, but those leads would need handing out again.
  - The file's statements are gated and idempotent, so they could in principle be re-run by hand after such a restore.
- **The B-Systems card match does not exclude sales accounts that are also admins.**
  - It follows the brief literally. The creator branch does exclude admins.
  - It is harmless: such a lead lands in that admin's own list, and he sees every lead anyway.
  - It does mean that lead no longer shows under B-Systems' Unassigned filter.

- Alternatives considered:
  - **A one-off script.** Rejected, for ADR-080 §4's reason: "somebody will remember" is not a deploy step.
  - **Give every unowned lead to its creator, whoever he is.** Not taken: an admin or data-entry creator would then "own" leads that were meant to be handed out (ADR-051: data entry owns nothing).
  - **A fuzzy name match.** Not taken: a wrong guess hands a customer to the wrong person. When two names are equal, it never guesses.
  - **Bump `updatedAt`.** Rejected (§4).
  - **Leave everything unassigned for the admin.** Not taken: he said "Give them to whoever added them", and the boards would be empty on deploy morning.

- Resolves: the founder's answer "Give them to whoever added them". **No SPEC §11 A-#.**
  - It follows ADR-080 §4: it is a migration because only a migration runs by itself on the live database.
  - It follows the house shape for data migrations (ADR-057, ADR-064): idempotent, guarded, and proved by execution.
  - **No schema change.** `prisma/schema.prisma` is untouched by this work.
- Status: Accepted. **Needs founder confirmation (one):**
  1. **The B-Systems card match does not exclude sales accounts that are also admins** (§7). It is harmless, and it follows the brief literally.

## ADR-102 — 2026-11-08 — THE USERS APP: its own launcher tile after Partners & Agents, the same admin-only page with its own header, and no Users item in the B-Systems CRM menu (amends ADR-095 §1 and ADR-090 §4/§5)

- Context: the founder, verbatim: *"Also the apps whenever I open the home page should use or have individual users tab not put the users inside B-System CRM, just separate it entirely into like an app or an icon in the home page."* ADR-095 §1 had put **Users** last in the B-Systems CRM admin menu (CRM, Leads, Calendar, Won Leads, Statements, Users).

- Decision: **Users becomes its own launcher app**, built the way Partners & Agents is.

### 1. THE TILE

- **Tile 8, "Users"**, in `launcherTilesFor` (`src/lib/launcher/apps.ts`): `id: "users"`, opening `USERS_PATH` (`/b-systems/users`) with `?company=bsystems`, `palette: "neutral"`.
- **It is shown when the account holds `bsystems_admin`.** That is the same wall as the Partners & Agents tile and as the page's own guard, so the launcher never offers a door that bounces. It sits **last, after Partners & Agents**.
- **Its icon is a people-plus-badge glyph** in the launcher's neutral family (`AppIcon.tsx`, `launcher.css` tokens). brand-auditor's findings were fixed: the faint background figures in the icon, and the tab title and eyebrow.

### 2. ITS OWN MENU CONTEXT

- **`src/lib/crm/nav.ts`:** `CrmAppContext` gains `"users"`, and `crmAppContextFor("/b-systems/users")` returns it.
- **The header names the app "Users"**, from the tile's own label, so the two cannot drift apart (the mechanism ADR-095 §1 set up). There is **no menu**, because the app is one page.
- **Users is removed from `BSYSTEMS_NAV.bsystems_admin`.** That menu is now **CRM, Leads, Calendar, Won Leads, Statements**, and its code comment points to the new home.
- **The page itself is unchanged:** `/b-systems/users`, behind `requireCompanySection("bsystems")` plus the admin bounce.

### 3. WHAT THIS DOES TO EARLIER DECISIONS (none is rewritten)

- **ADR-095 §1:** the "B-Systems CRM, admin" row loses Users, and the launcher row gains a tile.
  - The one-way guard (`one-way.test.ts`) still holds: Users has exactly one way in, its tile.
  - The nav, launcher and one-way tests and the e2e were updated.
- **ADR-090 §4 and §5** (the tile table and the tile counts), read off `apps.ts` at writing time:
  - the founder now has **8** tiles;
  - a B-Systems admin blocked from Accounting has **6**;
  - a B-Systems admin blocked from both modules has **5**.

  Separately, under ADR-098, a ByteForce-only teammate's Reports tile now opens his daily report directly.
- **SPEC §7.1:** its ADR-095 note lists Users in the admin menu. An "Amended by ADR-102 (the Users app)" note now follows it.

- Alternatives considered:
  - **Keep Users in the CRM menu as well.** Rejected: that is two ways to one page, which ADR-095 forbids, and he asked to "separate it entirely".
  - **A Users item inside Partners & Agents.** Not taken: he asked for "an app or an icon in the home page".
  - **A new address.** Not taken: the page, its guard and every test keep `/b-systems/users`.

- Resolves: one founder request. **No SPEC §11 A-#.** Amends ADR-095 §1 and ADR-090 §4/§5. **No migration, no schema change, no permission change.**
- Status: Accepted. **Needs founder confirmation:** none.

## ADR-103 — 2026-11-14 — THE USERS APP FOR EVERY ACCOUNT: its own page at /users outside every CRM, "All users" for the B-Systems admin and "My account" for everybody, Profile folded into it, and the old addresses redirected at the edge (amends ADR-102, ADR-090 §4/§5, ADR-095 and ADR-051's tile; resolves A-10's phone question)

- Context: the founder, verbatim (2026-11-14): *"Also make sure that in the main page the welcome page there is a dedicated icon for the users. The users currently for the entire systems are sitting inside the bsystems CRM. Separate it, just put the users, every single type of users, put it in a different app, or let's say an icon in the desktop page, and then for the admin he of course can change all the users and all of that. If it's for a normal user, he can click on it to change his information too, so he can change his name, he can change his password and all of that."*
  - ADR-102 (2026-11-08) had made Users a launcher tile, but for the B-Systems admin only, and its page stayed at `/b-systems/users` inside the B-Systems CRM shell (that shell's header and mark around it). That build is pushed but has never reached production (the host has not deployed since 2026-11-08 — PROGRESS), so the founder still sees Users in the B-Systems CRM menu.
  - Editing your own details existed only for agents and partners (`/b-systems/profile`, V2 §8 / SPEC §8.4), with a password change and, for agents, the profile basics. Nobody else could change his own name or password; only the admin could, from Users.
- Decision: **one Users app, for every account, outside every CRM.**

### 1. THE PAGE — `/users`, beside the launcher

- **`src/app/(home)/users/page.tsx`**, in the brand-neutral `(home)` group with `/apps`: the launcher's own bar (`LauncherChrome`), its glass ground, the "All apps" link back and the app icon in the head. No CRM header, no CRM menu, no company on the address (`USERS_PATH = "/users"`).
- **The wall is the launcher's** (`requireLauncherUser`): any live, approved account. An account with no role at all is sent where the launcher sends it (`landingFor`).
- **Two views, chosen by the LIVE roles, never by the address:**
  - **the B-Systems admin** — "All users" by default (the existing table, now `src/components/users/AllUsersBody.tsx`: every account of every type, both companies; add, edit identity, roles and module flags, remove, delete, impersonate), and "My account" at `?tab=me`. The two tabs are links on the page (same-page controls, one-way.test.ts).
  - **everybody else** — "My account", and only that: `?tab=` means nothing for him, so no address shows him the table. The writes the table makes are `requireBsAdmin` on the server either way.
- **The tile**: tile 8, "Users", shown to **every account that holds a role**, last, neutral palette, opening `/users`. Its label is the founder's word for it for everybody; the page's heading says "Users" for the admin and "My account" for everyone else.

### 2. MY ACCOUNT — what a person may change about himself

`src/lib/services/my-account.ts`, behind `PATCH /api/me`, `POST /api/me/password` and `POST /api/me/cv`. The id is always the session's (there is none in the address or the body that counts):

| Field | Who | Rule |
|---|---|---|
| Name | everyone but agents and partners | 1–200 characters, trimmed |
| First name, last name, address, speciality | agents (the `bsystems_agent` role AND his profile) | the profile he signed up with; his account name is `first + last` |
| Name | partner accounts (the `bsystems_partner` role AND the company's login) | **read-only**: it is the partner company's name, which the admin keeps ("ask the admin to change it") |
| Email, phone | everyone | the sign-in identifiers. **At least one must remain**; each must be free (409 otherwise) and valid; an **agent who has a phone keeps it** (ADR-016); **nobody takes one of the healer's addresses** (§6) |
| Password | everyone | the current one is required and the new one must differ (8–200); `passwordPlain` follows (the founder's standing rule that the admin sees every password) |
| CV | agents | replaced, never removed (unchanged service, new route) |

- **Never** roles, module flags, `active` or the approval status: the schema has no such keys and zod drops whatever it was not told about (my-account.integration.test sends them and proves nothing moves).
- **The pinned admin** (`admin@byteforce.com`, bootstrap.ts) may rename himself, but **his email and his password are refused** with the reason: the healer finds him by that email (a new one would make the next sign-in create a second admin) and re-asserts `ADMIN_PASSWORD` on every sign-in (a change here would be silently undone). The page shows both as locked, with the hint.
- A field that is not this person's to send (an address from a sales rep, a name from an agent) is **refused, not ignored**, so a form can never believe it saved something it did not.
- Every save is on the record: `ActivityLog` `entityType "user"`, triggers `account_edit` and `password_changed`, actor the person.

### 3. PROFILE IS FOLDED IN, AND THE OLD ADDRESSES LAND

- **Profile left the agent and partner menus** of the B-Systems CRM (`src/lib/crm/nav.ts`): editing yourself is My account, behind the Users tile, and a menu item as well would be a second way to the same thing (ADR-095).
- **The two shell pages are deleted** (`/b-systems/users`, `/b-systems/profile`), with their routes `/api/b-systems/profile`, `/profile/password`, `/profile/cv` and `components/portal/profileForms.tsx`. The profile-edit and password functions left `portal-reps.ts` for `my-account.ts`; sign-up and the CV stay.
- **The old addresses redirect at the edge** (`movedOutOfShellPath` in `src/lib/crm/legacy-routes.ts`, called by `src/proxy.ts` before the sign-in check, like the ByteForce map): `/b-systems/users` → `/users`, `/b-systems/profile` → `/users?tab=me`, 307, the query dropped (`?company=` means nothing outside the CRM). Not a redirect PAGE left in the shell: a page there would be a screen with no door and nothing to render, which the one-way-in and page-guard sweeps exist to refuse.
- `CrmAppContext` loses `"users"`: no address of the shell is the Users app any more.
- A failed impersonation returns to `/users?error=impersonation`, which now says so.

### 4. WHAT THIS DOES TO EARLIER DECISIONS (none is rewritten)

- **ADR-102:** the tile is everyone's, not the admin's alone; the page left `/b-systems/users` and the shell's header for `/users` and the launcher's bar.
- **ADR-090 §4/§5 (tile counts):** every account gains one tile — a sales rep, an agent, a partner and a ByteForce teammate have 4, data entry has 2 (its entry page and Users; **ADR-051**'s "one tile" becomes two), the founder still 8.
- **ADR-095:** the agent and partner menus are **CRM | Calendar | Won Leads | Payments**.
- **SPEC §8.4 and A-10:** the profile's editing lives in My account, for every account, and the phone can change (below).
- SPEC §7.1 and §8.4 carry an "Amended by ADR-103" note.

### 5. ITS BRAND SCOPE

- **`/users` is the platform's, not one company's**: it wears the launcher's neutral scope (`data-brand="neutral"`, the `(home)` group), so an agent's or partner's My account — the B-Systems-branded Profile until now — reads as the platform, like the launcher it sits beside. Every other page of Apps B and C still reads as B-Systems. SPEC §4.4 carries an "Amended by ADR-103" note.
- **Glass frame, solid data (ADR-092):** the bar, the head and the tabs stand on the glass ground; the table and the account cards are solid design-system cards. The admin's impersonation footnote sits INSIDE the table's card (`panel-hint`), and the selected tab is the house's solid primary pill (the To-Do's company tabs), both from the brand audit of this change.

### 6. FROM THE PRE-PUSH REVIEWS (applied before the push)

- **spec-guardian found a latent escalation, closed on every path.** My account let anyone take an unused email, and the healer RENAMES the account on its legacy address (`admin@b-systems.example`) into the main admin — name, pinned password, both roles — the first time `admin@byteforce.com` is missing at a sign-in; roles are re-read per request, so that session would become the admin's at once. Reachable only after the main admin's email moves, which the admin's own editor allowed. Now:
  - `RESERVED_ADMIN_EMAILS` / `isReservedAdminEmail` (`services/bootstrap.ts`, one source): every administrator's email and its legacy address;
  - refused (409) by **My account, the admin's Add user and the admin's editor** (`users.ts` `createUser` / `updateUser`);
  - the pinned admin's **own** email is refused in the editor too (400), and its field is locked with the hint, as in My account.
- **Agent and partner mean the role AND the record** (`kindOf`): an agent the admin made in Users has no profile and edits a plain name; a former agent with a leftover profile is a person, with no CV form. The phone rule is "an agent who HAS a phone keeps it", so an email-only agent made by the admin can still save.
- **ADR-016(c)'s "staff ⇒ email" is not enforced**, as the V2 Users screen never enforced it; recorded in ARCHITECTURE.md §7.
- **While the admin acts as someone**, My account's History rows read "<person> (via <admin>)", the chat's rule.
- **Tests added:** the reserved set on all three paths, the two agent edge cases and the impersonation label (my-account.integration.test), and the shared roster against `resolveAssignee` (assign-roster.integration.test, ADR-104).
- **brand-auditor:** the admin's impersonation footnote moved into the table's card, the selected tab became the house's solid pill, and Arabic table heads, labels, badges and modal eyebrows set solid in the body face. Its info finding — the light neutral focus ring under 3:1, older than this change — is **BUG-034**, open.

- Alternatives considered:
  - **Keep the tile admin-only and Profile in the CRM menu.** Rejected: the founder asked for one users icon that a normal user also opens "to change his information".
  - **Two tiles, "Users" for the admin and "My account" for everyone.** Rejected: he asked for "a dedicated icon for the users", one, for every type of user.
  - **Let a person edit himself through the admin's editor.** Rejected: that editor sets roles and module flags and needs no current password.
  - **Leave redirect pages at the old addresses.** Rejected for the sweep reason in §3.
  - **Let the pinned admin change his email or password here.** Rejected: the healer would undo or duplicate it.
- Resolves: **A-10** — its "phone change = ADR": the phone may change, for agents too, and an agent may not remove it (it is how he signs in). The rest of A-10 (basics editable, CV replaceable, password change) is kept and now holds for every account.
- Status: Accepted. **Needs founder confirmation:** (1) the tile is labelled "Users" for everybody (the page says "My account" to a non-admin); (2) a person can change his own sign-in email with no confirmation email (there is no mail sending in the product); (3) a partner account's name stays the company's and only the admin changes it; (4) the current password is shown as typed, kept from the Profile form's founder rule.

## ADR-104 — 2026-11-14 — ASSIGN ON EVERY ROW: the company admin's Leads lists in both companies carry the lead page's own "Assign owner", built from one shared roster (extends ADR-099 and the To-Do's assign; ADR-098 unchanged)

- Context: the founder, verbatim (2026-11-14): *"the sales rep in byteforce or bsystems just sees the assigned leads for him … the admin has a click or option for each lead to assign it or to change the assignee of that lead … every sales Rep just sees the assigned lead for him if he adds any leads it will be automatically assigned by him … But if it's unassigned he cannot see it … then if the admin want to show them one of these [un]assigned leads just assign it to them."*
  - The visibility half is **ADR-098, unchanged**: built, tested and pushed on 2026-11-08, and not yet live only because the host has not deployed (PROGRESS). This message restates it exactly; nothing in it differs from what ADR-098 does.
  - The "Assign owner" control existed on each lead's own page (both companies, ADR-099) and on every To-Do row, but not on the lists where the admin sees his leads in bulk.
- Decision:
  1. **B-Systems Leads** (the admin's flat table, `BsLeadsBody`): the Owner cell of every row carries "Assign owner" (compact), beside the owner chip. The page builds the roster once, for the admin it already is (non-admins are bounced before it).
  2. **ByteForce Leads** — each owner's list and Unassigned (`OwnerLeadsBody`): an **Owner** column with "Assign owner" on every row, **for the admin only**; a teammate's own list ("My leads") has none.
  3. **Not on the archive** (as on the lead page: an archived lead is handed out after it is unarchived), and **not on the boards**, whose cards are drag targets — the lead page, the To-Do and these lists cover every lead.
  4. **One roster, `src/lib/services/assign-roster.ts` (`assignRosterFor`)**, now used by the two lead pages, the To-Do and the two lists, so the dialog offers the same people everywhere: B-Systems — live agents, partners and internal sales, admins absent (an unassigned lead sits in the admin bucket; the To-Do's "Take it" is how he keeps one); ByteForce — every live staff account, the admin as "(me)" except on the To-Do, whose rows carry their own Take it.
  5. **Nothing about the wall changes:** the same routes (`/api/b-systems/leads/[id]/assign`, `/api/byteforce/leads/[id]/assign`), the same company-admin guards, and `resolveAssignee` re-checking the target inside the write.
- Alternatives considered:
  - **Assign on the board cards.** Not taken: the cards are drag handles and already carry a call, WhatsApp and the stage datum; a fourth control there crowds the phone layout. Open to the founder.
  - **Bulk assign (tick many rows, one owner).** Not asked for; not built.
- Resolves: none (no SPEC §11 assumption). SPEC §6 and §7.1 carry an "Amended by ADR-104" note.
- Status: Accepted. **Needs founder confirmation:** whether he also wants Assign on the board cards.

## ADR-105 — 2026-11-15 — MASS ASSIGN FROM THE USERS APP: a person's row opens the leads of both CRMs he could be given, ticked in bulk and handed over in one press — one history row per lead, one bell, one undo step (extends ADR-099/ADR-104's hand-over and ADR-045's undo allowlist; amends ADR-103 §1)

- Context: the founder, verbatim (2026-11-15): *"add a way to mass assign leads to someone — I can choose them in the users section and select mass assign and select from the crms both crms or if you find any other better way do it"*.
  - Until now a lead changed hands one at a time: the lead page, the To-Do, and every row of the admin's two Leads lists (ADR-104, whose alternatives named "Bulk assign … Not asked for; not built").
  - Every unowned lead is the admin's alone (ADR-098), so handing out an import or a leaver's list meant one dialog per lead.
- Decision:
  1. **Where.** On the admin's **All users** table, every row of a live, approved account that can own a lead of a company the admin runs carries **Assign leads**.
     - B-Systems: an agent, partner or internal sales account (the Assign roster's rule, now one constant, `BSYSTEMS_OWNER_ROLES` in `services/users.ts`).
     - ByteForce: a staff account.
     - Data entry, admins without a selling role, removed and pending accounts have none.
  2. **What it opens.** `/users?assign=<id>` is a **third view of the Users page, the admin's alone** (amends ADR-103 §1, which had two views). It is a same-page view like `?tab=me`, not a door; "Close" and the All users tab lead back, and `one-way.test.ts` now sweeps links to `/users` too. For anybody else the parameter is ignored and My account shows.
     - It lists every live (not archived) lead of the companies he can own, **both CRMs together** when he can own both, that is not already his.
     - It is filtered by a plain GET form:
       - **CRM**: both, B-Systems or ByteForce, shown only when there are two.
       - **Owner now**: **Unassigned or yours** (the default: the pile the admin hands out, because an admin-added B-Systems lead sits in his bucket, owned by him), Unassigned, Yours, Anyone, and each person who owns one of these leads now, with a count. The last option is how a leaver's whole list moves. A named person is validated before the list is read, so the select and the list always agree.
       - **Stage**: from the ENGINE, per company (§5.1): the named stages are each pipeline's own (ByteForce is never offered Negotiation), and the default **Open** hides each pipeline's own terminal stages, so "select all" never sweeps up closed deals.
       - **Search**: on name, company or number.
     - It shows the newest **500**, with a note when there are more ("Hand these over and the next ones appear").
  3. **The write.** It is the single hand-over, many times, in one transaction, never a second set of rules (`services/mass-assign.ts`, `POST /api/users/[id]/assign-leads`):
     - **Who may give:** the route's first wall is the Users app's own (`requireBsAdmin`). The service then reads **only leads of companies the viewer administers** (ByteForce's admin is `byteforce_staff` AND `bsystems_admin`, the single assign route's wall), from the live roles. A lead of another company answers exactly like a lead that does not exist (404), so the difference tells nothing.
     - **Who may receive:** `resolveAssignee`, per company, with the Assign button's own refusals and words (deactivated, pending, not that company's role). B-Systems derives the bucket from his role (an admin who also sells lands leads in the admin bucket, as everywhere); ByteForce keeps the lead's own.
     - **All or nothing:** a missing lead (404), an archived one (400) or an unownable company refuses the whole batch, and nothing is written.
     - **What it writes:** the two ownership columns, **one `assigned` history row per lead** (`writeLogMany`, one statement), and one `updatedAt` for the whole batch. A lead already exactly his is counted ("already theirs"), not rewritten.
     - **Who is told:** the new owner, **once**. One lead gets the single hand-over's own notice, deep-linked (`assignedNotice`, now shared by both paths). A batch gets one summary: "Assigned to you: N leads", naming the first three. Taking leads yourself rings nobody.
     - **Undo:** `lead_assign_bulk` joins ADR-045's allowlist — **one step for the whole batch**. One lead is the single `lead_assign` entry, word for word. All or nothing:
       - if any lead of the batch has changed since (its `updatedAt` differs from the batch's), or was deleted, or a previous owner no longer exists, the undo refuses ("… undo is no longer safe, so nothing was undone") and the entry stays;
       - otherwise every lead goes back to **its own** previous owner, with an `undo` history row each.
       - Only the admin who did it can undo it (ADR-045's ownership guard). The floating Undo pill now also shows on the assign view.
  4. **At most 500 leads per press** (the Zod schema and the service). The write and its undo each get a 30-second transaction ceiling, and the writes are grouped (one `updateMany` per bucket, one `createMany` for the history), so the cost does not grow with one round-trip per lead.
- Alternatives considered:
  - **Tick boxes on the two Leads lists, then "Assign to…"** (lead first, then person). Not taken now: the founder described the person-first flow, and this view already is a filtered lead list of both CRMs. It can be added on the lists later from the same service.
  - **One bell row per lead.** Rejected: 200 rows in a salesperson's bell, and 200 web pushes, for one act.
  - **Mass assign not undoable** (retire the admin's undo, ADR-045's honesty rule). Rejected: a mistaken mass assign is exactly when undo matters most.
  - **A partial undo** (put back the leads nobody touched). Rejected: half a batch back, with nothing on screen to say which half.
  - **A cross-filter selection** (tick, search again, tick more). Not built: the selection is what is on screen. It can come later if he asks.
- Resolves: none (no SPEC §11 assumption). SPEC §3, §6 and §7.1 carry an "Amended by ADR-105" note.
- Status: Accepted. **Needs founder confirmation:**
  1. The default list is "Unassigned or yours", open stages.
  2. 500 leads per press.
  3. One summary notification for a batch.

## ADR-106 — 2026-11-15 — "BACK TO THE CRM BOARD" RETURNS ON A LEAD'S PAGE, in both companies — the one exception to ADR-095's "Remove them" (amends ADR-095 §2)

- Context: the founder, verbatim (2026-11-15): *"in the lead I don't see back to the crm button"*.
  - ADR-095 (2026-10-26) removed every back link, the two lead pages' "Back to board" among them, on his answer "Remove them".
  - Every lead page is a record reached from the board, the Leads lists, the To-Do, the calendar, a notification or a search. Without a back link, the way back is the browser's, or the header's CRM menu.
- Decision:
  1. Both lead pages get a **"Back to the CRM board"** link above the eyebrow, to that surface's own board (`${ctx.basePath}/crm${ctx.query}`, the CRM menu's first item):
     - the B-Systems lead page (`BsLeadDetailBody`, which agents and partners use too);
     - the ByteForce lead page (`internal/pages.tsx`).
     - The wording is the dictionary's, kept since ADR-095 ("Back to the CRM board").
  2. **A shared `.back-link` style** (design-system.css): the launcher's `.lx-back` for the shells, in link ink rather than muted (it sits on the glass ground, ADR-092), 44px tall, with an arrow that flips for Arabic.
  3. **Only those two.** The rest of ADR-095's removals stand: Back to Won Leads, Back to all reps, Back to pipeline, Back to all partners, the statement's Back. `one-way.test.ts` names the exception (`BACK_TO_BOARD`: exactly these two files, exactly the board), checks each lead page has exactly one, and fails any other `.back-link`.
- Alternatives considered:
  - **A history "Back"** (wherever he came from). Not taken: he asked for the way back to the CRM, and a history step out of a deep link lands outside the app.
  - **Restoring every ADR-095 back link.** Not asked for; the others stay gone.
- Resolves: none. SPEC §6/§7.1 carry an "Amended by ADR-106" note.
- Status: Accepted.

## ADR-107 — 2026-11-15 — "MARK READY TO CLOSE" IS REMOVED: no button, no badge, no admin notification, no Needs-you group — the column stays, inert (retires V2 §3's flag, ADR-030's ready-to-close part)

- Context: the founder, verbatim (2026-11-15): *"remove the whole mark rerady to close thing"*.
  - V2 §3 (ADR-030) gave every B-Systems role a "Mark ready to close" flag on any active lead: a button on the lead page and on each board card, a pink badge (lead page, card, call sheet), a broadcast to the admins (`ready_to_close`), an undo entry (`lead_ready`), and the dashboard's "Needs you" listed the flagged deals. ByteForce never had it.
- Decision:
  1. **Removed:** the route (`POST /api/b-systems/leads/[id]/ready`), `markReadyToClose`, the lead page's button and badge, the board card's badge and inline button, the call sheet's badge, the dashboard's ready-to-close group (Needs you is the sign-ups now), the `ready_to_close` notification type, the `markedReady` undo label, the dictionary strings and the `.crm-ready` / `.badge--accent` styles.
  2. **Kept, on purpose:**
     - the `Lead.readyToClose` column — a backup restores rows verbatim (ADR-064's reason), so dropping it would break restoring any backup taken before today. Nothing writes or reads it; leads already flagged simply stop showing it;
     - the `lead_ready` undo kind and its inverse — an entry recorded minutes before the deploy still undoes;
     - the daily report's phrase for the `B-RTC` trigger — the history is append-only and its old rows must still read;
     - old `ready_to_close` rows in the admins' bells — a plain bell row, like any other.
  3. **The tests that used the flag to make a notification** now use another real source: the notifications e2e uses a data-entry lead's "needs an owner" broadcast; the push tests use `meeting_request`.
- Alternatives considered:
  - **Drop the column with a migration.** Rejected: it would break restoring every existing backup, for no gain.
  - **Hide the button but keep the notification.** Not what he asked: "the whole … thing".
- Resolves: none. SPEC §7.1 carries an "Amended by ADR-107" note (SPEC itself never named the flag; V2 §3 did).
- Status: Accepted.

## ADR-108 — 2026-11-15 — NO MEETING OUTCOME: Attended / Cancelled / Delayed is removed from every pipeline — the card moves on by Next action, a delay is Reschedule meeting, and what happened goes in the comments (retires SPEC §10.1 T-6/T-7/T-8, §10.3 P-5, PP-3's outcome clause and A-3; amends ADR-010, ADR-021, ADR-046, ADR-062, ADR-072 and ADR-100's outcome paths)

- Context: the founder, verbatim (2026-11-15): *"remove the meeting outcome thing it will be written just fine in the comments"*.
  - On a lead (or prospect) in Meeting Setting with an arranged meeting, the Next-action card offered a "Meeting outcome" select: **Attended** (pick a destination: Sending Proposals / Won / Lost / Following Up, plus Negotiation on B-Systems; T-6, B-7/B-9), **Cancelled** (Following Up / Postpone / Lost; T-8) and **Delayed** (a new date and time, edited in place; T-7).
  - It was never required: Next action and drag already left Meeting Setting freely, and ADR-046's same-stage **Reschedule meeting** already recorded a new meeting.
- Decision:
  1. **The engine has no `meeting_outcome` event.** `EngineEvent`, the configs' `attendedDestinations` / `cancelledDestinations` slots, the `meeting_reschedule` group and the `destination_*` reject codes are gone; an unknown event is now refused (`unknown_action`) rather than answered with nothing. The API schemas (`leadEventSchema`, `prospectEventSchema`, `groupPayloadSchema`) refuse it with 400.
  2. **The three panels lose the outcome card**: ByteForce (`LeadEventPanel`), B-Systems (`BsEventPanel`, every role) and the Partners & Agents funnel (`ProspectEventPanel`). The pages stop computing `pendingMeeting`.
  3. **What replaces each outcome:**
     - **Attended** → Next action (or drag) to the next stage. Every former destination is a Next action from Meeting Setting, each opening its own group; a follow-up from Meeting Setting still carries the *after meeting* context; Won stays admin/sales-only on B-Systems and is never offered to a rep (P-2).
     - **Cancelled / no-show** → Next action to Following Up, Postpone or Lost.
     - **Delayed** → **Reschedule meeting** (ADR-046): a NEW meeting record. On the To-Do the old meeting's task shows in Done as "Superseded by a newer step", and the new meeting is a task on its own day. This **supersedes ADR-062's reading (c)** ("a delayed meeting leaves Today with no Done row", itself awaiting his confirmation) and retires SPEC §5.8's "rescheduled in place" case: no meeting is edited in place any more.
     - An agent's or partner's Reschedule meeting sends the admins a "Meeting request" (it always did — ADR-046); the old Delayed did not. Now the only way to move a meeting, so the admins hear of every rep's moved meeting. SPEC is silent; kept (§11 default: the existing behaviour).
     - **What happened** → the lead's comments (the lead chat, ADR-036's `LeadComment`).
  4. **Kept, on purpose:** the `Meeting.outcome` / `outcomeDestination` columns (backups restore rows verbatim); the history's display of a past outcome (GroupHistory's "Outcome: …", the calendar's struck-through cancelled chip); the To-Do's reading of a meeting the old build resolved (`reason: "meeting_outcome"`, now LEGACY); the undo's `UpdatedRef` meeting fields; the daily report's T-6/T-7/B-7 phrases for old rows.
  5. **The Partners & Agents funnel too**, so all three pipelines behave the same — although a prospect card has **no comments box**: a note on the meeting goes in the card's description. His reason ("written in the comments") does not quite hold there, so this is **for his confirmation**: keep the removal on the funnel (and add a comments box?), or bring the outcome back there only.
- Alternatives considered:
  - **Keep it on the prospect funnel**, which has no comments. Not taken: one engine, one behaviour; the funnel's Next action reaches every destination the outcome did. Flagged for him.
  - **Keep "Delayed" only** (an in-place date change). Rejected: Reschedule meeting already does it, and two ways to move a meeting is one too many.
  - **Drop the columns.** Rejected: breaks restoring every existing backup.
- Resolves: retires A-3 (Delayed / Cancelled behaviour). SPEC §5.3, §5.8, §6.2, §9, §10.1, §10.2, §10.3, §11 and §13 carry an "Amended by ADR-108" note; the `pipeline-engine` skill's non-negotiable rows are updated.
- Status: Accepted. **Needs founder confirmation:**
  1. The Partners & Agents funnel: keep the removal there (with or without a comments box), or restore the outcome on the funnel only.
  2. A rescheduled meeting's old task now shows in Done as "Superseded by a newer step" (supersedes ADR-062 (c)).

## ADR-109 — 2026-11-17 — WHOSE LEADS THE BOARD SHOWS: the company admin gets a "Showing" switch at the top of both CRM boards (Everyone, Mine, Unassigned, or one person), remembered per company (extends ADR-098's "assigned leads only" and ADR-099's owner accounts; ADR-085's hop unchanged)

- Context: the founder, verbatim (2026-11-17): *"I need to add like a button on top of the CRMs, both CRMs, called main. It's just visible for the admin because all other users just see their CRM by default. And the button I can change it either mine or either this person or this person, so I can basically filter by person the CRM, the entire CRM."*
  - **Two readings, both flagged for confirmation:**
    - "called main" is read as **Mine** (voice dictation): the options he lists are "mine", "this person", "this person". The control is labelled **Showing**, so its label can say whose leads are on screen, and Mine is one of its options.
    - "the entire CRM" is read as **the whole board**, every column at once. The Leads list, To-Do, Calendar, Daily report and dashboards are not filtered.
  - Since ADR-098 everybody but the company admin sees only the leads they own; the admin sees the whole company. The B-Systems board had an owner-**bucket** filter (Internal / Agents / Partners / Admins / Unassigned) inside the collapsed filter panel; the ByteForce board had no owner filter at all. Neither could show one **person's** cards.
- Decision:
  1. **A "Showing" select at the top of both boards**, first in the page head's actions, for the **company admin only**. Options:
     - **Everyone** (the default, what the admin sees today), **Mine**, **Unassigned**;
     - then, under **Team**, every person who can be handed that company's leads (ByteForce staff; B-Systems agents, partners and internal sales, shown with role and partner company), **plus anybody still owning a lead on that board**. That covers another B-Systems admin who holds leads, and an account that was removed but keeps its leads until they are handed on, which is marked "removed";
     - each with **how many leads they hold on that board** ("Ahmed (12)"), counted over the whole board, before any search, Type or Owner filter.
     - It narrows **every column at once**. The search, Type and (on B-Systems) Owner filters still apply on top of it.
  2. **Remembered, per company.** The choice is an httpOnly cookie per company (`board_person_bsystems`, `board_person_byteforce`), written by one server action (`setBoardPerson`) and read on the server. He opens a lead and comes back with "Back to the CRM board", or comes back tomorrow, and the board still shows whom he chose. The two companies keep separate choices, because they have different people.
  3. **It only ever narrows, and only the admin's board reads it.**
     - `boardPersonView` asks `isCompanyAdmin` itself and answers null to anybody else: no roster, no counts, no narrowing, whatever the cookie says.
     - The narrowing is composed with the board's own predicate under an `AND`, never spread into it, so it cannot replace an owner the predicate already set.
     - The integration test asks it as B-Systems sales, an agent, a ByteForce teammate, a B-Systems-only admin on ByteForce and a two-company seller. The e2e gives an agent and a ByteForce teammate hand-written cookies, and each sees exactly his own cards.
  4. **A choice no longer on offer is Everyone.** A stored person with no account on the roster and no lead on the board reads as Everyone, so the select never shows one thing while the board shows another. The admin's own id reads as Mine.
  5. **A search hop lands on Everyone.** ADR-085 moves a search with no result to the other company "and it will show me the lead". That board's own choice could hide the card the hop found, so on **arrival** the board shows everyone's cards.
     - An arrival is `switched` naming the **other** company. The notice's way back marks `switched` with the board it returns to, which ADR-085 calls "nothing to announce", so the choice applies there.
     - When he picks someone on an arrival page, the switch drops `switched` from the address, so the choice applies at once. That cannot start a second hop: the search already found its card on that board.
     - On the page the notice's "Back" opens, `switched` is the loop guard and stays: the switch only refreshes there (dropping it would hop him straight back to the other company, since that board found nothing).
     - The hop's probe still asks of the admin's whole company, as it ignores the B-Systems Owner filter. A match the switch hides is "found here" and does not hop.
  6. **A search the switch emptied says so.** When the switch is on Mine, Unassigned or a person, a search comes back empty, and everyone's leads **would** have matched, the board says "None of your leads match these filters." or "None of Ahmed's leads match these filters." Below that is one button, **Show everyone's leads**, which sets the switch back to Everyone. If nobody's leads match, the board's usual "No leads match" shows instead. With no search, a person with no leads shows empty columns, and the select's "(0)" says why.
  7. **The B-Systems Owner filter stays**, in the panel, in the address. The two overlap: both offer Unassigned, and Admins overlaps Mine. A contradictory pair (Owner = Unassigned, Showing = a person) shows an empty board. If the Owner filter alone would find leads, the board says the switch hid them and offers Show everyone's leads; Clear filters resets the Owner filter. Folding the bucket filter into the switch would change a shipped URL (`leads-filters.spec.ts`), so it is not done here.
  8. **Against ADR-067 and ADR-095:**
     - ADR-067 rejected a per-user "last company" cookie because "the same URL would show different things … and a link he sends somebody would not carry what he was looking at". Here that cost is accepted, and it stays small. The cookie is a **view preference, not a scope**: the company is still in the address, nobody else's board reads it, and the select at the top always says what it is applying.
     - ADR-095 removed **switches between pages** (one way to each page). This is a filter on the same page, like the To-Do's company tabs. It has no link and adds no way to any page (`one-way.test.ts` unchanged).
- Alternatives considered:
  - **The address (`?person=`).** Not taken: every link back to the board (the lead page's Back to the CRM board, the CRM menu, the launcher tile) carries only the company, so he would be back on Everyone after every lead he opens.
  - **Inside the collapsed filter panel.** Not taken: he asked for a button "on top", and a choice that changes the whole board should be visible while it is on.
  - **One choice for both companies.** Not taken: the two companies have different people, so Ahmed on B-Systems means nothing on the ByteForce board.
  - **Default Mine.** Not taken without asking: it would hide every other card the first time he opens the board. Because the choice is remembered, picking Mine once keeps it.
- Resolves: none. SPEC §6.3 and §7.1 carry an "Amended by ADR-109" note.
- Status: Accepted. **Needs founder confirmation:**
  1. "Called main" read as **Mine**, with the control labelled **Showing** and opening on **Everyone** until he picks; after that it remembers. Should it open on Mine instead?
  2. "The entire CRM" read as the whole **board**. Should the same choice also filter Leads, To-Do and Calendar?

## ADR-110 — 2026-12-05 — THE LANDING PAGES MOVE TO THE COMPANY WEBSITE; THE CRM KEEPS ONLY THE RECEIVING END: a public intake (`POST /api/landing/lead`, the booking hand-off), the `LandingLead` + `LandingLeadDelivery` tables, and a CORS rule that lets only the website's origins send from a browser

- Context:
  - **What existed.** The ByteForce marketing landing pages (`/content` Arabic, `/agencies` English, `/branding` Arabic, plus `/privacy`), built to `LANDING_BRIEF.md` from 13 October, lived in this working tree but were never pushed: the founder kept them local on every push since ("push everything but the landing pages"). They are a full stack:
    - the pages, components and copy (`src/app/(landing)`, `src/components/landing`, `src/content/landing`);
    - a public submit route that validates, rate-limits, recomputes the routing decision on the server and freezes the price context the visitor saw;
    - two tables (`LandingLead`, `LandingLeadDelivery`), a delivery outbox and its admin drain;
    - a Calendly booking hand-off (session exchange, webhook, staff verification).
  - **The request**, verbatim (2026-12-05): *"can you push just the landing pages here in a different branch https://github.com/Muhamedsafwat/byteforce-v2"*. That repository is the company website (www.byteforceinc.com): Next.js 15, Tailwind v3, **no database**.
  - The form saved each application into this app's database, so a straight copy had nowhere to send applications. Asked where they should go, the founder chose **"To the CRM"**: the pages go to the website, and each application is sent to this CRM, where the receiving end is already built and tested.
- Decision:
  1. **The split.**
     - **The website** (branch `landing-pages` of `Muhamedsafwat/byteforce-v2`) gets the pages, components, copy, styles and their unit tests.
     - **This app** gets only the receiving end:
       - `src/app/api/landing/{lead,booking/session,booking/verify,booking/webhook,deliver}`;
       - `src/lib/landing/{lead-schema,lead-storage,qualification,outbox,booking,types,cors}`;
       - `src/content/landing/{offers,form}.ts`, the two files the server reads money and form rules from;
       - the two tables (migrations `20261205120000_landing_leads`, `20261205120100_landing_booking_identity`);
       - the backup and test-reset entries for them.
     - **None of the pages** is served by this app. `next.config.ts`'s landing stage banner and font-cache header, `e2e/landing.spec.ts`, the fonts and `LANDING_BRIEF.md` stay out of this repository (the brief goes to the website).
  2. **CORS, in one file (`src/lib/landing/cors.ts`).** The two public endpoints are now called cross-origin.
     - **Allowed:** `https://www.byteforceinc.com` and `https://byteforceinc.com` are built in. `LANDING_ALLOWED_ORIGINS` (comma-separated exact origins) adds to them, for example a preview deployment. Outside production, `http://localhost:*` and `http://127.0.0.1:*` are allowed too.
     - **The answer:** an allowed origin gets `Access-Control-Allow-Origin: <that origin>` on **every** answer (201, 400, 429 and errors), so the page can show the server's message. There is never `Allow-Credentials`, and the pages send no cookies.
     - **A foreign page is refused.** A request whose `Origin` is neither allowed nor this app's own host gets 403 `origin_not_allowed` **before the body is read**: no row, no booking session, no rate-limit window spent. CORS alone would only stop a foreign page *reading* the answer, and a `text/plain` "simple" request skips the preflight, while the route parses JSON whatever the content type.
     - **No `Origin` at all** (a server, curl, the integration tests) is judged by the route's existing rules: the strict schema, the limiter and the honeypot.
     - `OPTIONS` answers the preflight: 204, with the headers only for an allowed origin.
  3. **The migrations are renamed** from `20261013…` to `20261205…`, so they sort after production's latest (`20261108120000_assigned_leads_only`). They were never applied outside a developer machine. Both are additive: two new tables and their indexes, and no existing table is touched.
  4. **Copy drift is a known seam.** `offers.ts` and `form.ts` now exist in both repositories. The server keeps its own copy on purpose: money, bands and form limits are never taken from the browser. A change to prices, bands, versions or form fields therefore has to land in **both**, or the server rejects or records a mismatch (lead-schema.ts rule 3). The website's `LANDING.md` says so.
  5. **What an application becomes is still the founder's call.** It is stored and backed up. **No CRM screen shows `LandingLead` rows yet**, and the outbox's `crm` destination is the documented seam (`outbox.ts`): which brand, owner bucket and stage, and whether a `manual_review` row crosses at all. Nothing in this ADR turns an application into a `Lead`.
- Alternatives considered:
  - **The website keeps the applications** (its own database and tables). Not chosen by the founder: the website has no database, and the sales team works in the CRM.
  - **Pages only, form disconnected.** Not chosen: a landing page whose form goes nowhere cannot take paid traffic. The brief also forbids simulating a successful submission.
  - **Serving the pages from the CRM** (crm.byteforceinc.com/content). This was the local build's shape. The founder has kept the pages out of the CRM, and they belong on the company's own domain.
  - **CORS without the 403.** Not taken: it leaves a cross-site `text/plain` post writing rows.
  - **Keeping the October migration names.** `prisma migrate deploy` would very likely still apply them, but nothing tests an out-of-order deploy. A sortable name removes the question.
- Resolves: none. LANDING_BRIEF.md (now in the website repository) is the landing pages' own spec. SPEC.md does not cover them.
- Status: Accepted. **Needs founder confirmation:**
  1. **What an application becomes in the CRM.** Which board, brand, owner and stage, and whether `manual_review`, `later` and `not_fit` applications cross at all. Until then they are stored, backed up and invisible in the CRM's screens.
  2. **The Lama Sans licence.** The font files stay out of both repositories (`public/brand/byteforce/fonts/.gitignore`). Until the licence is confirmed, the website's pages show the fallback face.

## ADR-111 — 2026-12-11 — ONE DASHBOARD: the Reports & Dashboards tile opens one dashboard covering every company the admin administers, with an All companies · B-Systems · ByteForce filter on the page and the daily report one click away in the header

- Context:
  - **What existed.**
    - Two dashboards, one per company: `/b-systems?company=bsystems` for the B-Systems admin and `/b-systems?company=byteforce` for the ByteForce admin (ADR-067).
    - Both rendered by the same `DashboardBody` from one service call, `dashboardFor`.
    - The Reports & Dashboards tile opened a second-level list, `/apps/reports`, whenever the account had more than one report. The founder's account had three: the two dashboards and the daily report.
  - **The request**, verbatim (2026-12-11): *"I need to consolidate both of the dashboard into one big dashboard. So the dashboard pop-up in the welcome menu should always open into one dashboard, carrying all the other informations in all the dashboards that we have today."*
- Decision:
  1. **One dashboard, every company the reader administers.**
    - The page computes `adminOf`: the companies the reader holds AND is admin of (`isCompanyAdmin`, the predicate that already guards each company's dashboard).
    - `dashboardForCompanies` calls `dashboardFor` once per company, each exactly as before and behind its own wall. `mergeDashboards` (`src/lib/services/dashboard-merge.ts`, pure, unit-tested) folds the results into one `DashboardData`.
    - The page's guards are unchanged. A reader who is not admin of the company in the URL is still sent to their board before anything is computed.
  2. **How each figure combines:**
    - **Counts and money add:** won, new leads, pipeline, stage counts, sources, the trend and the team.
    - **Deltas are recomputed** from the summed figures, never averaged. The win rate is re-derived from the summed won and lost counts.
    - **Still to collect is not summed.** B-Systems' outstanding milestones and ByteForce's client balance are different promises, so they stay two figures, each under its own name.
    - **Lists are interleaved by time:** recent wins, activity and today's tasks, cut to the length one company showed. In the merged view each row carries a company tag (`CompanyTag`). Its link and its task actions go to its own company's CRM and API (`apiBaseFor`).
    - **Team:** one person who works in both companies is one row.
    - **Funnel:** ByteForce has no Negotiation step. At that step it counts the leads that went past it, so the merged funnel never dips and climbs again.
    - **B-Systems-only figures** (agents, partners, Needs you) are carried over from the B-Systems part.
  3. **The filter.** When the reader administers more than one company, the page header shows `All companies · B-Systems · ByteForce` (`?show=`).
    - Every link on the page keeps the filter.
    - An unknown value shows All companies.
    - A single-company admin sees no filter and the page they had before.
  4. **The tile opens the dashboard.**
    - `reportsHrefFor` returns the reader's first report: the dashboard for any company admin (every company admin holds `bsystems_admin`), the daily report for everybody else.
    - The launcher lists one Dashboard entry instead of two.
    - The CRM header's Reports context shows a **Reports menu** (`Dashboard · Daily report`) when the reader has both. This is the one way to the daily report from the dashboard (ADR-095).
    - `/apps/reports` is no longer a page. It forwards a stale bookmark to the reader's first report, or to the launcher when there is none.
- Alternatives considered:
  - **A third address for the combined dashboard** (for example `/apps/dashboard`). Not taken. It would add a page outside the CRM shell, and its header and widgets would need a second home. The existing page already renders both companies.
  - **Summing "still to collect" into one figure.** Not taken: a milestone not yet invoiced and a client balance due are not the same money.
  - **Keeping the second-level list behind the tile.** Not taken: the founder asked that the tile "always open into one dashboard".
- Resolves: none. SPEC.md §9 (dashboards) is per company; this is the founder's later direction, recorded here.
- Status: Accepted. **Needs founder confirmation:**
  1. **The filter and the combined figures.** The default view is All companies, with the two still-to-collect figures shown side by side.
  2. **A lead opened in both companies** (ADR-113, "Also open") is two leads, so the combined view counts it as a new lead once in each company. A deal won in both is two wins.

## ADR-112 — 2026-12-11 — THE ARCHIVE PAGE: archived leads get a page of their own, last in every CRM menu, with Unarchive on each row; and an Archive button on every board card

- Context:
  - **What existed.**
    - Archiving (ADR-043) is a soft-hide flag. The lead leaves the board and the lists, and nothing is deleted.
    - The Archive button was on the lead page only. Archived leads could be found only through an "Archived" view on the admin's Leads page.
    - A rep who archived their own lead had no screen that listed it.
  - **The request**, verbatim (2026-12-11): *"And also I need to add an archive button and archive it in itself for deletes."* This is voice dictation. "Deletes" reads as **leads**: an Archive button, and an archive of its own for the leads archived with it.
- Decision:
  1. **An Archive page**, `/b-systems/archive?company=X`, served for both companies by the merged shell (ADR-067).
    - **Menu:** the last item of every CRM menu that has a board (ByteForce, and B-Systems admin, sales, agent and partner).
    - **Who sees what:** the admin sees every archived lead of the company. Everybody else sees only the leads they own, by the same scope rule as the board (`leadScopeWhere`).
    - **Layout:** newest archived first, a search box (the Leads page's own search), and the first 200 rows with a count of the rest.
    - **Each row:** the lead's name (links to the lead), its stage, its owner, when it was archived, and an **Unarchive** button. Unarchive is the lead page's own button and its own route, `requireLeadAccess`.
  2. **An Archive button on every board card**, in both companies: a small archive-box icon in the card's top inline-end corner, above the drag grip, named "Archive <lead>" for screen readers and on hover.
    - **One click, no confirm.** Archiving loses nothing, the shell's Undo takes it back at once, and the Archive page lists it.
    - The click neither drags the card nor opens the lead.
    - **Why the corner, not the chip row.** The first build put a text chip beside Call and WhatsApp. On a 198px card it wrapped onto its own line at the inline end, exactly under the card's centre, so a plain tap meant to open the lead archived it. The browser suite caught it on four specs. The corner sits in the gutter the grip already reserves, so no card grows taller.
    - **Size: 26 x 28px.** That is past WCAG 2.5.8's 24px on both axes and the grip's own width. A 44px box would collide with the grip on the shortest card, where the grip starts 41px down.
    - **Not on a Won card.** Archiving a won deal takes its money off the dashboards, so it stays a deliberate act on the lead page (the spec review's finding). The lead page's button and the route are unchanged (ADR-043).
    - It posts to the board's own company namespace.
  3. **The lead page's confirm text** now says the lead can be restored "from the Archive".
  4. **The Leads page's existing "Archived" views stay** as they are.
- Alternatives considered:
  - **A confirm on the card button.** Not taken: the lead page's button confirms because it is a full-page action, while a card is one of many and Undo is one click away.
  - **A labelled chip in the chip row,** beside Call and WhatsApp. Built first and withdrawn: it landed under the card's centre (see decision 2).
  - **Retiring the Leads page's Archived views** now that the Archive page exists. Left for the founder, since two ways to the same list is the kind of duplicate ADR-095 (one way to each page) removes.
  - **Deleting for real.** Not taken. Nothing in this app deletes a lead (ADR-043), and the request says "archive".
- Resolves: none.
- Status: Accepted. **Needs founder confirmation:**
  1. **"Archive it in itself for deletes"** read as "an archive of its own for the leads".
  2. **One click on the card**, without a confirm, as a corner icon, and no card button on Won cards.
  3. **The Leads page's Archived views:** keep them, or retire them in favour of the Archive page.

## ADR-113 — 2026-12-11 — ONE LEAD IN EITHER COMPANY, OR BOTH: the admin of both companies can MOVE a lead to the other company or ALSO OPEN it there as a linked twin, from the lead page, without typing it twice

- Context:
  - **What existed.** A lead belongs to one company (`Lead.brand`) for life. A deal that started at ByteForce and closed for B-Systems, or closed in both, had to be typed again in the other CRM, with no link between the two.
  - **The request**, verbatim (2026-12-11): *"I also need to add a button to switch delete from bsystems to Bytforce. So maybe it came from Bytforce and then it closed the deal regarding bsystems, or the other way around, or both deals. So I need to be able to close a lead in both systems without needing to double entry the lead. So the flow should be switch from bsystems to Bytforce, switch from Bytforce to bsystems, or keep both in some shape or form."* As in ADR-112, "delete" is dictation for "lead".
- Decision:
  1. **Who:** only the admin of BOTH companies.
    - The new guard `requireAdminOfBothCompanies` answers 403 to anyone else. Moving a lead out of a company's book is a decision about two books.
    - The panel on the lead page is drawn only for that admin.
    - Routes: `POST /api/b-systems/leads/:id/company` and `POST /api/byteforce/leads/:id/company`, body `{ action: "move" | "copy" }`. The "from" company is the route's namespace (ADR-067), never client input.
  2. **Move to the other company.** The SAME row changes `brand`.
    - Everything attached goes with it: follow-ups, meetings, proposals, comments, lost and postpone records, and its history.
    - **Stage:** kept when the other pipeline has it. Otherwise the nearest earlier stage the other pipeline has: B-Systems' Negotiation becomes ByteForce's Sending Proposals. It never jumps ahead.
    - **Owner:** kept when that person can own a lead in the other company (the Assign button's rule, `resolveAssignee`). Otherwise the lead arrives unassigned, for that company's admin.
    - **Sales Rep card:** per company, so it is cleared on the lead and on its follow-ups.
    - **Refused:**

      | When | Answer | Why |
      |---|---|---|
      | The lead is won | 409 | The two companies record a win in different tables (ADR-089). Also open starts the other company's own deal. |
      | The lead is archived | 400 | Unarchive first. |
      | An agent or partner owns it, or a partner referred it | 409 | Their book and their commission are B-Systems'. |
      | The other company already has its twin | 409 | Open it there. |

    - **Not undoable.** The stage it may have been lowered from is not kept, so it retires the actor's pending Undo (ADR-045).
    - **History:** `moved_to_<company>`, with the stage change when there is one. It is logged as `action: "update"`, never `stage_change`: no row of SPEC §10 moves a lead between companies, so this is deliberately not an engine transition.
    - **Its history moves with it.** The activity log has no company column, so the lead's earlier stage changes now count in the new company's history-based figures (the funnel).
  3. **Also open in the other company** (keep both). A second lead in the other company with the same contact details, typed once.
    - It has its own pipeline from New, its own owner (by the same rule as Move) and its own won deal.
    - The two are linked by a shared `linkGroupId`. Each lead page shows "Also in <company>" with a link to the other.
    - **Done again,** it opens the existing twin instead of making a third.
    - **Allowed for a won lead** ("both deals"). Refused for an archived one.
    - **History:** `copied_to_<company>` on the original and `copied_from_<company>` on the twin.
    - **A direct lead.** The twin carries no partner link: a partner's referral and its commission stay on the original (SPEC §5.5 is about the referred lead; §11 is silent on a copy).
    - **Not undoable,** like Move: it writes to two companies' books at once, so it retires the actor's pending Undo (ADR-045). The twin is created inside its link group in one insert.
  4. **Schema.** `Lead.linkGroupId String?`, indexed (migration `20261211120000_lead_link_group`, additive).
    - It is a group id rather than a foreign key to the other lead, so a backup restores in any row order and a third company would need no change.
    - The first Also open uses the original lead's id as the group.
  5. **No sync between twins.** After Also open, each lead is edited on its own. A changed phone number in one is not copied to the other.
  6. **Two clicks at once** (the spec review's finding). Both actions read, decide, then write, so the write re-checks:
    - Move updates only a row that is still what was judged: same company, stage, owner and owner type, not archived, no partner. Otherwise 409 "changed while you were moving it".
    - Both actions take the ORIGINAL lead's row lock first and only then look for a twin. Two Also opens at once make one twin; a Move and an Also open at once let exactly one happen.
  7. **`linkGroupId` in answers.** The lead-edit answer returns the whole row, as before, so the column is visible to whoever may edit that lead. It names either that lead itself or its twin in the other company, which the reader cannot open (the routes' walls).
- Alternatives considered:
  - **One lead visible in both CRMs.** Not taken: every stage, owner, won record and permission in the app is per company, and a shared row would need all of them doubled.
  - **Moving a won lead along with its won record.** Not taken: ByteForce records a win as WonInfo and a Client, B-Systems as a WonDeal and milestones (ADR-089). Converting one into the other would invent figures.
  - **Letting each company's admin move a lead.** Not taken: the receiving company's admin did not agree to the lead. Only the person who runs both decides.
  - **Contact sync between twins.** Deferred: it is the founder's call whether a correction in one company should reach the other.
- Resolves: none. SPEC.md has one company per lead. This is the founder's later direction.
- Status: Accepted. **Needs founder confirmation:**
  1. **Only the admin of both companies** can move or also-open a lead.
  2. **Refusing to move** won leads and agents' and partners' leads (Also open still works for them).
  3. **The owner rule:** kept when allowed, otherwise unassigned.
  4. **No contact-field sync** between twins.
  5. **A copied partner referral** is a direct lead in the other company, with no partner commission there.
