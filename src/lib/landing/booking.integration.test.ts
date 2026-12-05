import { createHmac } from "node:crypto";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

/* ============================================================================
   THE BOOKING LAYER against real rows — and ONE CLAIM above all the others.

   THE CLAIM THE FOUNDER IS RELYING ON: with no verification credential on this
   machine, `bookingStatus = "confirmed"` is UNREACHABLE. Not "unlikely", not
   "guarded by a review" — unreachable. The last describe block in this file
   drives every public entry point of the booking layer, including a forged
   webhook and a browser shouting that it booked, and then asserts that no row
   in the table says confirmed. That test is the deliverable.

   Everything here is real: real Postgres, real route modules, real guards. Only
   the SESSION is mocked, by module path, so guards.ts's own `./index` import
   resolves to the stub — the pattern leads-export-wall.integration.test.ts
   established.
   ========================================================================== */

const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn<() => Promise<{ user?: { id: string } } | null>>(),
}));
vi.mock("@/lib/auth/index", () => ({ auth: authMock }));

import { db } from "@/lib/db";
import { resetDb } from "@/tests/db-reset";
import type { Role } from "@/lib/pipeline-engine/constants";
import {
  BOOKING_ENV,
  applyVerifiedBookingEvent,
  bookingAppointment,
  bookingCorrelationRef,
  bookingEligibility,
  createBookingSession,
  exchangeBookingSession,
  mintBookingSessionToken,
  reconcileBooking,
  recordBookingPending,
  verifyWebhookSignature,
  type VerifiedBookingEvidence,
  type WebhookPayload,
} from "./booking";
import { POST as sessionRoute } from "@/app/api/landing/booking/session/route";
import { POST as webhookRoute } from "@/app/api/landing/booking/webhook/route";
import { GET as verifyGet, POST as verifyPost } from "@/app/api/landing/booking/verify/route";

/* -------------------------------------------------------------- environment */

const ENV_KEYS = [
  BOOKING_ENV.webhookSigningKey,
  BOOKING_ENV.apiToken,
  BOOKING_ENV.eventTypeUri,
  BOOKING_ENV.organizationUri,
  BOOKING_ENV.sessionSecret,
  "AUTH_SECRET",
] as const;

const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));

function clearCredentials() {
  for (const key of ENV_KEYS) delete process.env[key];
  /* the session token needs A secret and AUTH_SECRET is already mandatory for
     this application — so a landing page can hand out a booking session on a
     machine with no PROVIDER credentials at all, which is exactly the state
     this file is testing. */
  process.env.AUTH_SECRET = "booking-integration-secret";
}

