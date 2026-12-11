import { beforeEach, describe, expect, it, vi } from "vitest";

/* The session is the one thing not from the database (the todo-done-routes
   pattern): the real route modules, guards, services and Postgres run. */
const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn<() => Promise<{ user?: { id: string } } | null>>(),
}));
vi.mock("@/lib/auth/index", () => ({ auth: authMock }));

import { db } from "@/lib/db";
import { resetDb } from "@/tests/db-reset";
import { POST as bsCompany } from "@/app/api/b-systems/leads/[id]/company/route";
import { POST as bfCompany } from "@/app/api/byteforce/leads/[id]/company/route";
import { copyLeadToCompany, moveLeadToCompany, moveRefusal, stageInCompany, twinsOf } from "./lead-company";
import { recordUndo } from "./undo";

/* ============================================================================
   ADR-113 — a lead moved to the other company, or opened there too — against
   real rows: what moves with it, who owns it on arrival, what is refused, and
   who may ask at all.
   ========================================================================== */

process.env.AUTH_SECRET ??= "vitest-secret";

let seq = 0;
async function user(name: string, ...roles: string[]) {
  return db.user.create({
    data: {
      name,
      phone: `+2010555${String(10_000 + seq++)}`,
      passwordHash: "x",
      roles: { create: roles.map((role) => ({ role })) },
    },
  });
}
async function lead(data: Record<string, unknown>) {
  return db.lead.create({
    data: {
      brand: "bsystems",
      name: `Lead ${seq++}`,
      number: `0100${String(2_000_000 + seq)}`,
      type: "cold_call",
      email: "x@example.com",
      companyName: "Nile Co",
      requirements: "ERP",
      ...data,
    } as never,
  });
}
const call = async (post: typeof bsCompany, id: string, action: string) => {
  const res = await post(
    new Request("http://x/api", { method: "POST", body: JSON.stringify({ action }) }),
    { params: Promise.resolve({ id }) },
  );
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
};

let founder: { id: string; name: string };
let bsAdmin: { id: string; name: string };
let omar: { id: string; name: string }; // B-Systems sales only
let both: { id: string; name: string }; // B-Systems sales AND ByteForce staff
let laila: { id: string; name: string }; // ByteForce staff only
let agent: { id: string; name: string };
let actor: { id: string; label: string };

beforeEach(async () => {
  await resetDb();
  seq = 0;
  founder = await user("Founder", "bsystems_admin", "byteforce_staff");
  bsAdmin = await user("BS Admin", "bsystems_admin");
  omar = await user("Omar", "bsystems_sales");
  both = await user("Both", "bsystems_sales", "byteforce_staff");
  laila = await user("Laila", "byteforce_staff");
  agent = await user("Agent", "bsystems_agent");
  actor = { id: founder.id, label: founder.name };
  authMock.mockResolvedValue({ user: { id: founder.id } });
});

describe("stageInCompany — kept when the other pipeline has it, else the nearest EARLIER one", () => {
  it("B-Systems → ByteForce: Negotiation lands on Sending Proposals; every shared stage is kept", () => {
    expect(stageInCompany("negotiation", "bsystems", "byteforce")).toBe("sending_proposal");
    for (const s of ["new", "following_up", "meeting_setting", "sending_proposal", "postponed", "lost"]) {
      expect(stageInCompany(s, "bsystems", "byteforce")).toBe(s);
    }
  });
  it("ByteForce → B-Systems: every stage exists there", () => {
    for (const s of ["new", "following_up", "meeting_setting", "sending_proposal", "postponed", "lost"]) {
      expect(stageInCompany(s, "byteforce", "bsystems")).toBe(s);
    }
  });
});

describe("moveRefusal — the one rule the button and the write share", () => {
  const base = { stage: "new", archived: false, ownerType: "internal", source: "direct", partnerId: null };
  it("allows an ordinary internal lead", () => {
    expect(moveRefusal(base, "bsystems", false)).toBeNull();
  });
  it("refuses won, archived, agent/partner-owned, partner-referred, and a lead whose twin is already there", () => {
    expect(moveRefusal({ ...base, stage: "won" }, "bsystems", false)).toBe("won");
    expect(moveRefusal({ ...base, archived: true }, "bsystems", false)).toBe("archived");
    expect(moveRefusal({ ...base, ownerType: "agent" }, "bsystems", false)).toBe("external");
    expect(moveRefusal({ ...base, ownerType: "partner" }, "bsystems", false)).toBe("external");
    expect(moveRefusal({ ...base, source: "partner" }, "bsystems", false)).toBe("external");
    expect(moveRefusal({ ...base, partnerId: "p1" }, "bsystems", false)).toBe("external");
    expect(moveRefusal(base, "bsystems", true)).toBe("twin_exists");
  });
});

