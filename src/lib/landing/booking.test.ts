import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  BOOKING_API_ORIGIN,
  CONFIRMABLE_ROUTES,
  BOOKING_CORRELATION_PARAM,
  BOOKING_EMBED_ORIGIN,
  BOOKING_ENV,
  BOOKING_EVENT_URL,
  BOOKING_SESSION_TTL_MS,
  PROPOSED_AVAILABILITY,
  PROVIDER_API_PATHS,
  TEAM_TIME_ZONE,
  UNVERIFIED_PREFILL_PARAMS,
  VERIFIED_PREFILL_PARAMS,
  WEBHOOK_REPLAY_WINDOW_MS,
  assertProviderApiUrl,
  bookingCorrelationRef,
  bookingEmbedUrl,
  bookingPrefill,
  bookingVerificationConfigured,
  bookingWebhookSigningKey,
  bookingVerificationStatus,
  correlationRefMatches,
  isIanaTimeZone,
  mintBookingSessionToken,
  parseProviderUri,
  providerApiUrl,
  readBookingSessionToken,
  routeAllowsConfirmation,
  verifyWebhookSignature,
} from "./booking";

/* ============================================================================
   THE BOOKING LAYER, unit half — everything that needs no database.

   These tests exist to hold ONE claim up: a booking is confirmed only by
   evidence this server verified itself. Here that means the token cannot be
   forged or outlived, the signature check actually checks, and no url this
   server builds can leave the provider's origin. The database half of the same
   claim — "confirmed is unreachable with no credential" — is asserted in
   booking.integration.test.ts, against real rows.
   ========================================================================== */

const ENV_KEYS = [
  BOOKING_ENV.webhookSigningKey,
  BOOKING_ENV.apiToken,
  BOOKING_ENV.eventTypeUri,
  BOOKING_ENV.organizationUri,
  BOOKING_ENV.sessionSecret,
] as const;

const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const key of ENV_KEYS) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
  saved.AUTH_SECRET = process.env.AUTH_SECRET;
  /* the session token needs A secret; AUTH_SECRET is already mandatory for this
     application, and the booking layer falls back to it on purpose. */
  process.env.AUTH_SECRET = "booking-unit-test-secret";
});

