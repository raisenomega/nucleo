import { useState } from "react";
import { useTenantRequests } from "./useTenantRequests.hook";
import { useTenantOpportunities } from "./useTenantOpportunities.hook";
import { DIR_ANALYTICS_COPY } from "@directorio-public/data/directorio-analytics.copy";
import type { DirLang } from "@directorio-public/data/copy";
import { TenantAnalyticsRows } from "./TenantAnalyticsRows";
import { TenantAwardedList } from "./TenantAwardedList";
import { TenantProposalsList } from "./TenantProposalsList";

type View = "req" | "opp" | "prop" | "awarded";

// DIR-R31/R35 · Analytics del tenant (modal): 4 tiles CLICKEABLES → detalle de cada métrica (solicitudes/
// oportunidades publicadas, propuestas recibidas con el pro que propuso, adjudicadas con el pro adjudicado).
export function TenantAnalytics({ lang }: { lang: DirLang }) {
  const c = DIR_ANALYTICS_COPY[lang];
  const { rows: reqs } = useTenantRequests();
  const { rows: opps } = useTenantOpportunities();
  const [view, setView] = useState<View | null>(null);
  const all = [...reqs, ...opps];
  const proposals = all.reduce((n, r) => n + r.proposalsCount, 0);
  const awarded = all.filter((r) => r.status === "awarded").length;
  const tiles: { k: View; label: string; val: number; green?: boolean }[] = [
    { k: "req", label: c.tPublished, val: reqs.length },
    { k: "opp", label: c.tOpps, val: opps.length },
    { k: "prop", label: c.tProposals, val: proposals },
    { k: "awarded", label: c.tAwarded, val: awarded, green: true },
  ];
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{view ? c.detailHint : c.tIntro}</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <button key={t.k} type="button" onClick={() => setView((v) => (v === t.k ? null : t.k))}
            className={`rounded-lg border p-3 text-left transition ${view === t.k ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"}`}>
            <p className="text-xs text-muted-foreground">{t.label}</p>
            <p className={`text-lg font-bold ${t.green ? "text-green-600" : "text-foreground"}`}>{t.val}</p>
          </button>
        ))}
      </div>
      {view === "req" && <TenantAnalyticsRows rows={reqs} lang={lang} />}
      {view === "opp" && <TenantAnalyticsRows rows={opps} lang={lang} />}
      {view === "prop" && <TenantProposalsList reqs={reqs} opps={opps} lang={lang} />}
      {view === "awarded" && <TenantAwardedList lang={lang} />}
    </div>
  );
}
