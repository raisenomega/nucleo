import { useEffect, useState } from "react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { formatCurrency } from "@shared/lib/format";
import { fmtTok } from "@admin/presentation/AILedgerPage";
import type { LedgerRow, LedgerDetail } from "@admin/application/useAILedger.hook";

// Modal del Libro Mayor por tenant: KPIs + pronóstico + facturación/margen (editable) + por agente + por modelo.
export function AILedgerModal({ row, loadDetail, saveBilling, onClose }: {
  row: LedgerRow;
  loadDetail: (id: string) => Promise<LedgerDetail>;
  saveBilling: (id: string, hub: number, calls: number, has: boolean) => Promise<boolean>;
  onClose: () => void;
}) {
  const [d, setD] = useState<LedgerDetail>(null);
  const [hub, setHub] = useState("0"); const [calls, setCalls] = useState("0"); const [has, setHas] = useState(false); const [saved, setSaved] = useState(false);
  useEffect(() => { void loadDetail(row.tenant_id).then((x) => { setD(x); if (x) { setHub(String(x.billing.plan_hub_monthly)); setCalls(String(x.billing.plan_calls_monthly)); setHas(x.billing.has_calls_plan); } }); }, [row.tenant_id, loadDetail]);
  const save = async () => { const ok = await saveBilling(row.tenant_id, Number(hub) || 0, Number(calls) || 0, has); setSaved(ok); if (ok) void loadDetail(row.tenant_id).then(setD); };
  const Kpi = ({ l, v }: { l: string; v: string }) => <div className="rounded-lg bg-secondary p-2"><div className="text-xs text-muted-foreground">{l}</div><div className="font-mono font-bold text-foreground">{v}</div></div>;
  const Bar = ({ label, cost, sub }: { label: string; cost: number; sub: string }) => <li className="flex items-center justify-between gap-2 border-t border-border py-1 text-sm"><span className="text-foreground">{label} <span className="text-muted-foreground">· {sub}</span></span><span className="font-mono">{formatCurrency(cost)}</span></li>;
  const inp = "mt-1 w-24 rounded border border-border bg-background p-1 font-mono text-sm";
  return (
    <ScreenModal onClose={onClose}>
      <div className="max-w-2xl space-y-4 p-5">
        <h2 className="font-display text-lg font-bold text-foreground">{row.name} — Libro Mayor <span className="text-sm text-muted-foreground">· 90d</span></h2>
        {!d ? <p className="text-sm text-muted-foreground">…</p> : <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Kpi l="Costo" v={formatCurrency(d.cost)} /><Kpi l="Conversaciones" v={String(d.sessions)} /><Kpi l="Tokens" v={fmtTok(d.tokens)} /><Kpi l="Llamadas LLM" v={String(d.calls)} />
          </div>
          <div className="rounded-lg border border-border p-3 text-sm">
            <div className="mb-1 font-bold text-foreground">Pronóstico (ritmo 30d: {formatCurrency(d.rate_per_day)}/día)</div>
            <div className="flex flex-wrap gap-4 text-muted-foreground"><span>30d: <b className="text-foreground">{formatCurrency(d.proj30)}</b></span><span>60d: <b className="text-foreground">{formatCurrency(d.proj60)}</b></span><span>90d: <b className="text-foreground">{formatCurrency(d.proj90)}</b></span></div>
          </div>
          <div className="rounded-lg border border-border p-3 text-sm">
            <div className="mb-2 font-bold text-foreground">Facturación y margen (mensual · lo que le cobrás)</div>
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-xs text-muted-foreground">Plan HUB/mes<br /><input value={hub} onChange={(e) => { setHub(e.target.value); setSaved(false); }} className={inp} /></label>
              <label className="text-xs text-muted-foreground">Plan llamadas/mes<br /><input value={calls} onChange={(e) => { setCalls(e.target.value); setSaved(false); }} className={inp} /></label>
              <label className="flex items-center gap-1 text-xs text-muted-foreground"><input type="checkbox" checked={has} onChange={(e) => { setHas(e.target.checked); setSaved(false); }} /> tiene plan de llamadas</label>
              <button type="button" onClick={() => void save()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">Guardar</button>
              {saved && <span className="text-xs text-green-600">✓ guardado</span>}
            </div>
            <div className="mt-2 flex flex-wrap gap-4 text-muted-foreground"><span>Ingreso: <b className="text-foreground">{formatCurrency(d.billing.income_monthly)}</b></span><span>Costo(30d): <b className="text-foreground">{formatCurrency(d.billing.cost_monthly)}</b></span><span>Margen: <b className={d.billing.margin_monthly >= 0 ? "text-green-600" : "text-destructive"}>{formatCurrency(d.billing.margin_monthly)} · {d.billing.margin_pct}%</b></span></div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div><div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por agente</div><ul>{d.by_agent.map((a) => <Bar key={a.agent} label={a.agent} cost={a.cost} sub={`${fmtTok(a.tokens)} · ${a.calls}`} />)}</ul></div>
            <div><div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por modelo</div><ul>{d.by_model.map((m) => <Bar key={m.model} label={m.model} cost={m.cost} sub={`${fmtTok(m.tokens)} · ${m.calls}`} />)}</ul></div>
          </div>
        </>}
      </div>
    </ScreenModal>
  );
}
