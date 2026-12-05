import { handleRoute } from "@/lib/auth/guards";
import {
  BOOKING_ENV,
  WEBHOOK_SIGNATURE_HEADER,
  applyVerifiedBookingEvent,
  bookingWebhookSigningKey,
  verifyWebhookSignature,
  webhookPayloadSchema,
} from "@/lib/landing/booking";

/* THE WEBHOOK RECEIVER — and on this machine it refuses everything.

   THE ORDER OF THE FIRST TWO LINES IS THE WHOLE POINT. The signing key is asked
   for BEFORE the request body is read. With no key set there is nothing to
   verify a body against, so this route does not read one, does not parse one,
   does not log one and writes nothing at all. It answers 503 "verification not
   configured". That is not a stub standing in for a feature: it is the correct
   behaviour, because a receiver that accepted unsigned bodies would be a public
   endpoint through which anyone on the internet could mark any application as a
   confirmed, counted, reported conversion.

   AND THE REAL CHECK IS BEHIND THAT GATE, not instead of it. Timestamped HMAC
   over the RAW body, constant-time compare, five-minute replay window — all of
   it in `verifyWebhookSignature`, all of it exercised by the unit tests, which
   set the variable themselves. Switching this on is setting two environment
   variables, not writing a receiver.

   WHAT THE OWNER MUST SET (and the launch note should quote):
     * LANDING_CALENDLY_WEBHOOK_SIGNING_KEY — the signing key of the webhook
       subscription, from the provider's account.
     * LANDING_CALENDLY_EVENT_TYPE_URI — the scheduling event the landing pages
       book. A signature proves the provider sent the message; this proves the
       message is about OUR call and not another event in the same account.
     * LANDING_CALENDLY_ORGANIZATION_URI — optional second pin.

   ONE THING STILL UNVERIFIED after those are set: the signature HEADER NAME and
   scheme. Brief §19 records that the vendor's webhook-signature documentation
   returned 404 during research, and nothing here has seen a real delivery. The
   header name lives in exactly one constant
   (`WEBHOOK_SIGNATURE_HEADER` in lib/landing/booking.ts) so confirming it is a
   one-line edit. Until a real signed delivery has been verified end to end,
   nobody may say this integration works.

   200 FOR AN UNMATCHED OR IGNORED EVENT, deliberately: the provider retries a
   non-2xx, and an event about somebody else's calendar is not OUR failure. The
   outcome code is in the body for the operator. */

export const POST = handleRoute(async (req: Request) => {
  if (!bookingWebhookSigningKey()) {
    /* nothing read, nothing parsed, nothing written */
    return Response.json(
      {
        error: "Booking webhook verification is not configured",
        code: "verification_not_configured",
        requires: [BOOKING_ENV.webhookSigningKey, BOOKING_ENV.eventTypeUri],
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  /* RAW body, not a re-serialization: a signature over `JSON.stringify(parsed)`
     verifies a string the sender never sent. */
  const raw = await req.text();
  const verified = verifyWebhookSignature(raw, req.headers.get(WEBHOOK_SIGNATURE_HEADER));
  if (!verified.ok) {
    return Response.json(
      { error: "Webhook signature rejected", code: verified.reason },
      { status: verified.reason === "not_configured" ? 503 : 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Malformed webhook body" }, { status: 400 });
  }
  const payload = webhookPayloadSchema.safeParse(parsed);
  if (!payload.success) {
    /* authentic but not a shape this build knows. Acknowledged so the provider
       stops retrying, recorded as ignored, acted on by nobody. */
    return Response.json({ ok: true, outcome: "ignored", reason: "unrecognised_payload" });
  }

  const outcome = await applyVerifiedBookingEvent(verified.evidence, payload.data);
  return Response.json({ ok: true, ...outcome }, { headers: { "Cache-Control": "no-store" } });
});
