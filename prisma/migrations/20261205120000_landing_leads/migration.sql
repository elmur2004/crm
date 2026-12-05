-- LANDING APPLICATIONS — durable storage for the ByteForce marketing landing
-- pages ("/content", "/agencies", "/branding").
--
-- TWO tables, and neither of them is a CRM lead.
--
--   LandingLead           ONE submitted application. It is NOT a `Lead` row and
--                         must not become one on submission: a `Lead` is
--                         something the company has ACCEPTED into a pipeline
--                         (brand, owner bucket, stage, rep, history), while a
--                         large share of applications route to `not_fit` or
--                         `later` and would otherwise pollute every board,
--                         metric and To-Do projection in the product with
--                         traffic nobody qualified. It also carries a context
--                         `Lead` has nowhere to put and that MUST BE FROZEN AT
--                         SUBMISSION TIME: the offer/copy/form variant he saw,
--                         the privacy text he actually consented to, the exact
--                         price/currency/threshold that were on his screen
--                         (`frozenPriceContext`), and where he came from
--                         (`attribution`). Marketing ships new variants; read
--                         back live, those columns would answer a lead opened
--                         in six months about a page that no longer exists.
--
--   LandingLeadDelivery   THE OUTBOX. The CRM is a DELIVERY DESTINATION, not
--                         the source of truth for applications. The visitor's
--                         POST writes the application AND its delivery job,
--                         commits, and answers him — so a destination that is
--                         down, slow, or not yet specified can never cost the
--                         company a lead somebody had already typed in. The
--                         destination is deliberately a SEAM: the founder will
--                         specify what the CRM integration actually does, and a
--                         second destination later is a new `destination`
--                         string rather than a new subsystem.
--
-- `reviewedById` is a User id and DELIBERATELY NOT A FOREIGN KEY: the landing
-- side is free-standing by design, so it must never block or cascade from a CRM
-- account deletion, and an application reviewed by somebody who has since left
-- still has to say who reviewed it.
--
-- NO BACKFILL. Both tables are new, nothing existing changes meaning, and no
-- other section reads them. Every statement is IF NOT EXISTS so the file is
-- re-runnable at boot (scripts/start.mjs retries `prisma migrate deploy`) — the
-- house rule since ADR-064.

-- CreateTable
CREATE TABLE IF NOT EXISTS "LandingLead" (
    "id" TEXT NOT NULL,
    "submissionKey" TEXT NOT NULL,
    "offer" TEXT NOT NULL,
    "offerVersion" TEXT NOT NULL,
    "copyVersion" TEXT NOT NULL,
    "formVersion" TEXT NOT NULL,
    "privacyVersion" TEXT NOT NULL,
    "market" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "needDetail" TEXT,
    "needNote" TEXT,
    "budgetBand" TEXT NOT NULL,
    "timing" TEXT NOT NULL,
    "decisionRole" TEXT NOT NULL,
    "decisionPath" TEXT,
    "priceSeen" BOOLEAN NOT NULL,
    "interest" TEXT,
    "pilotRequested" BOOLEAN NOT NULL DEFAULT false,
    "pilotFeeAffordable" BOOLEAN,
    "name" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "companyLink" TEXT,
    "whatsapp" TEXT NOT NULL,
    "email" TEXT,
    "requestContact" BOOLEAN NOT NULL,
    "marketingOptIn" BOOLEAN NOT NULL DEFAULT false,
    "route" TEXT NOT NULL,
    "routeReason" TEXT,
    "routeSource" TEXT NOT NULL DEFAULT 'server',
    "reviewNote" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "frozenPriceContext" TEXT NOT NULL,
    "attribution" TEXT NOT NULL DEFAULT '{}',
    "bookingStatus" TEXT NOT NULL DEFAULT 'none',
    "bookingId" TEXT,
    "bookingProviderEventId" TEXT,
    "bookingProviderInviteeId" TEXT,
    "bookingScheduledAt" TIMESTAMP(3),
    "bookingTimezone" TEXT,
    "bookingRescheduledFromId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LandingLead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "LandingLeadDelivery" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL,
    "lastError" TEXT,
    "deliveredAt" TIMESTAMP(3),
    "externalId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LandingLeadDelivery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex — the browser's idempotency key for ONE attempted submission.
-- UNIQUE is the mechanism, not a sanity check: a double tap, a flaky phone
-- network or a re-POSTed form has to land exactly one row.
CREATE UNIQUE INDEX IF NOT EXISTS "LandingLead_submissionKey_key" ON "LandingLead"("submissionKey");

-- CreateIndex — the review queue and the per-offer funnel are the only two
-- lists anybody opens, and both are "this bucket, newest first".
CREATE INDEX IF NOT EXISTS "LandingLead_route_createdAt_idx" ON "LandingLead"("route", "createdAt");
CREATE INDEX IF NOT EXISTS "LandingLead_offer_createdAt_idx" ON "LandingLead"("offer", "createdAt");
-- the scheduling sweep over `pending_verification` / `unmatched` — a tiny slice
CREATE INDEX IF NOT EXISTS "LandingLead_bookingStatus_idx" ON "LandingLead"("bookingStatus");
-- "has this person applied before?" — asked by number far more often than by
-- address, so both exist
CREATE INDEX IF NOT EXISTS "LandingLead_email_idx" ON "LandingLead"("email");
CREATE INDEX IF NOT EXISTS "LandingLead_whatsapp_idx" ON "LandingLead"("whatsapp");

-- CreateIndex — IDEMPOTENCY at the table level: one job per destination per
-- lead, so a replayed submission cannot enqueue a second delivery and neither
-- can a worker that re-reads its own queue.
CREATE UNIQUE INDEX IF NOT EXISTS "LandingLeadDelivery_leadId_destination_key" ON "LandingLeadDelivery"("leadId", "destination");
-- the worker's ONLY query — "retryable jobs that are due, soonest first" — and
-- it has to stay cheap as `delivered` rows accumulate for ever
CREATE INDEX IF NOT EXISTS "LandingLeadDelivery_status_nextAttemptAt_idx" ON "LandingLeadDelivery"("status", "nextAttemptAt");

-- AddForeignKey — CASCADE: an application that is deleted has no outbox.
DO $$ BEGIN
    ALTER TABLE "LandingLeadDelivery" ADD CONSTRAINT "LandingLeadDelivery_leadId_fkey"
        FOREIGN KEY ("leadId") REFERENCES "LandingLead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
