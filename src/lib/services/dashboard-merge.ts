import { LEAD_TYPES } from "@/lib/pipeline-engine/constants";
import { countDelta, rateDelta } from "@/lib/dashboard/delta";
import type { InternalDashboard } from "./metrics";
import type {
  DashboardData,
  FunnelStep,
  SourceRow,
  TeamRow,
  TrendPoint,
} from "./dashboard";

/* ============================================================================
   ADR-111 — ONE DASHBOARD. Founder (2026-12-11): "consolidate both of the
   dashboard into one big dashboard … the dashboard … should always open into
   one dashboard, carrying all the other informations in all the dashboards
   that we have today."

   So the admin's Home is no longer one company's: `dashboardFor` still
   computes each company exactly as before (each behind its own wall, each
   with its own won record and its own stage vocabulary), and THIS file folds
   the per-company results into one `DashboardData` the same widgets render.
   Pure — no database — so every rule below is unit-tested on plain objects.

   THE RULES, one per figure:
     · counts and money ADD (won, new leads, pipeline, stage counts, sources,
       the trend, the team) — every lead belongs to exactly one company, so
       nothing is counted twice;
     · deltas are RECOMPUTED from the summed figures, never averaged;
     · the win rate is re-derived from the summed won/lost counts;
     · "still to collect" is NOT summed: B-Systems' outstanding milestones
       and ByteForce's client balance are different promises, so they stay
       two figures (`collect`), each under its own name;
     · lists (recent wins, activity, today's tasks) are interleaved by time
       and cut to the same length one company showed, each row tagged with
       its company so it links to the right CRM;
     · the funnel: a company that has no such step (ByteForce has no
       Negotiation) counts, at that step, the leads that went PAST it — the
       next step it does have — so the merged funnel never dips and climbs;
     · the B-Systems-only figures (agents, partners, Needs you) are carried
       over untouched from the company that has them.
   ========================================================================== */

/** Add `b` into `a`, key by key, keeping `a`'s key order and appending new keys. */
function addInto(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v;
  return out;
}

const sumBy = <T>(rows: T[], pick: (r: T) => number) => rows.reduce((n, r) => n + pick(r), 0);

/** Element-wise sum of equal-length series (the trend months are shared). */
function addSeries(series: number[][]): number[] {
  const len = Math.max(0, ...series.map((s) => s.length));
  return Array.from({ length: len }, (_, i) => sumBy(series, (s) => s[i] ?? 0));
}

function mergeSnapshots(parts: InternalDashboard[]): InternalDashboard {
  return {
    totalLeads: sumBy(parts, (p) => p.totalLeads),
    leadsPerStage: parts.reduce((acc, p) => addInto(acc, p.leadsPerStage), {} as Record<string, number>),
    pipelineValue: sumBy(parts, (p) => p.pipelineValue),
    wonValue: sumBy(parts, (p) => p.wonValue),
    wonCount: sumBy(parts, (p) => p.wonCount),
    lostCount: sumBy(parts, (p) => p.lostCount),
    /* NEVER DISPLAYED merged: the page reads `collect`, one figure per company
       (the rule above). The type needs a number here; a widget that wants
       "still to collect" must read `collect`, not this. */
    toBeCollected: sumBy(parts, (p) => p.toBeCollected),
    openCount: sumBy(parts, (p) => p.openCount),
    parkedValue: sumBy(parts, (p) => p.parkedValue),
    parkedCount: sumBy(parts, (p) => p.parkedCount),
    pipelineByStage: parts.reduce(
      (acc, p) => addInto(acc, p.pipelineByStage),
      {} as Record<string, number>,
    ),
  };
}

/** The merged funnel — see the rule above. Exported for its own tests. */
export function mergeFunnels(funnels: FunnelStep[][]): FunnelStep[] {
  if (funnels.length === 0) return [];
  /* the longest funnel is the base order (B-Systems' — its steps are a
     superset); a key no base carries is placed before the last (Won) step */
  const base = [...funnels].sort((a, b) => b.length - a.length)[0]!.map((s) => s.key);
  for (const f of funnels) {
    for (const s of f) {
      if (!base.includes(s.key)) base.splice(Math.max(1, base.length - 1), 0, s.key);
    }
  }
  return base.map((key, i) => ({
    key,
    count: sumBy(funnels, (f) => {
      const own = new Map(f.map((s) => [s.key, s.count]));
      if (own.has(key)) return own.get(key)!;
      /* no such step here: the leads that went past it are the next step's */
      for (const later of base.slice(i + 1)) if (own.has(later)) return own.get(later)!;
      return 0;
    }),
  }));
}

function mergeSources(parts: SourceRow[][]): SourceRow[] {
  const counts = new Map<string, number>();
  /* LEAD_TYPES first so zero rows keep their stable order, as in one company */
  for (const type of LEAD_TYPES) counts.set(type, 0);
  for (const rows of parts) for (const r of rows) counts.set(r.type, (counts.get(r.type) ?? 0) + r.count);
  return [...counts.entries()]
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);
}

