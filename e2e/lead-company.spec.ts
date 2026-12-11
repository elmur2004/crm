import { expect, test, type Page } from "@playwright/test";
import { afterSignIn } from "./helpers/after-sign-in";

/* ADR-113 — founder (2026-12-11): "switch from bsystems to Bytforce, switch
   from Bytforce to bsystems, or keep both in some shape or form … without
   needing to double entry the lead." On the lead page, for the admin of both
   companies: Move to <the other company>, and Also open in <the other company>. */

async function signInAsFounder(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email or phone").fill("admin@byteforce.com");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await afterSignIn(page, /\/b-systems$/);
}

async function newBsLead(page: Page, name: string, number: string) {
  const res = await page.request.post("/api/b-systems/leads", {
    data: { name, number, type: "cold_call", companyName: `${name} Co` },
  });
  expect(res.status()).toBe(201);
  return ((await res.json()) as { id: string }).id;
}

test("Also open in ByteForce: one click, the same details, linked both ways", async ({ page }) => {
  await signInAsFounder(page);
  const id = await newBsLead(page, "Twin Lead", "0108880101");
  await page.goto(`/b-systems/crm/lead/${id}?company=bsystems`);

  const strip = page.locator("[data-lead-company]");
  await expect(strip.locator("[data-lead-move]")).toHaveText("Move to ByteForce");
  await strip.locator("[data-lead-copy]").click();
  await expect(strip).toContainText("ByteForce gets its own lead with the same details");
  await strip.getByRole("button", { name: "Confirm" }).click();

  /* lands on the new ByteForce lead — same name and number, at New */
  await page.waitForURL(/\/b-systems\/leads\/lead\/[^/?]+\?company=byteforce$/);
  await expect(page.locator("h1")).toContainText("Twin Lead");
  await expect(page.getByText("0108880101").first()).toBeVisible();
  /* …which points back at its B-Systems twin */
  const back = page.locator("[data-lead-twin] a");
  await expect(back).toContainText("Twin Lead");
  await back.click();
  await page.waitForURL(new RegExp(`/b-systems/crm/lead/${id}\\?company=bsystems$`));
  /* and the original now shows its ByteForce twin, with no second Also open and no Move */
  await expect(page.locator("[data-lead-twin]")).toContainText("Also in ByteForce:");
  await expect(page.locator("[data-lead-copy]")).toHaveCount(0);
  await expect(page.locator("[data-lead-move]")).toHaveCount(0);
});

test("Move to ByteForce: the same lead leaves the B-Systems board and opens in ByteForce", async ({ page }) => {
  await signInAsFounder(page);
  const id = await newBsLead(page, "Mover Lead", "0108880102");
  await page.goto("/b-systems/crm?company=bsystems");
  await expect(page.locator('[data-deal-card="Mover Lead"]')).toBeVisible();

  await page.goto(`/b-systems/crm/lead/${id}?company=bsystems`);
  const strip = page.locator("[data-lead-company]");
  await strip.locator("[data-lead-move]").click();
  await expect(strip).toContainText("Its history, follow-ups and meetings go with it");
  await strip.getByRole("button", { name: "Confirm" }).click();

  /* the SAME id, now at ByteForce's lead address */
  await page.waitForURL(new RegExp(`/b-systems/leads/lead/${id}\\?company=byteforce$`));
  await expect(page.locator("h1")).toContainText("Mover Lead");
  await expect(page.locator("[data-lead-move]")).toHaveText("Move to B-Systems");

  await page.goto("/b-systems/crm?company=bsystems");
  await expect(page.locator('[data-deal-card="Mover Lead"]')).toHaveCount(0);
  await page.goto("/b-systems/crm?company=byteforce");
  await expect(page.locator('[data-deal-card="Mover Lead"]')).toBeVisible();
});
