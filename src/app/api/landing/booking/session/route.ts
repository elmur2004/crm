import { z } from "zod";
import { handleRoute } from "@/lib/auth/guards";
import { exchangeBookingSession, recordBookingPending } from "@/lib/landing/booking";
/* ADR-110 — called cross-origin by the website's thank-you screen, like the
   submit route; see `cors.ts`. */
import { landingPreflight, withLandingCors } from "@/lib/landing/cors";

/* EXCHANGE a booking session token for the booking configuration (brief §12).

   PUBLIC BY NECESSITY, GUARDED BY THE TOKEN. The visitor who just submitted the
   form has no account and never will, so the only thing standing between a
   stranger and this endpoint is the expiring HMAC token the submit route handed
   him — plus the fact that what it returns is a PUBLIC scheduling url with his
   own name in it. The endpoint cannot be used to read somebody else's data: the
   token names the lead, and a token for a lead you did not create is a token you
   cannot sign.

   POST, NOT GET, and the token travels in the BODY. A token in a query string
   ends up in the access log, the referrer header, the browser history and the
   analytics payload — which is precisely what brief §13's "strip unsafe query
   parameters" and §11.8's "do not persist booking secrets in browser storage"
   are about. `Cache-Control: no-store` for the same reason.

   TWO ACTIONS, ONE TOKEN. `exchange` is "give me the calendar", and `report` is
   the browser saying "he picked a time" after it validated the postMessage
   origin. They share the route because they share the one credential a visitor
   has; `report` writes `pending_verification` and nothing stronger — see
   `recordBookingPending`. A forged postMessage therefore buys an attacker the
   ability to move HIS OWN application into "we are checking the booking
   confirmation", which is a review queue entry, not a conversion. */

const bodySchema = z.object({
  token: z.string().min(16).max(1024),
  action: z.enum(["exchange", "report"]).default("exchange"),
  /* the provider uris the embed's message carried, if any. Validated against
     the host allowlist inside recordBookingPending — never trusted because
     they parsed as urls — AND refused outright if another application already
     holds them: the invitee uuid is the one in the provider's own
     cancel/reschedule link, so a forwarded confirmation mail must not let one
     application be confirmed in another's place. That refusal is deliberately
     SILENT. The response below is byte-identical whether the ids were recorded
     or dropped, because an endpoint a stranger can reach must not answer the
     question "does this invitee id exist?". */
  eventUri: z.string().max(500).optional().nullable(),
  inviteeUri: z.string().max(500).optional().nullable(),
});

const NO_STORE = { "Cache-Control": "no-store" } as const;

const exchange = handleRoute(async (req: Request) => {
  const body = bodySchema.parse(await req.json());
  const config = await exchangeBookingSession(body.token);

  if (body.action === "exchange") {
    return Response.json({ ok: true, booking: config }, { headers: NO_STORE });
  }

  /* `report`: the token was just re-validated and eligibility re-read by the
     exchange above, so this writes against a lead the server still considers
     qualified. */
  const outcome = await recordBookingPending(config.leadId, {
    eventUri: body.eventUri ?? null,
    inviteeUri: body.inviteeUri ?? null,
  });
  return Response.json(
    {
      ok: true,
      booking: {
        status: outcome.status,
        /* the page shows the "booking pending" copy off THIS, never a
           confirmation: nothing this endpoint can return says confirmed unless
           a verified channel had already written it. */
        verification: config.verification,
      },
    },
    { headers: NO_STORE },
  );
});

export const POST = withLandingCors(exchange);
export const OPTIONS = landingPreflight;