describe("MOVE — the same lead, in the other company", () => {
  it("B-Systems → ByteForce: history and records go with it; an owner who cannot work there leaves it unassigned", async () => {
    const rep = await db.salesRep.create({ data: { brand: "bsystems", name: "Card" } });
    const l = await lead({ stage: "negotiation", ownerType: "internal", ownerUserId: omar.id, salesRepId: rep.id });
    await db.followUp.create({
      data: { leadId: l.id, context: "initial", dueAt: new Date(), method: "call", ownerSalesRepId: rep.id },
    });
    await db.proposal.create({ data: { leadId: l.id, service: "ERP", estimatedValue: 100_000 } });
    await db.leadComment.create({ data: { leadId: l.id, body: "hello", authorLabel: "Omar" } as never });

    const r = await moveLeadToCompany("bsystems", l.id, actor);
    expect(r).toEqual({ id: l.id, brand: "byteforce", stage: "sending_proposal", ownerKept: false });

    const after = await db.lead.findUniqueOrThrow({
      where: { id: l.id },
      include: { followUps: true, proposals: true, comments: true },
    });
    expect(after).toMatchObject({
      brand: "byteforce",
      stage: "sending_proposal",
      ownerUserId: null,
      ownerType: "internal",
      salesRepId: null,
    });
    expect(after.followUps).toHaveLength(1);
    expect(after.followUps[0]!.ownerSalesRepId).toBeNull();
    expect(after.proposals).toHaveLength(1);
    expect(after.comments).toHaveLength(1);

    const log = await db.activityLog.findFirstOrThrow({ where: { entityId: l.id, trigger: "moved_to_byteforce" } });
    expect(log).toMatchObject({ action: "update", fromStage: "negotiation", toStage: "sending_proposal", actorId: founder.id });
  });

  it("ByteForce → B-Systems: an owner who works in both keeps the lead; the stage is kept", async () => {
    const l = await lead({ brand: "byteforce", stage: "meeting_setting", ownerUserId: both.id });
    const r = await moveLeadToCompany("byteforce", l.id, actor);
    expect(r).toMatchObject({ brand: "bsystems", stage: "meeting_setting", ownerKept: true });
    const after = await db.lead.findUniqueOrThrow({ where: { id: l.id } });
    expect(after).toMatchObject({ brand: "bsystems", ownerUserId: both.id, ownerType: "internal" });
    const log = await db.activityLog.findFirstOrThrow({ where: { entityId: l.id, trigger: "moved_to_bsystems" } });
    expect(log.fromStage).toBeNull();
  });

  it("a ByteForce-only owner cannot own a B-Systems lead: it arrives unassigned", async () => {
    const l = await lead({ brand: "byteforce", ownerUserId: laila.id });
    expect((await moveLeadToCompany("byteforce", l.id, actor)).ownerKept).toBe(false);
  });

  it("is not undoable — and retires the actor's pending Undo rather than leave a stale one", async () => {
    const other = await lead({});
    await db.$transaction((tx) =>
      recordUndo({
        tx,
        actor,
        kind: "lead_archive",
        entityType: "lead",
        entityId: other.id,
        fingerprint: other.updatedAt,
        label: "x",
        labelAr: "x",
        payload: { archived: false, archivedAt: null },
      }),
    );
    const l = await lead({});
    await moveLeadToCompany("bsystems", l.id, actor);
    expect(await db.undoEntry.count({ where: { userId: founder.id, consumedAt: null } })).toBe(0);
  });

  it("refuses a won lead, an agent's lead, a partner's referral and an archived lead — and changes nothing", async () => {
    const won = await lead({ stage: "won" });
    const agents = await lead({ ownerType: "agent", ownerUserId: agent.id });
    const referred = await lead({ source: "partner" });
    const archived = await lead({ archived: true, archivedAt: new Date() });
    await expect(moveLeadToCompany("bsystems", won.id, actor)).rejects.toMatchObject({ status: 409 });
    await expect(moveLeadToCompany("bsystems", agents.id, actor)).rejects.toMatchObject({ status: 409 });
    await expect(moveLeadToCompany("bsystems", referred.id, actor)).rejects.toMatchObject({ status: 409 });
    await expect(moveLeadToCompany("bsystems", archived.id, actor)).rejects.toMatchObject({ status: 400 });
    expect(await db.lead.count({ where: { brand: "byteforce" } })).toBe(0);
  });

  it("a lead of the OTHER company is a 404 from this company's side — the route decides the source", async () => {
    const l = await lead({ brand: "byteforce" });
    await expect(moveLeadToCompany("bsystems", l.id, actor)).rejects.toMatchObject({ status: 404 });
  });
});

