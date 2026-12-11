"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { tFor } from "@/lib/i18n/core";
import { useLocale } from "@/components/shared/LocaleProvider";
import { common, leadCompany as m } from "@/lib/i18n/dict/crm";

/* ============================================================================
   ADR-113 — the lead page's company strip, for the admin of BOTH companies:

     Also in ByteForce: <its twin>         (when the other company has it)
     [Move to ByteForce] [Also open in ByteForce]

   Both buttons ask an inline confirm that says what will happen (the
   ArchiveButton pattern), then land on the lead in the other company — a moved
   lead's own page there, or the new twin. Which buttons appear is decided on
   the server (LeadCompanyPanel), from the same `moveRefusal` the API runs, so a
   button is never offered that the write would refuse; when Move is withheld
   the strip says why.

   Every string arrives translated except the few this file owns; the company
   name is a Latin proper noun in both languages.
   ========================================================================== */

type Pending = "move" | "copy" | null;

export function LeadCompanyActions({
  postUrl,
  company,
  twin,
  canMove,
  canCopy,
  moveNote,
  confirmMove,
  confirmCopy,
  moveLabel,
  copyLabel,
  alsoInLabel,
}: {
  /** this lead's company's `…/leads/[id]/company` route */
  postUrl: string;
  /** the OTHER company's name */
  company: string;
  twin: { href: string; name: string; stage: string; archived: boolean } | null;
  canMove: boolean;
  canCopy: boolean;
  /** why Move is not offered, translated — null when it is (or when a twin
      link already explains it) */
  moveNote: string | null;
  confirmMove: string;
  confirmCopy: string;
  moveLabel: string;
  copyLabel: string;
  alsoInLabel: string;
}) {
  const t = tFor(useLocale());
  const router = useRouter();
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: "move" | "copy") {
    setBusy(true);
    setError(null);
    const res = await fetch(postUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = (await res.json().catch(() => null)) as { href?: string; error?: string } | null;
    setBusy(false);
    if (!res.ok || !data?.href) {
      setError(data?.error ?? t(m.failed));
      return;
    }
    setPending(null);
    router.push(data.href);
  }

  if (!twin && !canMove && !canCopy && !moveNote) return null;

  return (
    <div className="lead-company flex flex-wrap items-center gap-2" data-lead-company={company}>
      <span className="fields-label">{t(m.label)}</span>
      {twin ? (
        <span className="inline-flex flex-wrap items-center gap-2" data-lead-twin>
          <span className="text-sm text-brand-muted">{alsoInLabel}</span>
          <Link href={twin.href} className="chip-outline" prefetch={false}>
            {twin.name} · {twin.stage}
          </Link>
        </span>
      ) : null}
      {pending ? (
        <span className="inline-flex flex-wrap items-center gap-2" role="group">
          <span className="text-sm text-brand-muted">{pending === "move" ? confirmMove : confirmCopy}</span>
          <button type="button" disabled={busy} onClick={() => run(pending)} className="btn-primary">
            {t(m.confirm)}
          </button>
          <button type="button" disabled={busy} onClick={() => setPending(null)} className="btn-ghost">
            {t(common.cancel)}
          </button>
        </span>
      ) : (
        <>
          {canMove ? (
            <button type="button" className="btn-ghost" data-lead-move onClick={() => setPending("move")}>
              {moveLabel}
            </button>
          ) : null}
          {canCopy ? (
            <button type="button" className="btn-ghost" data-lead-copy onClick={() => setPending("copy")}>
              {copyLabel}
            </button>
          ) : null}
          {moveNote ? <span className="text-sm text-brand-muted">{moveNote}</span> : null}
        </>
      )}
      {error ? (
        <span className="text-sm text-brand-danger" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
