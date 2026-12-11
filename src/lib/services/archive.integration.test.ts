import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { resetDb } from "@/tests/db-reset";
import { setArchived } from "./leads";
import { listArchivedLeads } from "./archive";

/* ADR-112 — the Archive page's rows: the To-Do's wall, archived leads only. */

process.env.AUTH_SECRET ??= "vitest-secret";

let seq = 0;
async function user(name: string, roles: string[]) {
  seq += 1;
  const u = await db.user.create({
    data: { name, phone: `+2010666${String(10_000 + seq)}`, passwordHash: "x" },
  });
  for (const role of roles) await db.userRole.create({ data: { userId: u.id, role } });
  return u;
}
async function lead(brand: "bsystems" | "byteforce", name: string, ownerUserId: string | null) {
  seq += 1;
  return db.lead.create({
    data: { brand, name, number: `0100${String(1_000_000 + seq)}`, type: "cold_call", ownerUserId, companyName: `${name} Co` },
  });
}

let ids: Record<string, string>;
beforeEach(async () => {
  await resetDb();
  seq = 0;
  const admin = await user("Admin", ["bsystems_admin", "byteforce_staff"]);
  const omar = await user("Omar", ["bsystems_sales"]);
  const sara = await user("Sara", ["bsystems_sales"]);
  const bf = await user("Laila", ["byteforce_staff"]);
  const actor = { id: admin.id, label: admin.name };
  const a = await lead("bsystems", "Omar Archived", omar.id);
  const b = await lead("bsystems", "Sara Archived", sara.id);
  const c = await lead("bsystems", "Omar Active", omar.id);
  const d = await lead("byteforce", "BF Archived", bf.id);
  const e = await lead("bsystems", "Nobody Archived", null);
  for (const l of [a, e]) await setArchived("bsystems", l.id, true, actor);
  /* archived a moment later, so it is the newest */
  await setArchived("bsystems", b.id, true, actor);
  await setArchived("byteforce", d.id, true, actor);
  ids = { admin: admin.id, omar: omar.id, sara: sara.id, bf: bf.id, a: a.id, b: b.id, c: c.id, d: d.id, e: e.id };
});

const names = (r: { rows: Array<{ name: string }> }) => r.rows.map((x) => x.name).sort();

describe("ADR-112 — who sees which archived lead", () => {
  it("the company admin: every archived lead of THAT company, unassigned included — none of the other's, no active one", async () => {
    const r = await listArchivedLeads("bsystems", { kind: "all" });
    expect(names(r)).toEqual(["Nobody Archived", "Omar Archived", "Sara Archived"]);
    expect(r.total).toBe(3);
  });

  it("everybody else: only the archived leads they OWN (assigned leads only)", async () => {
    expect(names(await listArchivedLeads("bsystems", { kind: "own", userId: ids.omar! }))).toEqual(["Omar Archived"]);
    expect(names(await listArchivedLeads("bsystems", { kind: "own", userId: ids.sara! }))).toEqual(["Sara Archived"]);
  });

  it("ByteForce reads ByteForce's archive, never B-Systems'", async () => {
    expect(names(await listArchivedLeads("byteforce", { kind: "all" }))).toEqual(["BF Archived"]);
    expect(names(await listArchivedLeads("byteforce", { kind: "own", userId: ids.bf! }))).toEqual(["BF Archived"]);
    expect(names(await listArchivedLeads("byteforce", { kind: "own", userId: ids.omar! }))).toEqual([]);
  });

  it("newest-archived first, with its owner's name and its archived date", async () => {
    const r = await listArchivedLeads("bsystems", { kind: "all" });
    expect(r.rows[0]!.name).toBe("Sara Archived");
    expect(r.rows[0]!.owner).toBe("Sara");
    expect(r.rows[0]!.archivedAt).toBeInstanceOf(Date);
    expect(r.rows.find((x) => x.name === "Nobody Archived")!.owner).toBeNull();
  });

  it("the search narrows by name, company or number", async () => {
    expect(names(await listArchivedLeads("bsystems", { kind: "all" }, { search: "sara" }))).toEqual(["Sara Archived"]);
    expect(names(await listArchivedLeads("bsystems", { kind: "all" }, { search: "Omar Archived Co" }))).toEqual([
      "Omar Archived",
    ]);
  });

  it("unarchiving takes a lead off the archive and puts it back where it was", async () => {
    await setArchived("bsystems", ids.a!, false, { id: ids.admin!, label: "Admin" });
    expect(names(await listArchivedLeads("bsystems", { kind: "all" }))).toEqual(["Nobody Archived", "Sara Archived"]);
    const back = await db.lead.findUniqueOrThrow({ where: { id: ids.a! } });
    expect(back).toMatchObject({ archived: false, archivedAt: null, ownerUserId: ids.omar, stage: "new" });
  });
});
