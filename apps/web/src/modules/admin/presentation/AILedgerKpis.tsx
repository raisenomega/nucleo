import { formatCurrency } from "@shared/lib/format";
import { fmtTok } from "@admin/presentation/AILedgerPage";
import type { LedgerDetail } from "@admin/application/useAILedger.hook";

// Fila de KPIs del modal: Costo · Token Optimizado (ahorro real $ + % vs costo original) · Conversaciones · Tokens · Llamadas.
export function AILedgerKpis({ d }: { d: NonNullable<LedgerDetail> }) {
  const Kpi = ({ l, v, sub, accent }: { l: string; v: string; sub?: string; accent?: boolean }) => (
    <div className="rounded-lg bg-secondary p-2">
      <div className="text-xs text-muted-foreground">{l}</div>
      <div className={`font-mono font-bold ${accent ? "text-green-600" : "text-foreground"}`}>{v}</div>
      {sub && <div className="text-[11px] text-muted-foreground">{sub}</div>}
    </div>
  );
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      <Kpi l="Costo" v={formatCurrency(d.cost)} />
      <Kpi l="Token Optimizado" v={formatCurrency(d.saved_usd)} sub={`${d.saved_pct}% ahorrado · original ${formatCurrency(d.cost_original)}`} accent />
      <Kpi l="Conversaciones" v={String(d.sessions)} />
      <Kpi l="Tokens" v={fmtTok(d.tokens)} sub={d.tokens_in !== undefined ? `${fmtTok(d.tokens_in)} entrada · ${fmtTok(d.tokens_out ?? 0)} salida` : undefined} />
      <Kpi l="Llamadas LLM" v={String(d.calls)} />
    </div>
  );
}
