"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMsg, tFor } from "@/lib/i18n/core";
import { useLocale } from "@/components/shared/LocaleProvider";
import { archiveMsgs } from "@/lib/i18n/dict/crm";

/* ============================================================================
   ADR-112 — the Archive button ON A BOARD CARD. Founder (2026-12-11): "I need
   to add an archive button". The lead page has had one since ADR-043; this
   puts it where the founder works, beside Call and WhatsApp on every card of
   both boards.

   ONE CLICK, no confirm: archiving loses nothing (ADR-043 — a soft-hide flag),
   the shell's Undo button takes it back at once (setArchived records the
   inverse), and the Archive page lists it with its Unarchive button.

   WHERE: an icon in the card's top inline-end corner, above the drag grip
   (`.bcard-archive`, design-system.css says why) — a direct child of the card,
   never in the chip row, where it sat under the card's centre and a tap meant
   to open the lead archived it. Its name is spoken (aria-label) and shown on
   hover (title).

   The click guards are the card chips' own: stopPropagation on the click AND
   the pointer-down, so it neither drags the card nor opens the lead. It posts
   to the company's own namespace (`apiBase`, the board's) — the brand of a
   write is always the route's (ADR-067), and the route's wall
   (requireLeadAccess) is the same one that put the card on this board.
   ========================================================================== */
export function CardArchiveButton({
  apiBase,
  leadId,
  leadName,
}: {
  apiBase: string;
  leadId: string;
  leadName: string;
}) {
  const t = tFor(useLocale());
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="bcard-archive"
      disabled={busy}
      data-card-archive
      aria-label={t(formatMsg(archiveMsgs.archiveCardAria, { name: leadName }))}
      title={t(archiveMsgs.archive)}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={async (e) => {
        e.stopPropagation();
        setBusy(true);
        const res = await fetch(`${apiBase}/leads/${leadId}/archive`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: true }),
        });
        setBusy(false);
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          window.alert(data?.error ?? t(archiveMsgs.archiveFailed));
          return;
        }
        router.refresh();
      }}
    >
      {/* an archive box: a lid over a box with a handle slot */}
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden focusable="false">
        <rect x="1.5" y="2.5" width="13" height="3.5" rx="1" />
        <path d="M2.75 6v6.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1V6" />
        <path d="M6.5 9h3" strokeLinecap="round" />
      </svg>
    </button>
  );
}
