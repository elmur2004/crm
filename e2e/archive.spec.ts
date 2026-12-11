import { expect, test } from "@playwright/test";
import { afterSignIn } from "./helpers/after-sign-in";

/* ADR-043 smoke: archive from the lead detail → the card leaves the board and
   the default list → the Archived view still has it → unarchive restores it. */

test("archive a lead from the detail; it leaves the board; the Archived view restores it", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email or phone").fill("admin@byteforce.com");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await afterSignIn(page, /\/b-systems$/);

  const created = await page.request.post("/api/b-systems/leads", {
    data: {
      name: "Archive Smoke Lead",
      number: "0108880001",
      type: "cold_call",
      companyName: "Archive Co",
    },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };

  /* On the board (New column) before archiving. */
  await page.goto("/b-systems/crm");
  await expect(page.locator('[data-deal-card="Archive Smoke Lead"]')).toBeVisible();

  /* Archive from the detail — inline confirm, then the header badge shows. */
  await page.goto(`/b-systems/crm/lead/${id}`);
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(page.getByText("Archived", { exact: true })).toBeVisible();

  /* Gone from the board and the default Leads view. */
  await page.goto("/b-systems/crm");
  await expect(page.locator('[data-deal-card="Archive Smoke Lead"]')).toHaveCount(0);
  await page.goto("/b-systems/leads");
  await expect(page.getByRole("link", { name: "Archive Smoke Lead" })).toHaveCount(0);

  /* The Archived view IS the archive. */
  await page.goto("/b-systems/leads?view=archived");
  await expect(page.getByRole("link", { name: "Archive Smoke Lead" })).toBeVisible();

  /* Unarchive from the detail → back on the board. */
  await page.goto(`/b-systems/crm/lead/${id}`);
  await page.getByRole("button", { name: "Unarchive" }).click();
  await expect(page.getByRole("button", { name: "Archive", exact: true })).toBeVisible();
  await page.goto("/b-systems/crm");
  await expect(page.locator('[data-deal-card="Archive Smoke Lead"]')).toBeVisible();
});

/* ADR-112 — founder (2026-12-11): "add an archive button and archive it in
   itself". The button sits on every board card (one click — Undo takes it
   back), and the Archive is a page of its own, last in each CRM's menu. */
test("archive from the board card; the Archive page lists it and Unarchive restores it", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email or phone").fill("admin@byteforce.com");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await afterSignIn(page, /\/b-systems$/);

  const created = await page.request.post("/api/b-systems/leads", {
    data: { name: "Card Archive Lead", number: "0108880002", type: "cold_call", companyName: "Card Archive Co" },
  });
  expect(created.status()).toBe(201);

  await page.goto("/b-systems/crm?company=bsystems");
  const card = page.locator('[data-deal-card="Card Archive Lead"]');
  await expect(card).toBeVisible();
  /* the click neither opens the lead nor drags the card: we stay on the board */
  await card.locator("[data-card-archive]").click();
  await expect(card).toHaveCount(0);
  await expect(page).toHaveURL(/\/b-systems\/crm\?company=bsystems$/);

  /* the Archive, from the CRM's own menu */
  await page.locator(".app-header .app-nav a", { hasText: "Archive" }).click();
  await page.waitForURL(/\/b-systems\/archive\?company=bsystems$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Archive");
  const row = page.locator('[data-archived-lead="Card Archive Lead"]');
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Unarchive" }).click();
  await expect(row).toHaveCount(0);

  await page.goto("/b-systems/crm?company=bsystems");
  await expect(page.locator('[data-deal-card="Card Archive Lead"]')).toBeVisible();

  /* ByteForce has its own Archive, in its own menu */
  await page.goto("/b-systems/crm?company=byteforce");
  await page.locator(".app-header .app-nav a", { hasText: "Archive" }).click();
  await page.waitForURL(/\/b-systems\/archive\?company=byteforce$/);
  await expect(page.locator('[data-archived-lead="Card Archive Lead"]')).toHaveCount(0);
});