afterAll(() => {
  for (const key of ENV_KEYS) {
    const value = savedEnv[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

/* ------------------------------------------------------------------ fixtures */

const EVENT_TYPE_URI = "https://api.calendly.com/event_types/ET12345678";

let seq = 0;

type LeadOverrides = Partial<{
  route: string;
  routeReason: string | null;
  bookingStatus: string;
  email: string | null;
  bookingProviderEventId: string | null;
  bookingProviderInviteeId: string | null;
  bookingId: string | null;
}>;

async function makeLead(overrides: LeadOverrides = {}) {
  seq += 1;
  return db.landingLead.create({
    data: {
      submissionKey: `sub_${Date.now()}_${seq}`,
      offer: "content",
      offerVersion: "v3",
      copyVersion: "v2",
      formVersion: "v2",
      privacyVersion: "approved-version",
      market: "egypt",
      currency: "EGP",
      needDetail: "monthly_production",
      budgetBand: "60000_100000",
      timing: "within_30_days",
      decisionRole: "owner",
      priceSeen: true,
      interest: "monthly",
      name: `Applicant ${seq}`,
      company: `Company ${seq}`,
      whatsapp: `+2010000000${seq}`,
      email: overrides.email === undefined ? `applicant${seq}@example.test` : overrides.email,
      requestContact: true,
      route: overrides.route ?? "qualified",
      routeReason: overrides.routeReason ?? null,
      frozenPriceContext: JSON.stringify({ currency: "EGP", entry: 60000 }),
      ...(overrides.bookingStatus ? { bookingStatus: overrides.bookingStatus } : {}),
      ...(overrides.bookingProviderEventId
        ? { bookingProviderEventId: overrides.bookingProviderEventId }
        : {}),
      ...(overrides.bookingProviderInviteeId
        ? { bookingProviderInviteeId: overrides.bookingProviderInviteeId }
        : {}),
      ...(overrides.bookingId ? { bookingId: overrides.bookingId } : {}),
    },
  });
}

async function statusOf(leadId: string) {
  const lead = await db.landingLead.findUnique({ where: { id: leadId } });
  return lead?.bookingStatus;
}

async function makeUser(roles: Role[]) {
  seq += 1;
  return db.user.create({
    data: {
      name: `Staff ${seq}`,
      phone: `+2010999000${seq}`,
      passwordHash: "x",
      roles: { create: roles.map((role) => ({ role })) },
    },
  });
}

function signedIn(user: { id: string } | null) {
  authMock.mockResolvedValue(user ? { user: { id: user.id } } : null);
}

/* ------------------------------------------------- webhook payload factories */

const uriFor = {
  event: (id: string) => `https://api.calendly.com/scheduled_events/${id}`,
  invitee: (eventId: string, id: string) =>
    `https://api.calendly.com/scheduled_events/${eventId}/invitees/${id}`,
};

function createdPayload(opts: {
  eventId: string;
  inviteeId: string;
  email?: string | null;
  timezone?: string | null;
  startTime?: string;
  oldInvitee?: string | null;
  eventType?: string;
  ref?: string | null;
}): WebhookPayload {
  return {
    event: "invitee.created",
    payload: {
      uri: uriFor.invitee(opts.eventId, opts.inviteeId),
      email: opts.email ?? null,
      name: "Applicant",
      status: "active",
      timezone: opts.timezone ?? "Asia/Dubai",
      rescheduled: Boolean(opts.oldInvitee),
      old_invitee: opts.oldInvitee ?? null,
      new_invitee: null,
      scheduled_event: {
        uri: uriFor.event(opts.eventId),
        start_time: opts.startTime ?? "2026-10-20T13:00:00.000000Z",
        status: "active",
        event_type: opts.eventType ?? EVENT_TYPE_URI,
      },
      tracking: opts.ref ? { salesforce_uuid: opts.ref } : null,
    },
  };
}

function canceledPayload(opts: {
  eventId: string;
  inviteeId: string;
  email?: string | null;
  eventType?: string;
}): WebhookPayload {
  return {
    event: "invitee.canceled",
    payload: {
      uri: uriFor.invitee(opts.eventId, opts.inviteeId),
      email: opts.email ?? null,
      name: "Applicant",
      status: "canceled",
      timezone: "Asia/Dubai",
      rescheduled: false,
      old_invitee: null,
      new_invitee: null,
      scheduled_event: {
        uri: uriFor.event(opts.eventId),
        start_time: "2026-10-20T13:00:00.000000Z",
        status: "canceled",
        event_type: opts.eventType ?? EVENT_TYPE_URI,
      },
      tracking: null,
    },
  };
}

/** Switch verification ON in-process — the config change, not a rewrite. The
    key only ever lives in this test's own environment. */
const WEBHOOK_KEY = "whsec_integration_key";
function wireWebhook() {
  process.env[BOOKING_ENV.webhookSigningKey] = WEBHOOK_KEY;
  process.env[BOOKING_ENV.eventTypeUri] = EVENT_TYPE_URI;
}

function signatureFor(body: string, at: Date = new Date()) {
  const t = Math.floor(at.getTime() / 1000);
  return `t=${t},v1=${createHmac("sha256", WEBHOOK_KEY).update(`${t}.${body}`).digest("hex")}`;
}

async function callWebhook(payload: WebhookPayload, signature?: string | null) {
  const body = JSON.stringify(payload);
  const headers: Record<string, string> = { "content-type": "application/json" };
  const sig = signature === undefined ? signatureFor(body) : signature;
  if (sig) headers["calendly-webhook-signature"] = sig;
  return webhookRoute(
    new Request("http://localhost/api/landing/booking/webhook", {
      method: "POST",
      headers,
      body,
    }),
  );
}

async function callSession(body: unknown) {
  return sessionRoute(
    new Request("http://localhost/api/landing/booking/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(async () => {
  await resetDb();
  authMock.mockReset();
  clearCredentials();
});

/* ========================================================================== */

describe("the booking session is handed out only to a lead the SERVER qualified", () => {
  it("a qualified lead gets a session; the token names him and expires", async () => {
    const lead = await makeLead({ route: "qualified" });
    const session = await createBookingSession(lead.id);
    expect(session).not.toBeNull();
    expect(session!.expiresAt.getTime()).toBeGreaterThan(Date.now());
    const config = await exchangeBookingSession(session!.token);
    expect(config.leadId).toBe(lead.id);
    expect(config.embedUrl).toContain("calendly.com/byteforce/30min");
    expect(config.verification.configured).toBe(false);
  });

  it.each([
    ["manual_review", "budget_unknown"],
    ["later", "timing"],
    ["not_fit", "budget"],
  ])("a %s lead gets NO session at all", async (route, reason) => {
    const lead = await makeLead({ route, routeReason: reason });
    expect(await createBookingSession(lead.id)).toBeNull();
    expect(await bookingEligibility(lead.id)).toEqual({
      eligible: false,
      reason: "not_qualified",
    });
  });

  it("a lead that does not exist gets no session", async () => {
    expect(await createBookingSession("lead_does_not_exist")).toBeNull();
  });

  it("a CONFIRMED lead is redirected to reschedule rather than handed a second booking", async () => {
    const lead = await makeLead({ bookingStatus: "confirmed" });
    expect(await bookingEligibility(lead.id)).toEqual({
      eligible: false,
      reason: "already_booked",
    });
    expect(await createBookingSession(lead.id)).toBeNull();
  });

  it("ELIGIBILITY IS RE-CHECKED ON EXCHANGE — a reviewer who moves the lead kills the token", async () => {
    const lead = await makeLead({ route: "qualified" });
    const session = await createBookingSession(lead.id);
    /* the reviewer corrects the route after the token was minted */
    await db.landingLead.update({
      where: { id: lead.id },
      data: { route: "manual_review", routeReason: "pilot_scope", routeSource: "review" },
    });
    await expect(exchangeBookingSession(session!.token)).rejects.toThrow(/no longer valid/);
  });

  it("an EXPIRED token is refused", async () => {
    const lead = await makeLead();
    const longAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const stale = mintBookingSessionToken(lead.id, longAgo);
    await expect(exchangeBookingSession(stale)).rejects.toThrow(/no longer valid/);
  });

  it("a TAMPERED token is refused, even when it names a real qualified lead", async () => {
    const victim = await makeLead({ route: "qualified" });
    const attacker = await makeLead({ route: "not_fit", routeReason: "budget" });
    const own = mintBookingSessionToken(attacker.id);
    const [version, , signature] = own.split(".") as [string, string, string];
    const forged = Buffer.from(`${victim.id}.nonce00000000.${Date.now() + 600_000}`, "utf8")
      .toString("base64url");
    await expect(exchangeBookingSession(`${version}.${forged}.${signature}`)).rejects.toThrow(
      /no longer valid/,
    );
  });

  it("the ROUTE refuses a forged token with 403 and returns nothing about the lead", async () => {
    const lead = await makeLead();
    const forged = Buffer.from(`lead_forged.nonce00000000.${Date.now() + 600_000}`, "utf8")
      .toString("base64url");
    const res = await callSession({ token: `v1.${forged}.notarealsignature` });
    expect(res.status).toBe(403);
    const body = (await res.json()) as { error?: string; booking?: unknown };
    expect(body.booking).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain(lead.id);
  });

  it("the ROUTE hands back the configuration for a real token, with no-store", async () => {
    const lead = await makeLead();
    const session = await createBookingSession(lead.id);
    const res = await callSession({ token: session!.token, action: "exchange" });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = (await res.json()) as { booking: { leadId: string; prefill: { unverified: { mapped: null } } } };
    expect(body.booking.leadId).toBe(lead.id);
    /* the unverified custom-question mapping is reported as unmapped, not guessed */
    expect(body.booking.prefill.unverified.mapped).toBeNull();
  });
});

/* ========================================================================== */

describe("a browser report reaches pending_verification and NEVER confirmed", () => {
  it("records pending_verification, mints a bookingId, and stores NO time", async () => {
    const lead = await makeLead();
    const outcome = await recordBookingPending(lead.id, {
      eventUri: uriFor.event("EVENT1234567"),
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE12345"),
    });
    expect(outcome.status).toBe("pending_verification");
    const row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingStatus).toBe("pending_verification");
    expect(row.bookingId).toBeTruthy();
    expect(row.bookingProviderEventId).toBe("EVENT1234567");
    expect(row.bookingProviderInviteeId).toBe("INVITEE12345");
    /* a browser message carries no trustworthy time — a confirmation screen must
       not be able to read an appointment back off an unverified claim */
    expect(row.bookingScheduledAt).toBeNull();
    expect(row.bookingTimezone).toBeNull();
  });

  it("is IDEMPOTENT — a double tap, a reload and a second tab are one booking", async () => {
    const lead = await makeLead();
    const first = await recordBookingPending(lead.id, {
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE12345"),
    });
    const second = await recordBookingPending(lead.id, {
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE12345"),
    });
    const third = await recordBookingPending(lead.id);
    expect(first.status).toBe("pending_verification");
    expect(second.status).toBe("pending_verification");
    expect(second).toMatchObject({ changed: false });
    expect(third).toMatchObject({ status: "pending_verification", changed: false });
    const row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingId).toBe((first as { bookingId: string }).bookingId);
  });

  it("DROPS a provider uri from a host that is not the provider's", async () => {
    const lead = await makeLead();
    await recordBookingPending(lead.id, {
      eventUri: "https://api.calendly.com.evil.test/scheduled_events/EVENT1234567",
      inviteeUri: "https://evil.test/scheduled_events/E/invitees/INVITEE12345",
    });
    const row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingStatus).toBe("pending_verification");
    expect(row.bookingProviderEventId).toBeNull();
    expect(row.bookingProviderInviteeId).toBeNull();
  });

  it("a NON-QUALIFIED lead reporting a booking goes to review, not to a conversion", async () => {
    const lead = await makeLead({ route: "not_fit", routeReason: "budget" });
    const outcome = await recordBookingPending(lead.id, {
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE12345"),
    });
    expect(outcome).toEqual({ status: "unmatched", reason: "not_qualified" });
    expect(await statusOf(lead.id)).toBe("unmatched");
  });

  it("never DOWNGRADES a verified booking", async () => {
    const lead = await makeLead({ bookingStatus: "confirmed", bookingId: "booking-1" });
    const outcome = await recordBookingPending(lead.id, {
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE99999"),
    });
    expect(outcome).toEqual({ status: "confirmed", bookingId: "booking-1" });
    expect(await statusOf(lead.id)).toBe("confirmed");
  });

  it("THROUGH THE ROUTE: the browser's 'I booked' message cannot say confirmed", async () => {
    const lead = await makeLead();
    const session = await createBookingSession(lead.id);
    const res = await callSession({
      token: session!.token,
      action: "report",
      eventUri: uriFor.event("EVENT1234567"),
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE12345"),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { booking: { status: string } };
    expect(body.booking.status).toBe("pending_verification");
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });
});

/* ========================================================================== */

describe("THE WEBHOOK REFUSES EVERYTHING WITH NO SIGNING KEY, and writes nothing", () => {
  it("answers 503 verification_not_configured and names what is missing", async () => {
    const res = await callWebhook(
      createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }),
    );
    expect(res.status).toBe(503);
    const body = (await res.json()) as { code: string; requires: string[] };
    expect(body.code).toBe("verification_not_configured");
    expect(body.requires).toContain(BOOKING_ENV.webhookSigningKey);
    expect(body.requires).toContain(BOOKING_ENV.eventTypeUri);
  });

  it("writes NOTHING — the pending lead it names is untouched", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderEventId: "EVENT1234567",
      bookingProviderInviteeId: "INVITEE12345",
    });
    const before = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    const res = await callWebhook(
      createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }),
    );
    expect(res.status).toBe(503);
    const after = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(after.bookingStatus).toBe("pending_verification");
    expect(after.updatedAt.getTime()).toBe(before.updatedAt.getTime());
  });

  it("refuses an UNSIGNED request too — no header is not a pass", async () => {
    const res = await callWebhook(
      createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }),
      null,
    );
    expect(res.status).toBe(503);
  });
});

