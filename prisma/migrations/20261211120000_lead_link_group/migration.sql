-- ADR-113 — ONE LEAD IN BOTH COMPANIES, WITHOUT TYPING IT TWICE.
--
-- Founder (2026-12-11): "I need to be able to close a lead in both systems
-- without needing to double entry the lead. So the flow should be switch from
-- bsystems to Bytforce, switch from Bytforce to bsystems, or keep both in some
-- shape or form."
--
-- MOVING a lead needs no column: it is the same row with another `brand`.
-- KEEPING BOTH is a second row in the other company — its own pipeline, owner,
-- stage and won deal, because the two companies record a win in different
-- tables (ADR-089) and work it with different people — and the two rows have
-- to know about each other. That is this column: every lead of one link group
-- carries the SAME value (the first lead's id), so "the twin of this lead" is
-- `linkGroupId = mine AND id <> me`.
--
-- WHY A GROUP ID AND NOT A FOREIGN KEY TO THE OTHER LEAD. A self-referencing
-- FK makes the row order matter: the backup restore (services/backup.ts)
-- recreates lead rows verbatim in one pass, and a lead pointing at a lead not
-- yet inserted would fail the whole restore. A plain value has no order, and a
-- deleted twin simply leaves a group of one, which reads as "no twin". NULL for
-- every lead that was never copied — which is all of them today.
ALTER TABLE "Lead" ADD COLUMN "linkGroupId" TEXT;

CREATE INDEX "Lead_linkGroupId_idx" ON "Lead"("linkGroupId");
