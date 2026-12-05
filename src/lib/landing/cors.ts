/* =========================================================================
   WHO MAY SEND AN APPLICATION FROM A BROWSER — the landing intake's CORS rule
   (ADR-110).

   THE PAGES ARE NOT IN THIS APP. `/content`, `/agencies`, `/branding` and
   `/privacy` live on the company website (github.com/Muhamedsafwat/byteforce-v2,
   served at www.byteforceinc.com). This app keeps only the receiving end — the
   two public endpoints a visitor's browser calls:

     POST /api/landing/lead              the application itself
     POST /api/landing/booking/session   the calendar hand-off after it

   Both are called CROSS-ORIGIN, from the website's pages, so a browser will
   only let the page read the answer if this app says the website's origin may.
   That is what this file decides, and the only thing it decides.

   THE ALLOWLIST. The website's two production origins are built in, because a
   form that silently stops working when an env var is forgotten costs paid
   traffic. `LANDING_ALLOWED_ORIGINS` (comma-separated, exact origins) ADDS to
   them — a preview deployment, a staging host. Outside production, any
   `http://localhost:<port>` and `http://127.0.0.1:<port>` is allowed too, so a
   developer can run the website against a local CRM; a production server never
   allows them.

   A FOREIGN ORIGIN IS REFUSED, NOT MERELY UNANSWERED. CORS alone only stops a
   foreign page from READING the answer — the browser still SENDS a "simple"
   request (a `text/plain` body skips the preflight), and the lead route parses
   the body whatever its content type. So a request that carries an `Origin`
   that is neither allowed nor this app's own host is answered 403 before the
   body is read: no row, no booking session, and no rate-limit window spent.
   A request with NO `Origin` (curl, a server, the integration tests) is not a
   browser on somebody else's page, and is judged by the route's own rules —
   the strict schema, the limiter and the honeypot — exactly as before.

   NO CREDENTIALS. The pages send no cookies and need none, so the answer never
   carries `Access-Control-Allow-Credentials`, and a session cookie for this
   app can never ride along on a cross-site form post.
   ========================================================================= */

/** The website's production origins. Exact strings — compared by equality,
 *  never by suffix, so `https://www.byteforceinc.com.evil.test` is not one. */
export const LANDING_SITE_ORIGINS: readonly string[] = [
  "https://www.byteforceinc.com",
  "https://byteforceinc.com",
];

/** Extra exact origins, comma-separated: a preview or staging host. */
export const LANDING_ALLOWED_ORIGINS_ENV = "LANDING_ALLOWED_ORIGINS";

/** How long a browser may cache a successful preflight, in seconds. */
export const LANDING_PREFLIGHT_MAX_AGE = 600;

const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;

/** An origin as a browser sends it: scheme, host and an optional port, and
 *  nothing else. Anything else in the env list is dropped, never guessed at. */
function normalizeOrigin(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (trimmed.length === 0) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.origin !== trimmed.toLowerCase()) return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** Every origin allowed right now: the built-in two plus the env's extras. */
export function allowedLandingOrigins(env: NodeJS.ProcessEnv = process.env): string[] {
  const extras = (env[LANDING_ALLOWED_ORIGINS_ENV] ?? "")
    .split(",")
    .map(normalizeOrigin)
    .filter((o): o is string => o !== null);
  return [...new Set([...LANDING_SITE_ORIGINS, ...extras])];
}

/** Whether a browser on `origin` may call the intake endpoints. */
export function isAllowedLandingOrigin(origin: string, env: NodeJS.ProcessEnv = process.env): boolean {
  if (allowedLandingOrigins(env).includes(origin)) return true;
  return env.NODE_ENV !== "production" && LOCAL_ORIGIN.test(origin);
}

/** True when `origin` is this app's own host (a same-origin call). Behind the
 *  proxy the public host arrives in `x-forwarded-host`; directly, in `host`. */
function isOwnOrigin(req: Request, origin: string): boolean {
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const forwarded = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const direct = req.headers.get("host")?.trim();
  return host === forwarded || host === direct;
}

/** The CORS headers for this request: empty unless it came from an allowed
 *  origin. `Vary: Origin` always, so a cache never hands one origin's answer
 *  to another. */
export function landingCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  if (origin === null || !isAllowedLandingOrigin(origin)) return { Vary: "Origin" };
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": String(LANDING_PREFLIGHT_MAX_AGE),
    Vary: "Origin",
  };
}

/** `OPTIONS` — the browser's preflight. 204 either way; only an allowed origin
 *  gets the headers that let the real request through. */
export function landingPreflight(req: Request): Response {
  return new Response(null, { status: 204, headers: landingCorsHeaders(req) });
}

/** A browser call from a page that is neither the website nor this app is
 *  answered 403 before anything else happens; `null` means carry on. */
export function refuseForeignOrigin(req: Request): Response | null {
  const origin = req.headers.get("origin");
  if (origin === null || isAllowedLandingOrigin(origin) || isOwnOrigin(req, origin)) return null;
  return Response.json(
    { error: "This form can only be sent from the ByteForce website.", code: "origin_not_allowed" },
    { status: 403, headers: { "Cache-Control": "no-store", Vary: "Origin" } },
  );
}

/** Wrap a public intake handler: refuse a foreign origin first, then stamp the
 *  CORS headers on whatever the handler answered — success, rejection, 429 or
 *  a thrown error turned into JSON by `handleRoute` — so the page can read
 *  every one of them, not just the happy path. */
export function withLandingCors(
  handler: (req: Request) => Promise<Response>,
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    const refused = refuseForeignOrigin(req);
    if (refused !== null) return refused;
    const res = await handler(req);
    const headers = new Headers(res.headers);
    for (const [k, v] of Object.entries(landingCorsHeaders(req))) headers.set(k, v);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  };
}