describe("THE WEBHOOK with a key wired refuses a FORGERY and writes nothing", () => {
  beforeEach(() => wireWebhook());

  it("a request with NO signature header is refused 401", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderInviteeId: "INVITEE12345",
    });
    const res = await callWebhook(
      createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }),
      null,
    );
    expect(res.status).toBe(401);
    expect((await res.json()).code).toBe("missing_signature");
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });

  it("a request signed with the WRONG KEY is refused 401 and writes nothing", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderInviteeId: "INVITEE12345",
    });
    const payload = createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" });
    const body = JSON.stringify(payload);
    const t = Math.floor(Date.now() / 1000);
    const forged = `t=${t},v1=${createHmac("sha256", "attacker-key").update(`${t}.${body}`).digest("hex")}`;
    const res = await callWebhook(payload, forged);
    expect(res.status).toBe(401);
    expect((await res.json()).code).toBe("bad_signature");
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });

  it("a body EDITED after signing is refused — the signature is over the raw bytes", async () => {
    const original = createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" });
    const signature = signatureFor(JSON.stringify(original));
    const swapped = createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE00000" });
    const res = await callWebhook(swapped, signature);
    expect(res.status).toBe(401);
  });

  it("a REPLAY from outside the freshness window is refused", async () => {
    const payload = createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" });
    const old = new Date(Date.now() - 60 * 60 * 1000);
    const res = await callWebhook(payload, signatureFor(JSON.stringify(payload), old));
    expect(res.status).toBe(401);
    expect((await res.json()).code).toBe("stale");
  });

  it("an AUTHENTIC message about ANOTHER event type is ignored, not confirmed", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderInviteeId: "INVITEE12345",
    });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENT1234567",
        inviteeId: "INVITEE12345",
        eventType: "https://api.calendly.com/event_types/SOMEOTHEREVENT",
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).outcome).toBe("ignored");
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });

  it("a VERIFIED message confirms the matched lead, with the named timezone", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderInviteeId: "INVITEE12345",
      bookingProviderEventId: "EVENT1234567",
    });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENT1234567",
        inviteeId: "INVITEE12345",
        timezone: "Asia/Dubai",
        startTime: "2026-10-20T13:00:00.000000Z",
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).outcome).toBe("confirmed");
    const row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingStatus).toBe("confirmed");
    const appointment = bookingAppointment(row);
    /* stored UTC, read back with the invitee's own zone NAME and never an offset */
    expect(appointment.scheduledAt?.toISOString()).toBe("2026-10-20T13:00:00.000Z");
    expect(appointment.timeZone).toBe("Asia/Dubai");
    expect(appointment.teamTimeZone).toBe("Africa/Cairo");
  });

  it("a bogus timezone is DROPPED rather than stored as if it were a zone", async () => {
    const lead = await makeLead({ bookingProviderInviteeId: "INVITEE12345" });
    await callWebhook(
      createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345", timezone: "UTC+3" }),
    );
    const row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingStatus).toBe("confirmed");
    expect(row.bookingTimezone).toBeNull();
  });
});

