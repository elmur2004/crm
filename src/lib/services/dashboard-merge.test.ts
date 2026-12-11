import { describe, expect, it } from "vitest";
import { periodPair } from "@/lib/dashboard/periods";
import type { DashboardData } from "./dashboard";
import { mergeDashboards, mergeFunnels } from "./dashboard-merge";

/* ADR-111 — the one dashboard's folding rules, on plain objects. */

const NOW = new Date("2026-12-11T10:00:00Z");
const LIMITS = { tasks: 6, activity: 8, wins: 5 };

function part(brand: "bsystems" | "byteforce", over: Partial<DashboardData> = {}): DashboardData {
  const base: DashboardData = {
    brand,
    brands: [brand],
    scope: { kind: "all" },
    period: periodPair("mtd", NOW),
    now: NOW,
    snapshot: {
      totalLeads: 0,
      leadsPerStage: {},
      pipelineValue: 0,
      wonValue: 0,
      wonCount: 0,
      lostCount: 0,
      toBeCollected: 0,
      openCount: 0,
      parkedValue: 0,
      parkedCount: 0,
      pipelineByStage: {},
    },
    kpis: {
      won: { value: 0, count: 0, prevValue: 0, prevCount: 0, delta: { kind: "same" }, spark: [0, 0, 0] },
      newLeads: { value: 0, prev: 0, delta: { kind: "same" }, spark: [0, 0, 0] },
      winRate: { cur: { won: 0, lost: 0 }, prev: { won: 0, lost: 0 }, delta: { kind: "na" } },
      pipeline: { value: 0, openCount: 0, parkedValue: 0, parkedCount: 0, byStage: [] },
    },
    funnel: [],
    sources: [],
    partnerReferred: brand === "bsystems" ? 0 : null,
    trend: [],
    team: [],
    recentWins: [],
    activity: [],
    tasks: { today: [], todayCount: 0, doneCount: 0 },
    collect: { [brand]: 0 },
    external: null,
    needsYou: null,
  };
  return { ...base, ...over };
}

describe("mergeDashboards — one company in, the same dashboard out", () => {
  it("returns a single part untouched", () => {
    const p = part("bsystems");
    expect(mergeDashboards([p], LIMITS)).toBe(p);
  });

  it("refuses an empty list rather than inventing a company", () => {
    expect(() => mergeDashboards([], LIMITS)).toThrow();
  });
});

