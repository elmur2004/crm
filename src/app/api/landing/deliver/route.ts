/* =========================================================================
   /api/landing/deliver — THE OUTBOX DRAIN AND RECONCILIATION ENDPOINT.

   GET  → the queue's state: counts by status, what is due now, and how old the
          oldest undelivered application is. The number to alert on.
   POST → run one bounded drain pass, or requeue one job a human has dealt
          with (`{ "action": "requeue", "job_id": "…" }`).

   IT IS NOT PUBLIC. The submit route next door is unauthenticated because a
   visitor has no account; this one reads and moves the company's leads, so it
   is behind the existing admin guard — `requireBsAdmin()` from
   `src/lib/auth/guards.ts`, the same one `/api/b-systems/backup` uses, which
   re-reads the roles from the database on every request (ADR-017) so a revoked
   admin loses it on his next call.

   WHY THAT GUARD AND NOT A BYTEFORCE ONE: the landing pages are ByteForce
   brand, but `byteforce_staff` is a sales role on the ByteForce CRM, and this
   endpoint is platform plumbing — a worker trigger and a reconciliation view
   over a queue that moves data between systems. `bsystems_admin` is this
   build's platform administrator (it is what guards the full-system backup and
   the module walls), so it is the honest floor. REPORTED as a judgement call:
   if the founder wants the ByteForce team to drain their own queue, the guard
   is the one line to change.

   WHY A DRAIN ENDPOINT AT ALL, rather than a timer: this build has no job
   runner. An endpoint can be called by a platform cron, by a deploy hook or by
   a human, is testable, and leaves an auditable 401/403 trail when something
   calls it that should not. The pass is bounded (`limit`, capped in
   `drainOutbox`) so a backlog cannot make one request run for minutes.
   ========================================================================= */

import { z } from "zod";
import { handleRoute, requireBsAdmin } from "@/lib/auth/guards";
import { drainOutbox, outboxSummary, requeueDelivery } from "@/lib/landing/outbox";

const NO_STORE = { "Cache-Control": "no-store" } as const;

const bodySchema = z
  .strictObject({
    action: z.enum(["drain", "requeue"]).optional(),
    /** How many jobs this pass may attempt. `drainOutbox` clamps it. */
    limit: z.number().int().positive().max(200).optional(),
    job_id: z.string().min(1).max(64).optional(),
  })
  .optional();

export const GET = handleRoute(async () => {
  await requireBsAdmin();
  return Response.json(await outboxSummary(), { headers: NO_STORE });
});

export const POST = handleRoute(async (req: Request) => {
  await requireBsAdmin();

  /* An empty body is a plain "drain it" — the shape a cron call takes. */
  let raw: unknown = undefined;
  try {
    const text = await req.text();
    raw = text.trim().length === 0 ? undefined : JSON.parse(text);
  } catch {
    raw = undefined;
  }
  const body = bodySchema.parse(raw) ?? {};

  if (body.action === "requeue") {
    const jobId = z
      .string("job_id is required to requeue a delivery")
      .min(1, "job_id is required to requeue a delivery")
      .parse(body.job_id);
    const job = await requeueDelivery(jobId);
    return Response.json(
      { requeued: job.id, status: job.status, summary: await outboxSummary() },
      { headers: NO_STORE },
    );
  }

  const report = await drainOutbox({ limit: body.limit });
  /* The summary rides along so one call answers both "what did this pass do?"
     and "what is left?" — which is what reconciliation actually asks. */
  return Response.json({ report, summary: await outboxSummary() }, { headers: NO_STORE });
});