/* ========================================================================== */

describe("rescheduling LINKS, it does not count twice", () => {
  beforeEach(() => wireWebhook());

  it("created-then-canceled: the replacement links and the predecessor's cancel is ignored", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderEventId: "EVENTOLD12345",
      bookingProviderInviteeId: "INVITEEOLD123",
    });
    const created = createdPayload({
      eventId: "EVENTNEW12345",
      inviteeId: "INVITEENEW123",
      oldInvitee: uriFor.invitee("EVENTOLD12345", "INVITEEOLD123"),
    });
    const createdRes = await callWebhook(created);
    expect((await createdRes.json()).outcome).toBe("confirmed");

    let row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingStatus).toBe("confirmed");
    expect(row.bookingProviderEventId).toBe("EVENTNEW12345");
    expect(row.bookingProviderInviteeId).toBe("INVITEENEW123");
    expect(row.bookingRescheduledFromId).toBe("EVENTOLD12345");
    const bookingId = row.bookingId;

    /* the OTHER half of the provider's two-event move: the predecessor is
       canceled. Counting it would cancel a call that is actually live. */
    const canceledRes = await callWebhook(
      canceledPayload({ eventId: "EVENTOLD12345", inviteeId: "INVITEEOLD123" }),
    );
    expect((await canceledRes.json()).reason).toBe("cancellation_of_rescheduled_predecessor");

    row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingStatus).toBe("confirmed");
    /* ONE booking lifecycle, not two */
    expect(row.bookingId).toBe(bookingId);
  });

  it("canceled-then-created, the other order: it still ends as ONE confirmed booking", async () => {
    const lead = await makeLead({
      bookingStatus: "confirmed",
      bookingProviderEventId: "EVENTOLD12345",
      bookingProviderInviteeId: "INVITEEOLD123",
      bookingId: "booking-lineage",
    });
    await callWebhook(canceledPayload({ eventId: "EVENTOLD12345", inviteeId: "INVITEEOLD123" }));
    expect(await statusOf(lead.id)).toBe("canceled");

    await callWebhook(
      createdPayload({
        eventId: "EVENTNEW12345",
        inviteeId: "INVITEENEW123",
        oldInvitee: uriFor.invitee("EVENTOLD12345", "INVITEEOLD123"),
      }),
    );
    const row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingStatus).toBe("confirmed");
    expect(row.bookingRescheduledFromId).toBe("EVENTOLD12345");
    expect(row.bookingId).toBe("booking-lineage");
  });

  it("a first booking claims NO predecessor", async () => {
    const lead = await makeLead({ bookingProviderInviteeId: "INVITEE12345" });
    await callWebhook(createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }));
    const row = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(row.bookingRescheduledFromId).toBeNull();
  });

  it("the SAME created event delivered twice changes nothing the second time", async () => {
    const lead = await makeLead({ bookingProviderInviteeId: "INVITEE12345" });
    const payload = createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" });
    await callWebhook(payload);
    const first = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    const second = await callWebhook(payload);
    expect((await second.json()).reason).toBe("already_confirmed");
    const after = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(after.bookingId).toBe(first.bookingId);
    expect(after.updatedAt.getTime()).toBe(first.updatedAt.getTime());
  });
});