describe("mergeDashboards — two companies, one set of figures", () => {
  const bs = part("bsystems", {
    snapshot: {
      totalLeads: 10,
      leadsPerStage: { new: 4, negotiation: 2, won: 3, lost: 1 },
      pipelineValue: 500,
      wonValue: 900,
      wonCount: 3,
      lostCount: 1,
      toBeCollected: 300,
      openCount: 6,
      parkedValue: 50,
      parkedCount: 1,
      pipelineByStage: { new: 100, negotiation: 400 },
    },
    kpis: {
      won: { value: 900, count: 3, prevValue: 300, prevCount: 1, delta: { kind: "same" }, spark: [1, 2, 3] },
      newLeads: { value: 4, prev: 2, delta: { kind: "same" }, spark: [1, 1, 2] },
      winRate: { cur: { won: 3, lost: 1 }, prev: { won: 1, lost: 1 }, delta: { kind: "na" } },
      pipeline: { value: 500, openCount: 6, parkedValue: 50, parkedCount: 1, byStage: [] },
    },
    sources: [
      { type: "cold_call", count: 3 },
      { type: "campaign_lead", count: 1 },
    ],
    partnerReferred: 2,
    trend: [
      { month: "2026-10", won: 1, lost: 0 },
      { month: "2026-11", won: 0, lost: 1 },
    ],
    team: [
      { key: "user:a", name: "Ali", newCount: 1, wonCount: 1, wonValue: 900, lostCount: 0, openCount: 2 },
      { key: "unassigned", name: null, newCount: 3, wonCount: 0, wonValue: 0, lostCount: 0, openCount: 4 },
    ],
    collect: { bsystems: 300 },
    external: { agentCount: 2, pendingAgentCount: 0, partnerCount: 1, externalPipeline: {} } as never,
    needsYou: { pendingRegistrations: 4 },
  });
  const bf = part("byteforce", {
    snapshot: {
      totalLeads: 5,
      leadsPerStage: { new: 2, sending_proposal: 1, won: 2, lost: 0 },
      pipelineValue: 200,
      wonValue: 100,
      wonCount: 2,
      lostCount: 0,
      toBeCollected: 70,
      openCount: 3,
      parkedValue: 0,
      parkedCount: 0,
      pipelineByStage: { new: 50, sending_proposal: 150 },
    },
    kpis: {
      won: { value: 100, count: 2, prevValue: 0, prevCount: 0, delta: { kind: "new" }, spark: [0, 1, 1] },
      newLeads: { value: 2, prev: 2, delta: { kind: "same" }, spark: [0, 1, 1] },
      winRate: { cur: { won: 2, lost: 0 }, prev: { won: 0, lost: 0 }, delta: { kind: "na" } },
      pipeline: { value: 200, openCount: 3, parkedValue: 0, parkedCount: 0, byStage: [] },
    },
    sources: [{ type: "cold_call", count: 2 }],
    trend: [
      { month: "2026-10", won: 2, lost: 0 },
      { month: "2026-11", won: 0, lost: 0 },
    ],
    team: [
      { key: "user:a", name: "Ali", newCount: 1, wonCount: 1, wonValue: 100, lostCount: 0, openCount: 1 },
      { key: "user:b", name: "Bassem", newCount: 1, wonCount: 1, wonValue: 0, lostCount: 0, openCount: 2 },
    ],
    collect: { byteforce: 70 },
  });
  const m = mergeDashboards([bs, bf], LIMITS);

  it("names both companies and reads B-Systems' stage vocabulary (the superset)", () => {
    expect(m.brands).toEqual(["bsystems", "byteforce"]);
    expect(m.brand).toBe("bsystems");
  });

  it("adds counts and money; recomputes each delta from the sums", () => {
    expect(m.kpis.won.value).toBe(1000);
    expect(m.kpis.won.count).toBe(5);
    expect(m.kpis.won.prevValue).toBe(300);
    expect(m.kpis.won.delta).toEqual({ kind: "pct", pct: 233, dir: "up" });
    expect(m.kpis.won.spark).toEqual([1, 3, 4]);
    expect(m.kpis.newLeads.value).toBe(6);
    expect(m.kpis.newLeads.prev).toBe(4);
    expect(m.kpis.newLeads.delta).toEqual({ kind: "pct", pct: 50, dir: "up" });
  });

  it("re-derives the win rate from the summed won/lost counts, never an average of two rates", () => {
    expect(m.kpis.winRate.cur).toEqual({ won: 5, lost: 1 });
    expect(m.kpis.winRate.prev).toEqual({ won: 1, lost: 1 });
  });

  it("adds the stage counts and the pipeline, in B-Systems' stage order", () => {
    expect(m.snapshot.totalLeads).toBe(15);
    expect(m.snapshot.leadsPerStage).toEqual({ new: 6, negotiation: 2, won: 5, lost: 1, sending_proposal: 1 });
    expect(m.kpis.pipeline.value).toBe(700);
    expect(m.kpis.pipeline.openCount).toBe(9);
    expect(m.kpis.pipeline.byStage).toEqual([
      { stage: "new", value: 150 },
      { stage: "negotiation", value: 400 },
      { stage: "sending_proposal", value: 150 },
    ]);
  });

  it("keeps each company's 'still to collect' apart — never one summed figure", () => {
    expect(m.collect).toEqual({ bsystems: 300, byteforce: 70 });
  });

  it("adds the sources, the trend and the partner referrals", () => {
    expect(m.sources[0]).toEqual({ type: "cold_call", count: 5 });
    expect(m.sources.find((s) => s.type === "campaign_lead")?.count).toBe(1);
    expect(m.trend).toEqual([
      { month: "2026-10", won: 3, lost: 0 },
      { month: "2026-11", won: 0, lost: 1 },
    ]);
    expect(m.partnerReferred).toBe(2);
  });

  it("one person owning leads in both companies is ONE team row", () => {
    const ali = m.team!.find((r) => r.key === "user:a")!;
    expect(ali).toMatchObject({ newCount: 2, wonCount: 2, wonValue: 1000, openCount: 3 });
    /* the one company's order: won value, then new leads, then the name */
    expect(m.team!.map((r) => r.key)).toEqual(["user:a", "unassigned", "user:b"]);
  });

  it("carries the B-Systems-only figures over from the company that has them", () => {
    expect(m.needsYou).toEqual({ pendingRegistrations: 4 });
    expect(m.external).not.toBeNull();
  });
});

