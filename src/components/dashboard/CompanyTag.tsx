import type { Brand } from "@/lib/pipeline-engine/constants";
import { companyNames } from "@/lib/i18n/dict/dashboard";
import type { DashCtx } from "./ctx";

/* ADR-111 — on the ONE dashboard a task, a win or a history row can be either
   company's, so each wears its company's name. On a one-company view the tag
   would repeat the header on every row, so it is not drawn there. */
export function CompanyTag({ brand, ctx }: { brand: Brand; ctx: DashCtx }) {
  if (!ctx.merged) return null;
  return (
    <span className="db-pill db-pill--co" data-company={brand}>
      {ctx.t(companyNames[brand])}
    </span>
  );
}