afterEach(() => {
  for (const key of [...ENV_KEYS, "AUTH_SECRET"]) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("the founder's event configuration is the one that ships", () => {
  it("is the exact supplied URL, with the AA-safe colour pair", () => {
    expect(BOOKING_EVENT_URL).toBe(
      "https://calendly.com/byteforce/30min?text_color=231f20&primary_color=f15c24",
    );
    /* 231f20 is the ink and f15c24 the orange — the pair the contrast rule
       picks. White-on-orange is 3.34:1 and must never be configured here. */
    expect(BOOKING_EVENT_URL).toContain("text_color=231f20");
    expect(BOOKING_EVENT_URL).not.toContain("text_color=ffffff");
  });

  it("the postMessage origin is exact, not a suffix", () => {
    expect(BOOKING_EMBED_ORIGIN).toBe("https://calendly.com");
  });

  it("the team's zone comes from datetime.ts, never a UTC offset", () => {
    expect(TEAM_TIME_ZONE).toBe("Africa/Cairo");
    expect(PROPOSED_AVAILABILITY.timeZone).toBe("Africa/Cairo");
    /* the brief calls the availability a configuration input to confirm — it
       must not ship claiming to be confirmed */
    expect(PROPOSED_AVAILABILITY.confirmed).toBe(false);
  });
});

describe("the booking session token", () => {
  it("round-trips the lead it was minted for", () => {
    const token = mintBookingSessionToken("lead_abc");
    const read = readBookingSessionToken(token);
    expect(read.ok).toBe(true);
    expect(read.ok && read.leadId).toBe("lead_abc");
  });

  it("carries no contact data — only an id, a nonce and a deadline", () => {
    const token = mintBookingSessionToken("lead_abc");
    const decoded = Buffer.from(token.split(".")[1]!, "base64url").toString("utf8");
    for (const secret of ["Ibrahim", "ibrahim@example.test", "+201000000000", "ByteForce"]) {
      expect(decoded).not.toContain(secret);
    }
    expect(decoded.split(".")).toHaveLength(3);
  });

  it("mints a different token every time for the same lead", () => {
    expect(mintBookingSessionToken("lead_abc")).not.toBe(mintBookingSessionToken("lead_abc"));
  });

  it("REFUSES a token whose payload was tampered with", () => {
    const token = mintBookingSessionToken("lead_abc");
    const [version, , signature] = token.split(".") as [string, string, string];
    /* re-point the token at somebody else's lead, keeping the signature */
    const forgedPayload = Buffer.from("lead_victim.aaaaaaaaaaaa." + (Date.now() + 60_000), "utf8")
      .toString("base64url");
    const read = readBookingSessionToken(`${version}.${forgedPayload}.${signature}`);
    expect(read).toEqual({ ok: false, reason: "bad_signature" });
  });

  it("REFUSES a token with no signature at all", () => {
    const token = mintBookingSessionToken("lead_abc");
    const [version, payload] = token.split(".") as [string, string];
    expect(readBookingSessionToken(`${version}.${payload}.`)).toEqual({
      ok: false,
      reason: "bad_signature",
    });
    expect(readBookingSessionToken(`${version}.${payload}`)).toEqual({
      ok: false,
      reason: "malformed",
    });
  });

  it("REFUSES a token signed with a different secret", () => {
    const token = mintBookingSessionToken("lead_abc");
    process.env.AUTH_SECRET = "a-completely-different-secret";
    expect(readBookingSessionToken(token)).toEqual({ ok: false, reason: "bad_signature" });
  });

  it("REFUSES an expired token", () => {
    const minted = new Date("2026-10-13T09:00:00.000Z");
    const token = mintBookingSessionToken("lead_abc", minted);
    const justInside = new Date(minted.getTime() + BOOKING_SESSION_TTL_MS - 1000);
    const justOutside = new Date(minted.getTime() + BOOKING_SESSION_TTL_MS + 1000);
    expect(readBookingSessionToken(token, justInside).ok).toBe(true);
    expect(readBookingSessionToken(token, justOutside)).toEqual({ ok: false, reason: "expired" });
  });

  it("checks the SIGNATURE before the expiry, so a forgery cannot hide as 'expired'", () => {
    const minted = new Date("2026-10-13T09:00:00.000Z");
    const [version, , signature] = mintBookingSessionToken("lead_abc", minted).split(".") as [
      string,
      string,
      string,
    ];
    const longLived = Buffer.from("lead_abc.nonce00000000." + (minted.getTime() + 10 ** 10), "utf8")
      .toString("base64url");
    expect(readBookingSessionToken(`${version}.${longLived}.${signature}`, minted).ok).toBe(false);
    expect(
      readBookingSessionToken(`${version}.${longLived}.${signature}`, minted),
    ).toEqual({ ok: false, reason: "bad_signature" });
  });

  it("REFUSES rubbish, a wrong version and a non-canonical encoding", () => {
    expect(readBookingSessionToken("").ok).toBe(false);
    expect(readBookingSessionToken("not-a-token")).toEqual({ ok: false, reason: "malformed" });
    const token = mintBookingSessionToken("lead_abc");
    const [, payload, signature] = token.split(".") as [string, string, string];
    expect(readBookingSessionToken(`v2.${payload}.${signature}`)).toEqual({
      ok: false,
      reason: "malformed",
    });
    /* base64 padding is a second spelling of the same bytes; accepting it would
       accept a string whose signature was computed over the canonical one */
    expect(readBookingSessionToken(`v1.${payload}==.${signature}`).ok).toBe(false);
  });

  it("the TTL is thirty minutes — one sitting", () => {
    expect(BOOKING_SESSION_TTL_MS).toBe(30 * 60 * 1000);
  });
});

describe("prefill: what is sent and what is honestly not", () => {
  it("sends only the documented name/email parameters", () => {
    expect(VERIFIED_PREFILL_PARAMS).toEqual(["name", "email"]);
    const url = new URL(bookingEmbedUrl({ name: "Ali Hassan", email: "ali@example.test" }));
    expect(url.searchParams.get("name")).toBe("Ali Hassan");
    expect(url.searchParams.get("email")).toBe("ali@example.test");
    /* the founder's colours survive prefill */
    expect(url.searchParams.get("primary_color")).toBe("f15c24");
    expect(url.searchParams.get("text_color")).toBe("231f20");
  });

  it("NEVER sends a1..a4 — the live event's questions have not been inspected", () => {
    const url = new URL(bookingEmbedUrl({ name: "Ali Hassan", email: "ali@example.test" }));
    for (const param of UNVERIFIED_PREFILL_PARAMS) {
      expect(url.searchParams.has(param)).toBe(false);
    }
    const prefill = bookingPrefill({ name: "Ali Hassan", email: "ali@example.test" });
    expect(prefill.unverified.mapped).toBeNull();
    expect(prefill.unverified.customQuestionParams).toEqual(["a1", "a2", "a3", "a4"]);
    expect(prefill.unverified.reason).toMatch(/UNVERIFIED/);
  });

  it("omits an absent email rather than sending a blank one", () => {
    const url = new URL(bookingEmbedUrl({ name: "Ali Hassan", email: null }));
    expect(url.searchParams.has("email")).toBe(false);
    expect(bookingPrefill({ name: "Ali Hassan", email: null }).verified.email).toBeNull();
  });
});

describe("the correlation ref", () => {
  it("is stable, so a retry or a reschedule still matches", () => {
    expect(bookingCorrelationRef("lead_abc")).toBe(bookingCorrelationRef("lead_abc"));
  });

  it("is NOT the lead id, and names nobody", () => {
    const ref = bookingCorrelationRef("lead_abc");
    expect(ref).not.toContain("lead_abc");
    expect(ref.length).toBe(32);
  });

  it("cannot be reused for another lead", () => {
    const ref = bookingCorrelationRef("lead_abc");
    expect(correlationRefMatches("lead_abc", ref)).toBe(true);
    expect(correlationRefMatches("lead_other", ref)).toBe(false);
  });

  it("travels in its own parameter — never utm_content (brief §13)", () => {
    expect(BOOKING_CORRELATION_PARAM).not.toBe("utm_content");
  });
});

describe("provider URIs are parsed, never trusted", () => {
  it("accepts the provider's own scheduled-event and invitee uris", () => {
    expect(
      parseProviderUri("https://api.calendly.com/scheduled_events/EVENT123456", "scheduled_events"),
    ).toBe("EVENT123456");
    expect(
      parseProviderUri(
        "https://api.calendly.com/scheduled_events/EVENT123456/invitees/INVITEE78901",
        "invitees",
      ),
    ).toBe("INVITEE78901");
  });

  it("REJECTS a look-alike host, a plain http uri and a foreign host", () => {
    for (const uri of [
      "https://api.calendly.com.evil.test/scheduled_events/EVENT123456",
      "https://evil.test/scheduled_events/EVENT123456",
      "http://api.calendly.com/scheduled_events/EVENT123456",
      "https://notcalendly.com/scheduled_events/EVENT123456",
      "//api.calendly.com/scheduled_events/EVENT123456",
      "javascript:alert(1)",
      "",
    ]) {
      expect(parseProviderUri(uri, "scheduled_events"), uri).toBeNull();
    }
  });

  it("REJECTS a uri whose id is a traversal or the wrong collection", () => {
    expect(parseProviderUri("https://api.calendly.com/scheduled_events/..", "scheduled_events")).toBeNull();
    expect(parseProviderUri("https://api.calendly.com/scheduled_events", "scheduled_events")).toBeNull();
    expect(parseProviderUri("https://api.calendly.com/event_types/ET123456", "scheduled_events")).toBeNull();
  });
});

describe("THE HOST ALLOWLIST — this server never fetches an address a caller chose", () => {
  it("builds a url only from an expected id, on the pinned origin", () => {
    const url = providerApiUrl("/scheduled_events/:id", "EVENT123456");
    expect(url.origin).toBe(BOOKING_API_ORIGIN);
    expect(url.pathname).toBe("/scheduled_events/EVENT123456");
  });

  it("refuses an id that is not an id", () => {
    for (const id of ["", "..", "../../tokens", "a", "x".repeat(200), "has space", "a/b"]) {
      expect(() => providerApiUrl("/scheduled_events/:id", id), id).toThrow();
    }
  });

  it("REJECTS an attacker-supplied URL", () => {
    for (const url of [
      "https://evil.test/scheduled_events/EVENT123456",
      "https://api.calendly.com.evil.test/scheduled_events/EVENT123456",
      "http://api.calendly.com/scheduled_events/EVENT123456",
      "https://api.calendly.com:8443/scheduled_events/EVENT123456",
      "https://user:pass@evil.test/scheduled_events/EVENT123456",
      "file:///etc/passwd",
      "http://169.254.169.254/latest/meta-data/",
      "not a url at all",
    ]) {
      expect(() => assertProviderApiUrl(url), url).toThrow();
    }
  });

  it("REJECTS a path outside the allowlist even on the right host", () => {
    for (const url of [
      "https://api.calendly.com/users/me",
      "https://api.calendly.com/organization_memberships",
      "https://api.calendly.com/scheduled_events/EVENT123456/../../users/me",
      "https://api.calendly.com/",
    ]) {
      expect(() => assertProviderApiUrl(url), url).toThrow();
    }
  });

  it("accepts every template it publishes, and only those", () => {
    for (const template of PROVIDER_API_PATHS) {
      const built = providerApiUrl(template, "EVENT123456");
      expect(() => assertProviderApiUrl(built)).not.toThrow();
    }
  });
});

describe("THE WEBHOOK SIGNATURE", () => {
  const body = JSON.stringify({ event: "invitee.created", payload: {} });

  it("with NO KEY CONFIGURED it refuses, and says exactly why", () => {
    expect(bookingWebhookSigningKey()).toBeNull();
    expect(verifyWebhookSignature(body, "t=1,v1=deadbeef")).toEqual({
      ok: false,
      reason: "not_configured",
    });
  });

  it("verification is reported as NOT configured on this machine", () => {
    expect(bookingVerificationConfigured()).toBe(false);
    const status = bookingVerificationStatus();
    expect(status.configured).toBe(false);
    expect(status.missing).toContain(BOOKING_ENV.webhookSigningKey);
    expect(status.missing).toContain(BOOKING_ENV.apiToken);
    expect(status.missing).toContain(BOOKING_ENV.eventTypeUri);
  });

  /* The real check, exercised by setting the variable HERE. This is what makes
     wiring a secret later a config change: the algorithm is already proved. */
  describe("with a key wired (the config change, simulated in-process)", () => {
    const key = "whsec_test_key";
    const now = new Date("2026-10-13T12:00:00.000Z");
    const sign = (at: Date, payload: string) => {
      const t = Math.floor(at.getTime() / 1000);
      return `t=${t},v1=${createHmac("sha256", key).update(`${t}.${payload}`).digest("hex")}`;
    };

    beforeEach(() => {
      process.env[BOOKING_ENV.webhookSigningKey] = key;
    });

    it("accepts a correctly signed, fresh body", () => {
      const result = verifyWebhookSignature(body, sign(now, body), now);
      expect(result.ok).toBe(true);
      expect(result.ok && result.evidence.channel).toBe("webhook_signature");
    });

    it("REFUSES a body that changed after it was signed", () => {
      const header = sign(now, body);
      const tampered = JSON.stringify({ event: "invitee.created", payload: { email: "x@y.test" } });
      expect(verifyWebhookSignature(tampered, header, now)).toEqual({
        ok: false,
        reason: "bad_signature",
      });
    });

    it("REFUSES a signature made with another key", () => {
      const t = Math.floor(now.getTime() / 1000);
      const wrong = `t=${t},v1=${createHmac("sha256", "not-the-key").update(`${t}.${body}`).digest("hex")}`;
      expect(verifyWebhookSignature(body, wrong, now)).toEqual({
        ok: false,
        reason: "bad_signature",
      });
    });

    it("REFUSES a missing or malformed header", () => {
      expect(verifyWebhookSignature(body, null, now)).toEqual({
        ok: false,
        reason: "missing_signature",
      });
      expect(verifyWebhookSignature(body, "garbage", now)).toEqual({
        ok: false,
        reason: "malformed_signature",
      });
      expect(verifyWebhookSignature(body, "t=notanumber,v1=abc", now)).toEqual({
        ok: false,
        reason: "malformed_signature",
      });
      expect(verifyWebhookSignature(body, "v1=abc", now)).toEqual({
        ok: false,
        reason: "malformed_signature",
      });
    });

    it("REFUSES a replay outside the freshness window", () => {
      const header = sign(now, body);
      const later = new Date(now.getTime() + WEBHOOK_REPLAY_WINDOW_MS + 1000);
      expect(verifyWebhookSignature(body, header, later)).toEqual({ ok: false, reason: "stale" });
      /* inside the window it is still good */
      const soon = new Date(now.getTime() + WEBHOOK_REPLAY_WINDOW_MS - 1000);
      expect(verifyWebhookSignature(body, header, soon).ok).toBe(true);
    });

    it("still refuses to call verification CONFIGURED without the event-type pin", () => {
      /* a signature proves WHO sent it; the pin proves WHICH event it is about */
      expect(bookingVerificationConfigured()).toBe(false);
      process.env[BOOKING_ENV.eventTypeUri] = "https://api.calendly.com/event_types/ET1234567";
      expect(bookingVerificationConfigured()).toBe(true);
    });
  });
});

describe("the timezone is a NAME, never an offset", () => {
  it("accepts real IANA zone names", () => {
    for (const zone of ["Africa/Cairo", "Asia/Dubai", "Europe/London", "UTC"]) {
      expect(isIanaTimeZone(zone), zone).toBe(true);
    }
  });

  it("rejects an offset, an abbreviation and rubbish", () => {
    for (const zone of ["+02:00", "GMT+2", "UTC+3", "", null, undefined, "Mars/Olympus"]) {
      expect(isIanaTimeZone(zone as string | null), String(zone)).toBe(false);
    }
  });
});

describe("the route rule that gates `confirmed`", () => {
  /* The rule itself, pure and in one place, because it is asked in three:
     when a calendar is handed out, when a browser reports a booking, and - the
     one the audit found missing - when a VERIFIED event is about to write
     `confirmed`. The database half is in booking.integration.test.ts. */
  it("admits `qualified` and nothing else", () => {
    expect(CONFIRMABLE_ROUTES).toEqual(["qualified"]);
    expect(routeAllowsConfirmation("qualified")).toBe(true);
    for (const route of ["not_fit", "later", "manual_review", "", "Qualified", "QUALIFIED"]) {
      expect(routeAllowsConfirmation(route)).toBe(false);
    }
  });

  it("refuses a missing route rather than defaulting to allowed", () => {
    expect(routeAllowsConfirmation(null)).toBe(false);
    expect(routeAllowsConfirmation(undefined)).toBe(false);
  });
});
