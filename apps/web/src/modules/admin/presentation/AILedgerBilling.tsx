import { useState } from "react";
import { Check } from "lucide-react";
import { formatCurrency } from "@shared/lib/format";
import type { LedgerBilling } from "@admin/application/useAILedger.hook";

// Facturación y margen del tenant (mensual): plan suscripto + precios (editables) → ingreso, costo, margen.
export function AILedgerBilling({ b, onSave }: {
  b: LedgerBilling;
  onSave: (hub: number, calls: number, has: boolean, plan: string) => Promise<boolean>;
}) {
  const [plan, setPlan] = useState(b.plan_name || "");
  const [hub, setHub] = useState(String(b.plan_hub_monthly));
  const [calls, setCalls] = useState(String(b.plan_calls_monthly));
  const [has, setHas] = useState(b.has_calls_plan);
  const [saved, setSaved] = useState(false);
  const inp = "mt-1 rounded border border-border bg-background p-1 font-mono text-sm";
  const dirty = () => setSaved(false);
  const save = async () => setSaved(await onSave(Number(hub) || 0, Number(calls) || 0, has, plan.trim()));
  return (
    <div className="rounded-lg border border-border p-3 text-sm">
      <div className="mb-2 font-bold text-foreground">Facturación y margen (mensual · lo que le cobrás)</div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs text-muted-foreground">Plan de Núcleo<br /><input value={plan} onChange={(e) => { setPlan(e.target.value); dirty(); }} placeholder="ej. Pro" className={`${inp} w-32`} /></label>
        <label className="text-xs text-muted-foreground">Plan HUB/mes<br /><input value={hub} onChange={(e) => { setHub(e.target.value); dirty(); }} className={`${inp} w-24`} /></label>
        <label className="text-xs text-muted-foreground">Plan llamadas/mes<br /><input value={calls} onChange={(e) => { setCalls(e.target.value); dirty(); }} className={`${inp} w-24`} /></label>
        <label className="flex items-center gap-1 text-xs text-muted-foreground"><input type="checkbox" checked={has} onChange={(e) => { setHas(e.target.checked); dirty(); }} /> tiene plan de llamadas</label>
        <button type="button" onClick={() => void save()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">Guardar</button>
        {saved && <span className="inline-flex items-center gap-1 text-xs text-green-600"><Check className="h-3 w-3" />guardado</span>}
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-muted-foreground">
        <span>Ingreso: <b className="text-foreground">{formatCurrency(b.income_monthly)}</b></span>
        <span>Costo(30d): <b className="text-foreground">{formatCurrency(b.cost_monthly)}</b></span>
        <span>Margen: <b className={b.margin_monthly >= 0 ? "text-green-600" : "text-destructive"}>{formatCurrency(b.margin_monthly)} · {b.margin_pct}%</b></span>
      </div>
    </div>
  );
}