describe("cancellation is idempotent", () => {
  beforeEach(() => wireWebhook());

  it("cancels once, and a redelivery is a no-op", async () => {
    const lead = await makeLead({
      bookingStatus: "confirmed",
      bookingProviderEventId: "EVENT1234567",
      bookingProviderInviteeId: "INVITEE12345",
      bookingId: "booking-cancel",
    });
    const payload = canceledPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" });
    const first = await callWebhook(payload);
    expect((await first.json()).outcome).toBe("canceled");
    const afterFirst = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(afterFirst.bookingStatus).toBe("canceled");
    /* the lineage and the provider ids SURVIVE a cancellation — the sales team
       still has to be able to see which call was called off */
    expect(afterFirst.bookingId).toBe("booking-cancel");
    expect(afterFirst.bookingProviderInviteeId).toBe("INVITEE12345");

    const second = await callWebhook(payload);
    expect((await second.json()).reason).toBe("already_canceled");
    const afterSecond = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(afterSecond.updatedAt.getTime()).toBe(afterFirst.updatedAt.getTime());
  });
});

describe("unmatched and direct bookings go to REVIEW, never to qualified", () => {
  beforeEach(() => wireWebhook());

  it("a booking nobody applied for is reported unmatched and confirms nothing", async () => {
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENTDIRECT12",
        inviteeId: "INVITEEDIRECT",
        email: "walkin@example.test",
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).outcome).toBe("unmatched");
    expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(0);
  });

  it("an EMAIL-ONLY match is a weak match: review, not confirmed", async () => {
    const lead = await makeLead({ email: "shared@example.test" });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENTWEAK1234",
        inviteeId: "INVITEEWEAK12",
        email: "Shared@Example.test",
      }),
    );
    const body = (await res.json()) as { outcome: string; reason: string };
    expect(body.outcome).toBe("review");
    expect(body.reason).toBe("weak_match_email_only");
    expect(await statusOf(lead.id)).toBe("unmatched");
  });

  it("a CORRELATION REF is a strong match and may confirm", async () => {
    const lead = await makeLead({ email: null });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENTREF12345",
        inviteeId: "INVITEEREF123",
        ref: bookingCorrelationRef(lead.id),
      }),
    );
    expect((await res.json()).outcome).toBe("confirmed");
    expect(await statusOf(lead.id)).toBe("confirmed");
  });

  it("a FORGED correlation ref matches nobody", async () => {
    const lead = await makeLead({ email: null });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENTREF12345",
        inviteeId: "INVITEEREF123",
        ref: "0".repeat(32),
      }),
    );
    expect((await res.json()).outcome).toBe("unmatched");
    expect(await statusOf(lead.id)).toBe("none");
  });

  it("a weak match never downgrades an already confirmed booking", async () => {
    const lead = await makeLead({
      email: "shared@example.test",
      bookingStatus: "confirmed",
      bookingId: "booking-keep",
    });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENTWEAK1234",
        inviteeId: "INVITEEWEAK12",
        email: "shared@example.test",
      }),
    );
    expect((await res.json()).reason).toBe("confirmed_not_downgraded");
    expect(await statusOf(lead.id)).toBe("confirmed");
  });
});

/* ========================================================================== */

describe("the verify route is admin-guarded and reports NOT CONFIGURED", () => {
  it("an anonymous caller gets 401 and a non-ByteForce role gets 403", async () => {
    const lead = await makeLead({ bookingStatus: "pending_verification" });
    signedIn(null);
    expect(
      (
        await verifyPost(
          new Request("http://localhost/api/landing/booking/verify", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ leadId: lead.id }),
          }),
        )
      ).status,
    ).toBe(401);

    for (const role of ["bsystems_sales", "bsystems_agent", "bsystems_partner", "bsystems_data_entry"] as Role[]) {
      const user = await makeUser([role]);
      signedIn(user);
      const res = await verifyPost(
        new Request("http://localhost/api/landing/booking/verify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ leadId: lead.id }),
        }),
      );
      expect(res.status, role).toBe(403);
    }
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });

  it("ByteForce staff get 503 verification_not_configured, and the lead stays PENDING", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderEventId: "EVENT1234567",
    });
    const user = await makeUser(["byteforce_staff"]);
    signedIn(user);
    const res = await verifyPost(
      new Request("http://localhost/api/landing/booking/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ leadId: lead.id }),
      }),
    );
    expect(res.status).toBe(503);
    const body = (await res.json()) as { code: string; requires: string[]; bookingStatus: string };
    expect(body.code).toBe("verification_not_configured");
    expect(body.requires).toContain(BOOKING_ENV.apiToken);
    expect(body.bookingStatus).toBe("pending_verification");
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });

  it("the founder's own account reaches it (bsystems_admin + byteforce_staff)", async () => {
    const founder = await makeUser(["bsystems_admin", "byteforce_staff"]);
    signedIn(founder);
    const res = await verifyGet(new Request("http://localhost/api/landing/booking/verify"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { verification: { configured: boolean; missing: string[] } };
    expect(body.verification.configured).toBe(false);
    expect(body.verification.missing.length).toBeGreaterThan(0);
  });

  it("reconcileBooking leaves the lead exactly as pending as it was", async () => {
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderEventId: "EVENT1234567",
    });
    const before = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    const result = await reconcileBooking(lead.id);
    expect(result.status).toBe("not_configured");
    const after = await db.landingLead.findUniqueOrThrow({ where: { id: lead.id } });
    expect(after.updatedAt.getTime()).toBe(before.updatedAt.getTime());
    expect(after.bookingStatus).toBe("pending_verification");
  });

  it("with a token wired it builds the ALLOWLISTED url and still refuses to claim a result", async () => {
    process.env[BOOKING_ENV.apiToken] = "cal_test_token";
    process.env[BOOKING_ENV.eventTypeUri] = EVENT_TYPE_URI;
    const lead = await makeLead({
      bookingStatus: "pending_verification",
      bookingProviderEventId: "EVENT1234567",
    });
    const result = await reconcileBooking(lead.id);
    expect(result.status).toBe("call_not_implemented");
    expect(result).toMatchObject({
      url: "https://api.calendly.com/scheduled_events/EVENT1234567",
    });
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });
});

