import { describe, expect, it } from "vitest";
import {
  LANDING_ALLOWED_ORIGINS_ENV,
  LANDING_SITE_ORIGINS,
  allowedLandingOrigins,
  isAllowedLandingOrigin,
  landingCorsHeaders,
  landingPreflight,
  refuseForeignOrigin,
  withLandingCors,
} from "./cors";

/* ADR-110 — the intake's CORS rule, pure. The route-level proof (a real row
   from the website's origin, none from a foreign one) is in
   cors.integration.test.ts. */

const PROD = { NODE_ENV: "production" } as NodeJS.ProcessEnv;
const DEV = { NODE_ENV: "development" } as NodeJS.ProcessEnv;

function req(origin: string | null, extra: Record<string, string> = {}): Request {
  const headers: Record<string, string> = { ...extra };
  if (origin !== null) headers.origin = origin;
  return new Request("http://crm.test/api/landing/lead", { method: "POST", headers });
}

describe("the allowlist", () => {
  it("builds in the website's two production origins", () => {
    expect(LANDING_SITE_ORIGINS).toEqual(["https://www.byteforceinc.com", "https://byteforceinc.com"]);
    for (const o of LANDING_SITE_ORIGINS) expect(isAllowedLandingOrigin(o, PROD)).toBe(true);
  });

  it("compares by equality, never by suffix or prefix", () => {
    for (const o of [
      "https://www.byteforceinc.com.evil.test",
      "https://evil-byteforceinc.com",
      "http://www.byteforceinc.com",
      "https://www.byteforceinc.com:8443",
      "null",
    ]) {
      expect(isAllowedLandingOrigin(o, PROD)).toBe(false);
    }
  });

  it("adds exact origins from LANDING_ALLOWED_ORIGINS and drops anything that is not one", () => {
    const env = {
      NODE_ENV: "production",
      [LANDING_ALLOWED_ORIGINS_ENV]:
        " https://preview.byteforce.example/ , https://a.example/path, ftp://x.example, not a url,,https://b.example:8443",
    } as NodeJS.ProcessEnv;
    expect(allowedLandingOrigins(env)).toEqual([
      ...LANDING_SITE_ORIGINS,
      "https://preview.byteforce.example",
      "https://b.example:8443",
    ]);
    expect(isAllowedLandingOrigin("https://preview.byteforce.example", env)).toBe(true);
    expect(isAllowedLandingOrigin("https://a.example", env)).toBe(false);
  });

  it("allows localhost only outside production", () => {
    for (const o of ["http://localhost:3000", "http://127.0.0.1:3200", "http://localhost"]) {
      expect(isAllowedLandingOrigin(o, DEV)).toBe(true);
      expect(isAllowedLandingOrigin(o, PROD)).toBe(false);
    }
    expect(isAllowedLandingOrigin("http://localhost.evil.test", DEV)).toBe(false);
  });
});

describe("the headers", () => {
  it("answers an allowed origin with exactly that origin, no credentials, and Vary", () => {
    const h = landingCorsHeaders(req("https://www.byteforceinc.com"));
    expect(h["Access-Control-Allow-Origin"]).toBe("https://www.byteforceinc.com");
    expect(h["Access-Control-Allow-Methods"]).toBe("POST, OPTIONS");
    expect(h["Access-Control-Allow-Headers"]).toBe("Content-Type");
    expect(h.Vary).toBe("Origin");
    expect(h).not.toHaveProperty("Access-Control-Allow-Credentials");
  });

  it("gives a foreign or missing origin nothing but Vary", () => {
    expect(landingCorsHeaders(req("https://evil.test"))).toEqual({ Vary: "Origin" });
    expect(landingCorsHeaders(req(null))).toEqual({ Vary: "Origin" });
  });

  it("answers a preflight 204, with the headers only for an allowed origin", () => {
    const ok = landingPreflight(req("https://byteforceinc.com"));
    expect(ok.status).toBe(204);
    expect(ok.headers.get("access-control-allow-origin")).toBe("https://byteforceinc.com");
    const no = landingPreflight(req("https://evil.test"));
    expect(no.status).toBe(204);
    expect(no.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("refusing a foreign page", () => {
  it("refuses a browser on another site with 403 and a stable code", async () => {
    const res = refuseForeignOrigin(req("https://evil.test"));
    expect(res?.status).toBe(403);
    expect(await res?.json()).toMatchObject({ code: "origin_not_allowed" });
  });

  it("lets through the website, this app's own host, and a call with no Origin", () => {
    expect(refuseForeignOrigin(req("https://www.byteforceinc.com"))).toBeNull();
    expect(refuseForeignOrigin(req("https://crm.byteforceinc.com", { host: "crm.byteforceinc.com" }))).toBeNull();
    expect(
      refuseForeignOrigin(
        req("https://crm.byteforceinc.com", { host: "internal:3000", "x-forwarded-host": "crm.byteforceinc.com" }),
      ),
    ).toBeNull();
    expect(refuseForeignOrigin(req(null))).toBeNull();
  });

  it("never runs the handler for a foreign page, and stamps every answer for the website", async () => {
    let calls = 0;
    const wrapped = withLandingCors(async () => {
      calls += 1;
      return Response.json({ error: "nope" }, { status: 429, headers: { "Retry-After": "60" } });
    });
    expect((await wrapped(req("https://evil.test"))).status).toBe(403);
    expect(calls).toBe(0);

    const res = await wrapped(req("https://www.byteforceinc.com"));
    expect(calls).toBe(1);
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("60");
    expect(res.headers.get("access-control-allow-origin")).toBe("https://www.byteforceinc.com");
    expect(await res.json()).toEqual({ error: "nope" });
  });
});
