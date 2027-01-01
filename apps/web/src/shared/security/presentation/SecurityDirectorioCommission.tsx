import { useEffect, useState } from "react";
import { Save, Plus } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { listCommissionRates, setCommissionRate, type CommissionRate } from "@shared/directorio/directorio.pro-commission-admin";

// DIR-5·P0 · Super-admin edita el % de comisión por plan del Directorio. RPCs gateadas is_superadmin.
const COPY = {
  es: { title: "Comisión del Directorio (% por plan)", hint: "El % se cobra sobre el monto facturado por el pro; se acumula y se cobra con su mensualidad.", save: "Guardar", add: "Añadir plan", planKey: "Clave del plan", label: "Nombre", active: "Activo", empty: "Sin planes configurados." },
  en: { title: "Directory commission (% per plan)", hint: "The % is charged on the pro's invoiced amount; it accrues and is billed with their monthly fee.", save: "Save", add: "Add plan", planKey: "Plan key", label: "Name", active: "Active", empty: "No plans configured." },
} as const;
const FLD = "rounded-lg border border-border bg-background p-2 text-sm";

export function SecurityDirectorioCommission() {
  const c = COPY[currentLang() === "en" ? "en" : "es"];
  const [rows, setRows] = useState<CommissionRate[]>([]);
  const [busy, setBusy] = useState(false);
  const [add, setAdd] = useState({ planKey: "", label: "", pct: 10 });
  const load = () => { void listCommissionRates().then(setRows).catch(() => setRows([])); };
  useEffect(load, []);
  const save = async (planKey: string, label: string, pct: number, active: boolean) => {
    setBusy(true); await setCommissionRate(planKey, label, pct, active); setBusy(false); load();
  };
  const edit = (planKey: string, patch: Partial<CommissionRate>) =>
    setRows((rs) => rs.map((r) => (r.planKey === planKey ? { ...r, ...patch } : r)));
  return (
    <div className="space-y-3">
      <h2 className="font-display text-lg font-bold text-foreground">{c.title}</h2>
      <p className="text-xs text-muted-foreground">{c.hint}</p>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">{c.empty}</p> : rows.map((r) => (
        <div key={r.planKey} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3">
          <span className="min-w-0 flex-1 font-bold text-foreground">{r.label || r.planKey} <span className="text-xs font-normal text-muted-foreground">· {r.planKey}</span></span>
          <input type="number" min={0} max={100} step={0.5} value={r.pct} onChange={(e) => edit(r.planKey, { pct: Number(e.target.value) })} className={`${FLD} w-24`} />
          <label className="flex items-center gap-1 text-xs text-muted-foreground"><input type="checkbox" checked={r.active} onChange={(e) => edit(r.planKey, { active: e.target.checked })} />{c.active}</label>
          <button type="button" disabled={busy} onClick={() => void save(r.planKey, r.label, r.pct, r.active)} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><Save className="h-4 w-4" />{c.save}</button>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-border p-3">
        <input value={add.planKey} onChange={(e) => setAdd({ ...add, planKey: e.target.value })} placeholder={c.planKey} className={`${FLD} w-32`} />
        <input value={add.label} onChange={(e) => setAdd({ ...add, label: e.target.value })} placeholder={c.label} className={`${FLD} w-36`} />
        <input type="number" min={0} max={100} step={0.5} value={add.pct} onChange={(e) => setAdd({ ...add, pct: Number(e.target.value) })} className={`${FLD} w-24`} />
        <button type="button" disabled={busy || !add.planKey.trim()} onClick={() => { void save(add.planKey.trim(), add.label.trim(), add.pct, true); setAdd({ planKey: "", label: "", pct: 10 }); }} className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground disabled:opacity-50"><Plus className="h-4 w-4" />{c.add}</button>
      </div>
    </div>
  );
}