describe("ALSO OPEN — keep both, typed once", () => {
  it("opens a linked twin in the other company: same details, its own pipeline from New", async () => {
    const l = await lead({ stage: "negotiation", ownerUserId: omar.id, description: "Wants ERP", position: "CEO" });
    const r = await copyLeadToCompany("bsystems", l.id, actor);
    expect(r).toMatchObject({ brand: "byteforce", existing: false });
    const twin = await db.lead.findUniqueOrThrow({ where: { id: r.id } });
    const original = await db.lead.findUniqueOrThrow({ where: { id: l.id } });
    expect(twin).toMatchObject({
      brand: "byteforce",
      stage: "new",
      name: l.name,
      number: l.number,
      email: l.email,
      companyName: "Nile Co",
      requirements: "ERP",
      description: "Wants ERP",
      position: "CEO",
      ownerUserId: null, // Omar does not work in ByteForce
      createdByUserId: founder.id,
      source: "direct",
      partnerId: null,
    });
    /* the original is untouched but for the link */
    expect(original).toMatchObject({ brand: "bsystems", stage: "negotiation", ownerUserId: omar.id });
    expect(twin.linkGroupId).toBe(l.id);
    expect(original.linkGroupId).toBe(l.id);
    expect((await twinsOf(original)).map((t) => t.id)).toEqual([twin.id]);
    expect((await twinsOf(twin)).map((t) => t.id)).toEqual([l.id]);
    /* each history says what happened */
    expect(await db.activityLog.count({ where: { entityId: l.id, trigger: "copied_to_byteforce" } })).toBe(1);
    expect(
      await db.activityLog.count({ where: { entityId: twin.id, action: "create", trigger: "copied_from_bsystems" } }),
    ).toBe(1);
  });

  it("a WON lead can be opened in the other company too — 'both deals'", async () => {
    const l = await lead({ brand: "byteforce", stage: "won", ownerUserId: both.id });
    const r = await copyLeadToCompany("byteforce", l.id, actor);
    const twin = await db.lead.findUniqueOrThrow({ where: { id: r.id } });
    expect(twin).toMatchObject({ brand: "bsystems", stage: "new", ownerUserId: both.id, ownerType: "internal" });
  });

  it("done twice, it opens the existing twin — never a third lead", async () => {
    const l = await lead({});
    const first = await copyLeadToCompany("bsystems", l.id, actor);
    const second = await copyLeadToCompany("bsystems", l.id, actor);
    expect(second).toEqual({ id: first.id, brand: "byteforce", existing: true });
    expect(await db.lead.count()).toBe(2);
  });

  it("once the twin exists, MOVE is refused (two of one person in one company)", async () => {
    const l = await lead({});
    await copyLeadToCompany("bsystems", l.id, actor);
    await expect(moveLeadToCompany("bsystems", l.id, actor)).rejects.toMatchObject({ status: 409 });
  });

  it("an archived lead is unarchived first", async () => {
    const l = await lead({ archived: true, archivedAt: new Date() });
    await expect(copyLeadToCompany("bsystems", l.id, actor)).rejects.toMatchObject({ status: 400 });
  });

  it("is not undoable either (it writes to both companies) — it retires the pending Undo", async () => {
    const other = await lead({});
    await db.$transaction((tx) =>
      recordUndo({
        tx,
        actor,
        kind: "lead_archive",
        entityType: "lead",
        entityId: other.id,
        fingerprint: other.updatedAt,
        label: "x",
        labelAr: "x",
        payload: { archived: false, archivedAt: null },
      }),
    );
    const l = await lead({});
    const twin = await copyLeadToCompany("bsystems", l.id, actor);
    expect(await db.undoEntry.count({ where: { userId: founder.id, consumedAt: null } })).toBe(0);
    /* the twin was born in its group — no second write to it */
    const row = await db.lead.findUniqueOrThrow({ where: { id: twin.id } });
    expect(row.linkGroupId).toBe(l.id);
  });
});

