import { useTenantRequests } from "./useTenantRequests.hook";
import { useTenantOpportunities } from "./useTenantOpportunities.hook";
import { DIR_ANALYTICS_COPY } from "@directorio-public/data/directorio-analytics.copy";
import type { DirLang } from "@directorio-public/data/copy";

const TILE = "rounded-lg border border-border bg-card p-3";

// DIR-R31 · Analytics del tenant (modal desde el grid): su actividad en el Directorio — solicitudes/oportunidades
// publicadas, propuestas recibidas, adjudicadas. Reusa useTenantRequests + useTenantOpportunities. Sin BD/RPC nuevo.
export function TenantAnalytics({ lang }: { lang: DirLang }) {
  const c = DIR_ANALYTICS_COPY[lang];
  const { rows: reqs } = useTenantRequests();
  const { rows: opps } = useTenantOpportunities();
  const all = [...reqs, ...opps];
  const proposals = all.reduce((n, r) => n + r.proposalsCount, 0);
  const awarded = all.filter((r) => r.status === "awarded").length;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{c.tIntro}</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.tPublished}</p><p className="text-lg font-bold text-foreground">{reqs.length}</p></div>
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.tOpps}</p><p className="text-lg font-bold text-foreground">{opps.length}</p></div>
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.tProposals}</p><p className="text-lg font-bold text-foreground">{proposals}</p></div>
        <div className={TILE}><p className="text-xs text-muted-foreground">{c.tAwarded}</p><p className="text-lg font-bold text-green-600">{awarded}</p></div>
      </div>
    </div>
  );
}