/* ========================================================================== */

describe("THE CLAIM: with no verification credential, `confirmed` is UNREACHABLE", () => {
  /* This is the test the founder is relying on. It drives every public entry
     point of the booking layer — including the ones an attacker reaches — with
     NO credential set, and then reads the whole table. */
  it("no entry point can produce a confirmed booking", async () => {
    clearCredentials();
    const lead = await makeLead({ route: "qualified" });

    /* 1. the honest visitor path, start to finish */
    const session = await createBookingSession(lead.id);
    await callSession({ token: session!.token, action: "exchange" });
    await callSession({
      token: session!.token,
      action: "report",
      eventUri: uriFor.event("EVENT1234567"),
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE12345"),
    });
    await recordBookingPending(lead.id, {
      inviteeUri: uriFor.invitee("EVENT1234567", "INVITEE12345"),
    });

    /* 2. an UNSIGNED webhook claiming the booking is confirmed */
    const unsigned = await callWebhook(
      createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }),
      null,
    );
    expect(unsigned.status).toBe(503);

    /* 3. a webhook signed with a key the attacker chose */
    const payload = createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" });
    const body = JSON.stringify(payload);
    const t = Math.floor(Date.now() / 1000);
    const forged = await callWebhook(
      payload,
      `t=${t},v1=${createHmac("sha256", "attacker-key").update(`${t}.${body}`).digest("hex")}`,
    );
    expect(forged.status).toBe(503);

    /* 4. the admin reconciliation endpoint */
    const staff = await makeUser(["byteforce_staff"]);
    signedIn(staff);
    const reconcile = await verifyPost(
      new Request("http://localhost/api/landing/booking/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ leadId: lead.id }),
      }),
    );
    expect(reconcile.status).toBe(503);

    /* 5. the verdict, read off the table rather than off a return value */
    expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(0);
    expect(await statusOf(lead.id)).toBe("pending_verification");
  });

  it("evidence cannot be obtained with no key, so applyVerifiedBookingEvent cannot be called", async () => {
    clearCredentials();
    const payload = createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" });
    const result = verifyWebhookSignature(JSON.stringify(payload), signatureFor(JSON.stringify(payload)));
    expect(result).toEqual({ ok: false, reason: "not_configured" });
  });

  it("and even a FABRICATED evidence object is refused at the write — the runtime lock", async () => {
    clearCredentials();
    const lead = await makeLead({ bookingProviderInviteeId: "INVITEE12345" });
    /* `VerifiedBookingEvidence` is branded with a symbol booking.ts never
       exports, so this cast is the closest a caller can come to forging one —
       and `writeConfirmed` re-asks the credential accessors at write time, so
       it is refused anyway. Both locks, demonstrated. */
    const fabricated = {
      channel: "webhook_signature",
      at: new Date(),
    } as unknown as VerifiedBookingEvidence;
    const outcome = await applyVerifiedBookingEvent(
      fabricated,
      createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }),
    );
    /* it never even reaches the write: with no event-type pin the message
       cannot be shown to be about our call */
    expect(outcome.outcome).toBe("ignored");
    expect(await statusOf(lead.id)).toBe("none");

    /* pin the event type but give it no CREDENTIAL — now the match succeeds and
       the runtime lock inside the write is the thing that refuses */
    process.env[BOOKING_ENV.eventTypeUri] = EVENT_TYPE_URI;
    await expect(
      applyVerifiedBookingEvent(
        fabricated,
        createdPayload({ eventId: "EVENT1234567", inviteeId: "INVITEE12345" }),
      ),
    ).rejects.toThrow(/not configured/i);
    expect(await statusOf(lead.id)).toBe("none");
  });
});

/* ========================================================================== */

