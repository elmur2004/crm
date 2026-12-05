import { beforeEach, describe, expect, it, vi } from "vitest";

/* `handleRoute` lives in `@/lib/auth/guards`, which imports the NextAuth
   runtime; the public routes never consult it, so it is stubbed by module path
   exactly as lead-storage.integration.test.ts does. */
const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn<() => Promise<{ user?: { id: string } } | null>>(),
}));
vi.mock("@/lib/auth/index", () => ({ auth: authMock }));

import { db } from "@/lib/db";
import { resetDb } from "@/tests/db-reset";
import { OPTIONS, POST, resetLandingRateLimiter } from "@/app/api/landing/lead/route";
import {
  OPTIONS as SESSION_OPTIONS,
  POST as SESSION_POST,
} from "@/app/api/landing/booking/session/route";
import { PRIVACY_VERSION } from "@/content/landing/form";
import { CONTENT_OFFER } from "@/content/landing/offers";

/* ============================================================================
   ADR-110 — THE WEBSITE SENDS, A FOREIGN PAGE DOES NOT.

   The landing pages moved to the company website, so every real application
   now arrives cross-origin. These tests drive the REAL route handlers with the
   headers a browser sends, against the real database:
     - from www.byteforceinc.com: the row is written and the answer is readable;
     - from any other site: 403 before the body is read, and NO row — including
       a text/plain "simple" request, which a browser sends without a preflight;
     - with no Origin at all (a server, curl): judged by the route's own rules.
   ========================================================================== */

const WEBSITE = "https://www.byteforceinc.com";

let seq = 0;
function application(): Record<string, unknown> {
  seq += 1;
  return {
    submission_key: `sub-cors-${seq}-00000000000000`,
    offer: "content",
    offer_version: CONTENT_OFFER.offerVersion,
    copy_version: CONTENT_OFFER.copyVersion,
    form_version: CONTENT_OFFER.formVersion,
    privacy_version: PRIVACY_VERSION,
    market: "egypt",
    currency: "EGP",
    need_detail: "monthly_production",
    budget_band: "60000_100000",
    timing: "within_30_days",
    decision_role: "owner",
    price_seen: true,
    interest: "monthly",
    contact: {
      name: "Test Applicant",
      company: "Test Company",
      whatsapp: "+201001112223",
    },
    request_contact: true,
    marketing_opt_in: false,
    price_context: { entry_threshold: 60_000, basis: "per_month", price_strings: ["from 60,000"] },
  };
}

function send(
  body: unknown,
  headers: Record<string, string>,
): Request {
  seq += 1;
  return new Request("http://crm.test/api/landing/lead", {
    method: "POST",
    headers: { "x-forwarded-for": `203.0.113.${seq % 250}`, host: "crm.test", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(async () => {
  await resetDb();
  resetLandingRateLimiter();
  process.env.AUTH_SECRET ??= "test-secret-for-landing-intake";
});

describe("POST /api/landing/lead across origins", () => {
  it("saves an application sent from the website and lets the page read the answer", async () => {
    const res = await POST(send(application(), { origin: WEBSITE, "content-type": "application/json" }));
    expect(res.status).toBe(201);
    expect(res.headers.get("access-control-allow-origin")).toBe(WEBSITE);
    expect(res.headers.get("vary")).toContain("Origin");
    expect(res.headers.get("cache-control")).toBe("no-store");
    const json = (await res.json()) as { saved: boolean; lead_id: string };
    expect(json.saved).toBe(true);
    expect(await db.landingLead.count()).toBe(1);
    expect((await db.landingLead.findUniqueOrThrow({ where: { id: json.lead_id } })).company).toBe("Test Company");
  });

  it("lets the website read a rejection too, not just the happy path", async () => {
    const res = await POST(send({ ...application(), offer: "nope" }, { origin: WEBSITE, "content-type": "application/json" }));
    expect(res.status).toBe(400);
    expect(res.headers.get("access-control-allow-origin")).toBe(WEBSITE);
    expect(await db.landingLead.count()).toBe(0);
  });

  it("refuses a foreign page with 403 and writes nothing — JSON or a text/plain simple request", async () => {
    for (const contentType of ["application/json", "text/plain;charset=UTF-8"]) {
      const res = await POST(send(application(), { origin: "https://evil.test", "content-type": contentType }));
      expect(res.status).toBe(403);
      expect(res.headers.get("access-control-allow-origin")).toBeNull();
      expect(await res.json()).toMatchObject({ code: "origin_not_allowed" });
    }
    expect(await db.landingLead.count()).toBe(0);
    expect(await db.landingLeadDelivery.count()).toBe(0);
  });

  it("still accepts a call with no Origin (a server or curl), judged by the route's own rules", async () => {
    const res = await POST(send(application(), { "content-type": "application/json" }));
    expect(res.status).toBe(201);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
    expect(await db.landingLead.count()).toBe(1);
  });

  it("answers the browser's preflight for the website, and not for anyone else", async () => {
    const preflight = (origin: string) =>
      OPTIONS(
        new Request("http://crm.test/api/landing/lead", {
          method: "OPTIONS",
          headers: { origin, "access-control-request-method": "POST", "access-control-request-headers": "content-type" },
        }),
      );
    const ok = await preflight(WEBSITE);
    expect(ok.status).toBe(204);
    expect(ok.headers.get("access-control-allow-origin")).toBe(WEBSITE);
    expect(ok.headers.get("access-control-allow-headers")).toBe("Content-Type");
    const no = await preflight("https://evil.test");
    expect(no.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("POST /api/landing/booking/session across origins", () => {
  it("refuses a foreign page before the token is even read", async () => {
    const res = await SESSION_POST(
      new Request("http://crm.test/api/landing/booking/session", {
        method: "POST",
        headers: { origin: "https://evil.test", host: "crm.test", "content-type": "application/json" },
        body: JSON.stringify({ token: "x".repeat(40), action: "exchange" }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it("lets the website read even a failed exchange, and answers its preflight", async () => {
    const res = await SESSION_POST(
      new Request("http://crm.test/api/landing/booking/session", {
        method: "POST",
        headers: { origin: WEBSITE, host: "crm.test", "content-type": "application/json" },
        body: JSON.stringify({ token: "x".repeat(40), action: "exchange" }),
      }),
    );
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.headers.get("access-control-allow-origin")).toBe(WEBSITE);

    const pre = await SESSION_OPTIONS(
      new Request("http://crm.test/api/landing/booking/session", { method: "OPTIONS", headers: { origin: WEBSITE } }),
    );
    expect(pre.status).toBe(204);
    expect(pre.headers.get("access-control-allow-origin")).toBe(WEBSITE);
  });
});
