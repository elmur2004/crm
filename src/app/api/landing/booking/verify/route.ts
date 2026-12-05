import { z } from "zod";
import { handleRoute, requireBrandStaff } from "@/lib/auth/guards";
import {
  bookingAppointment,
  bookingVerificationStatus,
  reconcileBooking,
} from "@/lib/landing/booking";
import { db } from "@/lib/db";

/* RECONCILIATION — the human half of brief §12: "If webhook capability is
   unavailable, persist `pending_verification` and have the team reconcile it."

   STAFF ONLY. These are ByteForce landing applications, so the guard is the
   ByteForce brand-staff guard the rest of `/api/byteforce/**` uses
   (`requireBrandStaff("byteforce")` → the `byteforce_staff` role, re-read from
   the database on every request per ADR-017). The bootstrap founder account
   holds both `bsystems_admin` and `byteforce_staff`, so he reaches it; a
   B-Systems sales rep, agent, partner or data-entry account does not. There is
   no visitor-reachable path to this endpoint, which is what lets it answer with
   the configuration state in plain words.

   GET  → what is wired, and the booking state of one lead. Read-only.
   POST → reconcile one lead by ITS OWN ID. Never a url: the provider url is
          built server-side from the scheduled-event id we recorded and is
          re-checked against the host/path allowlist (`assertProviderApiUrl`).
          There is no shape of request that makes this server fetch an address a
          caller chose.

   WITH NO CREDENTIAL IT CHANGES NOTHING and says so: 503,
   `verification_not_configured`, the missing variable names, and the lead left
   exactly as pending as it was. A reconciliation endpoint that answered "looks
   fine" without a credential would be the single most dangerous line in this
   build. */

const bodySchema = z.object({ leadId: z.string().min(1).max(64) });

const NO_STORE = { "Cache-Control": "no-store" } as const;

export const GET = handleRoute(async (req: Request) => {
  await requireBrandStaff("byteforce");
  const leadId = new URL(req.url).searchParams.get("leadId");
  const verification = bookingVerificationStatus();
  if (!leadId) {
    return Response.json({ ok: true, verification }, { headers: NO_STORE });
  }
  const lead = await db.landingLead.findUnique({
    where: { id: leadId },
    select: {
      id: true,
      bookingStatus: true,
      bookingId: true,
      bookingScheduledAt: true,
      bookingTimezone: true,
      bookingRescheduledFromId: true,
    },
  });
  if (!lead) return Response.json({ error: "Application not found" }, { status: 404 });
  return Response.json(
    { ok: true, verification, leadId: lead.id, appointment: bookingAppointment(lead) },
    { headers: NO_STORE },
  );
});

export const POST = handleRoute(async (req: Request) => {
  await requireBrandStaff("byteforce");
  const { leadId } = bodySchema.parse(await req.json());
  const result = await reconcileBooking(leadId);

  if (result.status === "not_configured") {
    return Response.json(
      {
        error: "Booking verification is not configured",
        code: "verification_not_configured",
        requires: result.missing,
        leadId: result.leadId,
        /* unchanged, and stated so nobody reads silence as success */
        bookingStatus: result.bookingStatus,
      },
      { status: 503, headers: NO_STORE },
    );
  }
  if (result.status === "call_not_implemented") {
    return Response.json(
      {
        error:
          "Credentials are present but this build has never called the live provider API. " +
          "Do not record this as a verified booking.",
        code: "provider_call_not_implemented",
        leadId: result.leadId,
        bookingStatus: result.bookingStatus,
      },
      { status: 501, headers: NO_STORE },
    );
  }
  return Response.json({ ok: true, ...result }, { headers: NO_STORE });
});
