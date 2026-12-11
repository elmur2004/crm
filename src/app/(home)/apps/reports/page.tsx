import { redirect } from "next/navigation";
import { LAUNCHER_PATH, reportsHrefFor } from "@/lib/launcher/apps";
import { requireLauncherUser } from "@/lib/launcher/guard";

/* ============================================================================
   REPORTS & DASHBOARDS — the old second-level screen, now a forward.

   It used to list the two company dashboards and the daily report. ADR-111
   (founder, 2026-12-11: "consolidate both of the dashboard into one big
   dashboard. So the dashboard pop-up in the welcome menu should always open
   into one dashboard") made the two dashboards ONE, and the launcher tile now
   opens it directly; the daily report is one click away in the Reports menu
   of the shell's header. So this address is only a stale bookmark: it sends
   the reader to the same place the tile does (the dashboard, or the daily
   report for somebody with no dashboard), and somebody with neither back to
   the grid, which will not show them the tile either.

   Same wall as the grid: outside the proxy matcher, guarded first.
   ========================================================================== */

export default async function ReportsPage() {
  const user = await requireLauncherUser();
  redirect(reportsHrefFor(user) ?? LAUNCHER_PATH);
}