describe("THE BOOKING-CONFIRMATION HIJACK: one identifier, one application", () => {
  /* THE AUDIT'S MOST SERIOUS FINDING, reproduced as a test and then refused.

     The identifiers the embed reports arrive from a BROWSER, and the invitee
     uuid is the one inside the cancel/reschedule link of the provider's own
     confirmation e-mail - so a forwarded mail is enough to learn somebody
     else's. The exploit was: a second application writes the first one's
     event/invitee ids onto itself, a genuinely-signed `invitee.created`
     arrives, and the ATTACKER ends `confirmed` carrying the victim's real
     appointment time while the real booker stays `pending_verification`. */
  beforeEach(() => wireWebhook());

  const VICTIM_EVENT = "EVENTVICTIM01";
  const VICTIM_INVITEE = "INVITEEVICTIM1";

  /** the honest booker: reports his booking through his own session token */
  async function victimBooks() {
    const victim = await makeLead();
    const session = await createBookingSession(victim.id);
    await callSession({
      token: session!.token,
      action: "report",
      eventUri: uriFor.event(VICTIM_EVENT),
      inviteeUri: uriFor.invitee(VICTIM_EVENT, VICTIM_INVITEE),
    });
    return victim;
  }

  /** the attacker: his own qualified application, his own valid token, and the
      victim's identifiers in the message his browser sends */
  async function attackerClaims(eventId: string, inviteeId: string) {
    const attacker = await makeLead();
    const session = await createBookingSession(attacker.id);
    const res = await callSession({
      token: session!.token,
      action: "report",
      eventUri: uriFor.event(eventId),
      inviteeUri: uriFor.invitee(eventId, inviteeId),
    });
    return { attacker, res };
  }

  it("lead A cannot claim lead B's identifiers and be confirmed in his place", async () => {
    const victim = await victimBooks();
    const { attacker, res } = await attackerClaims(VICTIM_EVENT, VICTIM_INVITEE);

    /* the claim is refused SILENTLY: he is told what any pending booking is
       told, and his row carries none of the victim's identifiers */
    expect(res.status).toBe(200);
    const attackerRow = await db.landingLead.findUnique({ where: { id: attacker.id } });
    expect(attackerRow!.bookingProviderEventId).toBeNull();
    expect(attackerRow!.bookingProviderInviteeId).toBeNull();
    expect(attackerRow!.bookingStatus).toBe("pending_verification");

    /* the victim keeps them */
    const victimRow = await db.landingLead.findUnique({ where: { id: victim.id } });
    expect(victimRow!.bookingProviderEventId).toBe(VICTIM_EVENT);
    expect(victimRow!.bookingProviderInviteeId).toBe(VICTIM_INVITEE);

    /* and now the genuinely-signed delivery arrives */
    const hook = await callWebhook(
      createdPayload({ eventId: VICTIM_EVENT, inviteeId: VICTIM_INVITEE }),
    );
    const body = (await hook.json()) as { outcome: string; leadId: string };
    expect(body.outcome).toBe("confirmed");
    expect(body.leadId).toBe(victim.id);

    expect(await statusOf(victim.id)).toBe("confirmed");
    expect(await statusOf(attacker.id)).toBe("pending_verification");
    expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(1);
  });

  it("the refusal is NOT AN EXISTENCE ORACLE - contested and fresh answer the same", async () => {
    await victimBooks();

    const contested = await attackerClaims(VICTIM_EVENT, VICTIM_INVITEE);
    const fresh = await attackerClaims("EVENTFRESH001", "INVITEEFRESH1");

    /* the refusal really happened: one row got its ids, the other did not */
    const contestedRow = await db.landingLead.findUnique({
      where: { id: contested.attacker.id },
    });
    const freshRow = await db.landingLead.findUnique({ where: { id: fresh.attacker.id } });
    expect(contestedRow!.bookingProviderInviteeId).toBeNull();
    expect(freshRow!.bookingProviderInviteeId).toBe("INVITEEFRESH1");

    /* and the two callers cannot tell which of them was refused */
    expect(contested.res.status).toBe(fresh.res.status);
    expect(await contested.res.text()).toBe(await fresh.res.text());
  });

  it("an application that already holds an identifier keeps it when another reports it", async () => {
    const victim = await victimBooks();
    /* the attacker books for real FIRST, so he has identifiers of his own, and
       then tries to swap them for the victim's */
    const attacker = await makeLead();
    const session = await createBookingSession(attacker.id);
    await callSession({
      token: session!.token,
      action: "report",
      eventUri: uriFor.event("EVENTATTACK01"),
      inviteeUri: uriFor.invitee("EVENTATTACK01", "INVITEEATTACK1"),
    });
    await callSession({
      token: session!.token,
      action: "report",
      eventUri: uriFor.event(VICTIM_EVENT),
      inviteeUri: uriFor.invitee(VICTIM_EVENT, VICTIM_INVITEE),
    });

    const attackerRow = await db.landingLead.findUnique({ where: { id: attacker.id } });
    expect(attackerRow!.bookingProviderEventId).toBe("EVENTATTACK01");
    expect(attackerRow!.bookingProviderInviteeId).toBe("INVITEEATTACK1");
    const victimRow = await db.landingLead.findUnique({ where: { id: victim.id } });
    expect(victimRow!.bookingProviderInviteeId).toBe(VICTIM_INVITEE);
  });

  it("THE DATABASE enforces it, not only this module", async () => {
    await makeLead({
      bookingProviderEventId: "EVENTDBLEVEL1",
      bookingProviderInviteeId: "INVITEEDBLEV1",
    });

    /* the client's own path */
    await expect(makeLead({ bookingProviderEventId: "EVENTDBLEVEL1" })).rejects.toMatchObject({
      code: "P2002",
    });
    await expect(makeLead({ bookingProviderInviteeId: "INVITEEDBLEV1" })).rejects.toMatchObject({
      code: "P2002",
    });

    /* and RAW SQL, which knows nothing about this module: a second row given
       the same identifier is refused by Postgres itself */
    const other = await makeLead();
    await expect(
      db.$executeRawUnsafe(
        `UPDATE "LandingLead" SET "bookingProviderEventId" = 'EVENTDBLEVEL1' WHERE "id" = $1`,
        other.id,
      ),
    ).rejects.toThrow(/unique|duplicate/i);
    await expect(
      db.$executeRawUnsafe(
        `UPDATE "LandingLead" SET "bookingProviderInviteeId" = 'INVITEEDBLEV1' WHERE "id" = $1`,
        other.id,
      ),
    ).rejects.toThrow(/unique|duplicate/i);

    /* the indexes exist, are UNIQUE, and are the two booking identifier
       columns - read off the catalogue rather than off the schema file */
    const indexes = await db.$queryRawUnsafe<{ indexname: string; indexdef: string }[]>(
      `SELECT indexname, indexdef FROM pg_indexes
        WHERE tablename = 'LandingLead' AND indexdef LIKE '%bookingProvider%'
        ORDER BY indexname`,
    );
    expect(indexes.map((i) => i.indexname)).toEqual([
      "LandingLead_bookingProviderEventId_key",
      "LandingLead_bookingProviderInviteeId_key",
    ]);
    for (const index of indexes) expect(index.indexdef).toMatch(/CREATE UNIQUE INDEX/);
  });

  it("NULL is the common case and stays unconstrained - unbooked applications coexist", async () => {
    /* the reason the index is safe on this column at all: in Postgres a unique
       index treats NULLs as distinct, so the thousands of applications that
       never book do not collide with each other. */
    await makeLead();
    await makeLead();
    await makeLead();
    expect(
      await db.landingLead.count({ where: { bookingProviderEventId: null } }),
    ).toBeGreaterThanOrEqual(3);
  });

  it("the hijack cannot confirm anybody with NO verification credential either", async () => {
    clearCredentials();
    const victim = await victimBooks();
    const { attacker } = await attackerClaims(VICTIM_EVENT, VICTIM_INVITEE);
    const hook = await callWebhook(
      createdPayload({ eventId: VICTIM_EVENT, inviteeId: VICTIM_INVITEE }),
    );
    expect(hook.status).toBe(503);
    expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(0);
    expect(await statusOf(victim.id)).toBe("pending_verification");
    expect(await statusOf(attacker.id)).toBe("pending_verification");
  });
});

