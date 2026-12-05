-- LANDING BOOKING IDENTITY — one provider identifier belongs to AT MOST ONE
-- application, enforced by the database.
--
-- WHAT THIS CLOSES, exactly. The scheduling provider's event and invitee
-- identifiers reach this server from a BROWSER: the embed fires
-- `calendly.event_scheduled` into the page and the page reports the ids it was
-- given. The invitee uuid is also the uuid inside the cancel/reschedule link of
-- the provider's own confirmation e-mail, so a FORWARDED CONFIRMATION MAIL is
-- enough to learn somebody else's. With nothing stopping two rows from holding
-- the same identifier, a second application could write the first one's ids
-- onto itself; the next genuinely-signed `invitee.created` delivery would then
-- match THAT row, and the attacker ended `bookingStatus = 'confirmed'` carrying
-- the victim's real appointment time while the person who actually booked
-- stayed `pending_verification`. The matcher resolved these columns with
-- `findFirst` — first row wins, order unspecified — so which of the two rows
-- was confirmed was not even deterministic.
--
-- The application-level refusal lives in `recordBookingPending` and
-- `applyVerifiedBookingEvent` (src/lib/landing/booking.ts). THIS FILE is the
-- half that holds under a race, and the half an attacker cannot talk his way
-- past: two simultaneous claims on one identifier end with one row written and
-- one P2002, whatever order the reads happened in. It also lets the matcher use
-- `findUnique`, so there is no longer a set of candidate rows to choose between.
--
-- WHY A PLAIN UNIQUE INDEX AND NOT A FILTERED ONE. NULL is overwhelmingly the
-- common value here — most applications never book — and in PostgreSQL a unique
-- index treats NULLs as DISTINCT (`NULLS DISTINCT`, the default; `NULLS NOT
-- DISTINCT` is the opt-in PG15 added). So unlimited NULL rows coexist happily
-- and no filter is needed for correctness. A partial
-- `WHERE "bookingProviderEventId" IS NOT NULL` index would enforce precisely
-- the same rule, differing only in size — and Prisma cannot express a partial
-- index, so it would leave permanent drift between prisma/schema.prisma and the
-- database that a later `prisma migrate dev` could "resolve" by DROPPING a
-- security control. For a guard, deterministic agreement with the schema file is
-- worth more than the index pages saved on a table this size. Both properties
-- are asserted against a real database in booking.integration.test.ts: three
-- unbooked applications coexist, and a second row given an identifier another
-- row already holds is refused by Postgres through raw SQL as well as through
-- the client.
--
-- ONE INVITEE PER EVENT is what makes the event-id column one-to-one as well:
-- the landing pages book a single 1:1 30-minute call, and the webhook receiver
-- refuses any delivery that is not about that pinned event type.
--
-- NO BACKFILL AND NO DATA LOSS. Both columns are new in
-- 20261205120000_landing_leads, no landing application exists yet in any
-- environment, and this file only adds indexes. If a duplicate somehow did
-- exist, CREATE UNIQUE INDEX would FAIL rather than delete anything — which is
-- the correct outcome: two applications fighting over one calendar entry is a
-- question for a human, not something a migration may silently resolve.
-- Re-runnable (IF NOT EXISTS) so it is safe at boot, where scripts/start.mjs
-- retries `prisma migrate deploy` — the house rule since ADR-064.

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "LandingLead_bookingProviderEventId_key"
    ON "LandingLead"("bookingProviderEventId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "LandingLead_bookingProviderInviteeId_key"
    ON "LandingLead"("bookingProviderInviteeId");