describe("mergeDashboards — lists interleave by time, keep their company, keep their length", () => {
  const at = (h: number) => new Date(Date.UTC(2026, 11, 11, h));
  const task = (brand: "bsystems" | "byteforce", id: string, h: number) => ({
    brand,
    kind: "follow_up" as const,
    recordId: id,
    at: at(h),
    withTime: true,
    title: id,
    href: `/x/${id}`,
  });
  const row = (brand: "bsystems" | "byteforce", id: string, h: number) => ({
    brand,
    id,
    at: at(h),
    actorLabel: "A",
    action: "update",
    trigger: "t",
    fromStage: null,
    toStage: null,
    lead: { id: `l-${id}`, name: id, archived: false },
  });
  const bs = part("bsystems", {
    tasks: { today: [task("bsystems", "b1", 9), task("bsystems", "b2", 14)], todayCount: 9, doneCount: 1 },
    activity: [row("bsystems", "a1", 12), row("bsystems", "a2", 8)],
  });
  const bf = part("byteforce", {
    tasks: { today: [task("byteforce", "f1", 11)], todayCount: 1, doneCount: 2 },
    activity: [row("byteforce", "a3", 10)],
  });
  const m = mergeDashboards([bs, bf], { ...LIMITS, tasks: 2, activity: 2 });

  it("today's tasks: earliest first across both companies, cut to the Home's length, counts summed", () => {
    expect(m.tasks.today.map((t) => [t.recordId, t.brand])).toEqual([
      ["b1", "bsystems"],
      ["f1", "byteforce"],
    ]);
    expect(m.tasks.todayCount).toBe(10);
    expect(m.tasks.doneCount).toBe(3);
  });

  it("activity: newest first across both companies, each row still its own company's", () => {
    expect(m.activity.map((r) => [r.id, r.brand])).toEqual([
      ["a1", "bsystems"],
      ["a3", "byteforce"],
    ]);
  });
});

describe("mergeFunnels — a company without a step counts the leads that went past it", () => {
  it("ByteForce has no Negotiation: its Won leads count at that step, so the funnel never climbs", () => {
    const bs = [
      { key: "added", count: 10 },
      { key: "following_up", count: 8 },
      { key: "meeting_setting", count: 6 },
      { key: "sending_proposal", count: 4 },
      { key: "negotiation", count: 3 },
      { key: "won", count: 2 },
    ];
    const bf = [
      { key: "added", count: 5 },
      { key: "following_up", count: 4 },
      { key: "meeting_setting", count: 3 },
      { key: "sending_proposal", count: 2 },
      { key: "won", count: 1 },
    ];
    const merged = mergeFunnels([bs, bf]);
    expect(merged).toEqual([
      { key: "added", count: 15 },
      { key: "following_up", count: 12 },
      { key: "meeting_setting", count: 9 },
      { key: "sending_proposal", count: 6 },
      { key: "negotiation", count: 4 },
      { key: "won", count: 3 },
    ]);
    for (let i = 1; i < merged.length; i++) expect(merged[i]!.count).toBeLessThanOrEqual(merged[i - 1]!.count);
  });
});