function mergeTrend(parts: TrendPoint[][]): TrendPoint[] {
  const first = parts[0] ?? [];
  return first.map((p, i) => ({
    month: p.month,
    won: sumBy(parts, (t) => t[i]?.won ?? 0),
    lost: sumBy(parts, (t) => t[i]?.lost ?? 0),
  }));
}

function mergeTeams(parts: Array<TeamRow[] | null>): TeamRow[] | null {
  const present = parts.filter((t): t is TeamRow[] => t !== null);
  if (present.length === 0) return null;
  /* the SAME person owning leads in both companies is one row: the key is the
     account (`user:<id>`), the SalesRep card or the partner company */
  const rows = new Map<string, TeamRow>();
  for (const team of present) {
    for (const r of team) {
      const row = rows.get(r.key);
      if (!row) {
        rows.set(r.key, { ...r });
        continue;
      }
      row.newCount += r.newCount;
      row.wonCount += r.wonCount;
      row.wonValue += r.wonValue;
      row.lostCount += r.lostCount;
      row.openCount += r.openCount;
      row.name ??= r.name;
    }
  }
  return [...rows.values()].sort(
    (a, b) =>
      b.wonValue - a.wonValue ||
      b.newCount - a.newCount ||
      (a.name ?? "￿").localeCompare(b.name ?? "￿"),
  );
}

/** Fold one company's dashboards into one. A single part comes back as is. */
export function mergeDashboards(
  parts: DashboardData[],
  limits: { tasks: number; activity: number; wins: number },
): DashboardData {
  if (parts.length === 0) throw new Error("mergeDashboards needs at least one company");
  if (parts.length === 1) return parts[0]!;
  const head = parts[0]!;
  const k = parts.map((p) => p.kpis);

  const won = {
    value: sumBy(k, (x) => x.won.value),
    count: sumBy(k, (x) => x.won.count),
    prevValue: sumBy(k, (x) => x.won.prevValue),
    prevCount: sumBy(k, (x) => x.won.prevCount),
    spark: addSeries(k.map((x) => x.won.spark)),
  };
  const newLeads = {
    value: sumBy(k, (x) => x.newLeads.value),
    prev: sumBy(k, (x) => x.newLeads.prev),
    spark: addSeries(k.map((x) => x.newLeads.spark)),
  };
  const rateCur = { won: sumBy(k, (x) => x.winRate.cur.won), lost: sumBy(k, (x) => x.winRate.cur.lost) };
  const ratePrev = { won: sumBy(k, (x) => x.winRate.prev.won), lost: sumBy(k, (x) => x.winRate.prev.lost) };
  const snapshot = mergeSnapshots(parts.map((p) => p.snapshot));

  const byTimeDesc = <T extends { at: Date; id: string }>(a: T, b: T) =>
    b.at.getTime() - a.at.getTime() || (a.id < b.id ? 1 : -1);

  return {
    brand: head.brand,
    brands: parts.flatMap((p) => p.brands),
    scope: head.scope,
    period: head.period,
    now: head.now,
    snapshot,
    kpis: {
      won: { ...won, delta: countDelta(won.value, won.prevValue) },
      newLeads: { ...newLeads, delta: countDelta(newLeads.value, newLeads.prev) },
      winRate: { cur: rateCur, prev: ratePrev, delta: rateDelta(rateCur, ratePrev) },
      pipeline: {
        value: snapshot.pipelineValue,
        openCount: snapshot.openCount,
        parkedValue: snapshot.parkedValue,
        parkedCount: snapshot.parkedCount,
        byStage: Object.entries(snapshot.pipelineByStage).map(([stage, value]) => ({ stage, value })),
      },
    },
    funnel: mergeFunnels(parts.map((p) => p.funnel)),
    sources: mergeSources(parts.map((p) => p.sources)),
    partnerReferred: parts.some((p) => p.partnerReferred !== null)
      ? sumBy(parts, (p) => p.partnerReferred ?? 0)
      : null,
    trend: mergeTrend(parts.map((p) => p.trend)),
    team: mergeTeams(parts.map((p) => p.team)),
    recentWins: parts
      .flatMap((p) => p.recentWins)
      .sort((a, b) => b.wonAt.getTime() - a.wonAt.getTime() || (a.id < b.id ? 1 : -1))
      .slice(0, limits.wins),
    activity: parts.flatMap((p) => p.activity).sort(byTimeDesc).slice(0, limits.activity),
    tasks: {
      today: parts
        .flatMap((p) => p.tasks.today)
        .sort((a, b) => a.at.getTime() - b.at.getTime())
        .slice(0, limits.tasks),
      todayCount: sumBy(parts, (p) => p.tasks.todayCount),
      doneCount: sumBy(parts, (p) => p.tasks.doneCount),
    },
    collect: Object.assign({}, ...parts.map((p) => p.collect)),
    external: parts.find((p) => p.external)?.external ?? null,
    needsYou: parts.find((p) => p.needsYou)?.needsYou ?? null,
  };
}