/* The spec review (2026-12-11): both actions read, decide, then write — so the
   write re-checks, and two clicks at once queue on the original's row lock. */
describe("RACES — two clicks at once never make two twins or move twice", () => {
  it("two Also opens at once open ONE twin; the second is told it already exists", async () => {
    const l = await lead({});
    const [a, b] = await Promise.all([
      copyLeadToCompany("bsystems", l.id, actor),
      copyLeadToCompany("bsystems", l.id, actor),
    ]);
    expect(a.id).toBe(b.id);
    expect([a.existing, b.existing].sort()).toEqual([false, true]);
    expect(await db.lead.count({ where: { brand: "byteforce" } })).toBe(1);
  });

  it("two Moves at once: one moves it, the other is refused — one history line", async () => {
    const l = await lead({});
    const results = await Promise.allSettled([
      moveLeadToCompany("bsystems", l.id, actor),
      moveLeadToCompany("bsystems", l.id, actor),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const refused = results.find((r): r is PromiseRejectedResult => r.status === "rejected")!;
    expect([404, 409]).toContain((refused.reason as { status: number }).status);
    expect((await db.lead.findUniqueOrThrow({ where: { id: l.id } })).brand).toBe("byteforce");
    expect(await db.activityLog.count({ where: { entityId: l.id, trigger: "moved_to_byteforce" } })).toBe(1);
  });

  it("a Move and an Also open at once: exactly one happens, and ByteForce has ONE of this person", async () => {
    const l = await lead({});
    const results = await Promise.allSettled([
      moveLeadToCompany("bsystems", l.id, actor),
      copyLeadToCompany("bsystems", l.id, actor),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const refused = results.find((r): r is PromiseRejectedResult => r.status === "rejected")!;
    expect([404, 409]).toContain((refused.reason as { status: number }).status);
    expect(await db.lead.count({ where: { brand: "byteforce" } })).toBe(1);
  });

  it("a lead that changed between the check and the write is refused, not overwritten", async () => {
    const l = await lead({});
    /* win it the moment the move has read it: the write must see the change */
    const real = db.$transaction.bind(db);
    const spy = vi.spyOn(db, "$transaction").mockImplementationOnce((async (fn: unknown) => {
      await db.lead.update({ where: { id: l.id }, data: { stage: "won" } });
      return (real as (f: unknown) => Promise<unknown>)(fn);
    }) as never);
    await expect(moveLeadToCompany("bsystems", l.id, actor)).rejects.toMatchObject({ status: 409 });
    spy.mockRestore();
    const row = await db.lead.findUniqueOrThrow({ where: { id: l.id } });
    expect({ brand: row.brand, stage: row.stage }).toEqual({ brand: "bsystems", stage: "won" });
  });
});

describe("THE WALL — only the admin of BOTH companies, at the real routes", () => {
  it("the founder moves and copies through either company's route; the answer carries the new address", async () => {
    const a = await lead({});
    const moved = await call(bsCompany, a.id, "move");
    expect(moved.status).toBe(200);
    expect(moved.body).toMatchObject({ ok: true, brand: "byteforce", href: `/b-systems/leads/lead/${a.id}?company=byteforce` });
    const copied = await call(bfCompany, a.id, "copy");
    expect(copied.status).toBe(200);
    expect(copied.body.href).toBe(`/b-systems/crm/lead/${copied.body.id as string}?company=bsystems`);
  });

  it("a B-Systems-only admin, a sales rep, a ByteForce teammate and an anonymous caller are refused — nothing changes", async () => {
    const a = await lead({ ownerUserId: both.id });
    for (const who of [bsAdmin, omar, both, laila]) {
      authMock.mockResolvedValue({ user: { id: who.id } });
      for (const action of ["move", "copy"]) {
        expect((await call(bsCompany, a.id, action)).status, `${who.name} ${action}`).toBe(403);
      }
    }
    authMock.mockResolvedValue(null);
    expect((await call(bsCompany, a.id, "move")).status).toBe(401);
    expect(await db.lead.findUniqueOrThrow({ where: { id: a.id } })).toMatchObject({ brand: "bsystems", linkGroupId: null });
    expect(await db.lead.count()).toBe(1);
  });

  it("an unknown action is a 400, never a guess", async () => {
    const a = await lead({});
    expect((await call(bsCompany, a.id, "teleport")).status).toBe(400);
  });
});