/* ========================================================================== */

describe("`confirmed` needs a route that STILL allows it, on every path", () => {
  /* Brief §12: "never report them as qualified solely because they exist on the
     calendar". The strong-match paths used to skip this check entirely, so a
     lead a reviewer had DOWNGRADED could still be flipped to confirmed. */
  beforeEach(() => wireWebhook());

  for (const route of ["not_fit", "manual_review", "later"] as const) {
    it(`a ${route} lead cannot be confirmed by a strong INVITEE-ID match`, async () => {
      const lead = await makeLead({
        route,
        routeReason: "budget",
        bookingStatus: "pending_verification",
        bookingProviderEventId: "EVENTROUTE001",
        bookingProviderInviteeId: "INVITEEROUTE01",
      });
      const res = await callWebhook(
        createdPayload({ eventId: "EVENTROUTE001", inviteeId: "INVITEEROUTE01" }),
      );
      const body = (await res.json()) as { outcome: string; reason: string; leadId: string };
      expect(body.outcome).toBe("review");
      expect(body.reason).toBe("route_not_confirmable");
      expect(body.leadId).toBe(lead.id);
      expect(await statusOf(lead.id)).toBe("unmatched");
      expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(0);
    });
  }

  it("a not_fit lead cannot be confirmed by a strong EVENT-ID match either", async () => {
    const lead = await makeLead({
      route: "not_fit",
      routeReason: "service",
      bookingStatus: "pending_verification",
      bookingProviderEventId: "EVENTROUTE002",
    });
    const res = await callWebhook(
      createdPayload({ eventId: "EVENTROUTE002", inviteeId: "INVITEEROUTE02" }),
    );
    expect((await res.json()).outcome).toBe("review");
    expect(await statusOf(lead.id)).toBe("unmatched");
    expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(0);
  });

  it("a not_fit lead cannot be confirmed by a strong CORRELATION-REF match either", async () => {
    const lead = await makeLead({ route: "not_fit", routeReason: "market", email: null });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENTROUTE003",
        inviteeId: "INVITEEROUTE03",
        ref: bookingCorrelationRef(lead.id),
      }),
    );
    expect((await res.json()).outcome).toBe("review");
    expect(await statusOf(lead.id)).toBe("unmatched");
    expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(0);
  });

  it("A REVIEWER DOWNGRADE AFTER A PENDING BOOKING prevents confirmation", async () => {
    const lead = await makeLead();
    const session = await createBookingSession(lead.id);
    await callSession({
      token: session!.token,
      action: "report",
      eventUri: uriFor.event("EVENTDOWNGRD1"),
      inviteeUri: uriFor.invitee("EVENTDOWNGRD1", "INVITEEDOWNGR1"),
    });
    expect(await statusOf(lead.id)).toBe("pending_verification");

    /* the reviewer looks at it and moves it out of the qualified bucket */
    await db.landingLead.update({
      where: { id: lead.id },
      data: {
        route: "not_fit",
        routeReason: "service",
        routeSource: "reviewer",
        reviewNote: "Asked for something we do not sell",
        reviewedAt: new Date(),
      },
    });

    const res = await callWebhook(
      createdPayload({ eventId: "EVENTDOWNGRD1", inviteeId: "INVITEEDOWNGR1" }),
    );
    const body = (await res.json()) as { outcome: string; reason: string };
    expect(body.outcome).toBe("review");
    expect(body.reason).toBe("route_not_confirmable");
    expect(await statusOf(lead.id)).toBe("unmatched");
    expect(await db.landingLead.count({ where: { bookingStatus: "confirmed" } })).toBe(0);
  });

  it("a reviewer who corrects a lead UP to qualified may still be confirmed", async () => {
    /* the rule is about the CURRENT route, not about who wrote it - a reviewer's
       audited correction must not cost a real booking its confirmation */
    const lead = await makeLead({ route: "manual_review", routeReason: "budget_unknown" });
    await db.landingLead.update({
      where: { id: lead.id },
      data: { route: "qualified", routeReason: null, routeSource: "reviewer" },
    });
    const res = await callWebhook(
      createdPayload({
        eventId: "EVENTUPGRADE1",
        inviteeId: "INVITEEUPGRAD1",
        ref: bookingCorrelationRef(lead.id),
      }),
    );
    expect((await res.json()).outcome).toBe("confirmed");
    expect(await statusOf(lead.id)).toBe("confirmed");
  });

  it("a route downgraded AFTER a confirmed booking is reported, never silently flipped", async () => {
    const lead = await makeLead({
      bookingStatus: "confirmed",
      bookingId: "booking-keep-2",
      bookingProviderEventId: "EVENTKEEP0001",
      bookingProviderInviteeId: "INVITEEKEEP001",
    });
    await db.landingLead.update({
      where: { id: lead.id },
      data: { route: "later", routeReason: "timing", routeSource: "reviewer" },
    });
    const res = await callWebhook(
      createdPayload({ eventId: "EVENTKEEP0002", inviteeId: "INVITEEKEEP001" }),
    );
    const body = (await res.json()) as { outcome: string; reason: string };
    expect(body.outcome).toBe("review");
    expect(body.reason).toBe("route_downgraded_after_confirmation");
    /* unchanged: a verified booking is not downgraded by a webhook */
    expect(await statusOf(lead.id)).toBe("confirmed");
  });
});
