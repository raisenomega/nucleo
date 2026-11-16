import { useState } from "react";
import { X } from "lucide-react";
import { useBusinessContext } from "@admin/application/useBusinessContext.hook";
import { INDUSTRIES, REGIONS, REGION_LABELS, SIZES, SIZE_LABELS, GOALS, type BusinessProfile } from "@admin/domain/business-context.constants";

const INP = "w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm";
const chipCls = (on: boolean) => `rounded-full px-2.5 py-1 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`;

// Wizard centrado SOLO-CEO: captura el contexto del negocio para que TODOS los agentes lo lean.
export function BusinessContextWizard({ onClose }: { onClose: () => void }) {
  const { profile, loading, saving, save } = useBusinessContext();
  const [f, setF] = useState<BusinessProfile>({});
  const c = { ...profile, ...f };
  const comps = c.competitors ?? [];
  const set = (k: keyof BusinessProfile, v: unknown) => setF((s) => ({ ...s, [k]: v }));
  const toggle = (k: "regions" | "primary_goal", v: string) => { const a = (c[k] as string[] | undefined) ?? []; set(k, a.includes(v) ? a.filter((x) => x !== v) : [...a, v]); };
  const Lbl = ({ t }: { t: string }) => <label className="mt-2 block text-xs font-bold text-muted-foreground">{t}</label>;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[88vh] w-full max-w-lg space-y-1 overflow-y-auto rounded-2xl bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div><h2 className="font-display text-lg font-bold text-foreground">Contexto del negocio</h2>
            <p className="text-xs text-muted-foreground">Para que todos los agentes sepan en qué negocio corren y comparen con tus competidores LOCALES, no con gigantes.</p></div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        {loading ? <p className="py-6 text-center text-sm text-muted-foreground">…</p> : <>
          <Lbl t="Industria" />
          <select className={INP} value={c.industry ?? ""} onChange={(e) => set("industry", e.target.value)}>
            <option value="">—</option>{INDUSTRIES.map((x) => <option key={x} value={x}>{x}</option>)}</select>
          <Lbl t="Región(es)" />
          <div className="flex flex-wrap gap-1">{REGIONS.map((x) => <button key={x} type="button" onClick={() => toggle("regions", x)} className={chipCls((c.regions ?? []).includes(x))}>{REGION_LABELS[x]}</button>)}</div>
          <Lbl t="Municipio / área (PR)" /><input className={INP} value={c.municipio ?? ""} onChange={(e) => set("municipio", e.target.value)} />
          <Lbl t="Qué hace" /><input className={INP} value={c.business_what ?? ""} onChange={(e) => set("business_what", e.target.value)} />
          <Lbl t="Para quién" /><input className={INP} value={c.business_to_whom ?? ""} onChange={(e) => set("business_to_whom", e.target.value)} />
          <Lbl t="Diferenciador" /><input className={INP} value={c.business_diff ?? ""} onChange={(e) => set("business_diff", e.target.value)} />
          <div className="flex gap-2">
            <div className="flex-1"><Lbl t="Tamaño" />
              <select className={INP} value={c.business_size ?? ""} onChange={(e) => set("business_size", e.target.value)}>
                <option value="">—</option>{SIZES.map((x) => <option key={x} value={x}>{SIZE_LABELS[x]}</option>)}</select></div>
            <div className="w-24"><Lbl t="Años" /><input type="number" className={INP} value={c.years_operating ?? ""} onChange={(e) => set("years_operating", e.target.value ? Number(e.target.value) : null)} /></div>
          </div>
          <Lbl t="Competidores LOCALES (nombre)" />
          {comps.map((cp, i) => <input key={i} className={`${INP} mt-1`} value={cp.name} placeholder="Competidor local real"
            onChange={(e) => set("competitors", comps.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />)}
          <button type="button" onClick={() => set("competitors", [...comps, { name: "" }])} className="mt-1 block text-xs font-bold text-primary">+ Agregar competidor</button>
          <Lbl t="Metas" />
          <div className="flex flex-wrap gap-1">{GOALS.map((x) => <button key={x} type="button" onClick={() => toggle("primary_goal", x)} className={chipCls((c.primary_goal ?? []).includes(x))}>{x}</button>)}</div>
          <Lbl t="Meta de ingresos ($)" /><input type="number" className={INP} value={c.revenue_target ?? ""} onChange={(e) => set("revenue_target", e.target.value ? Number(e.target.value) : null)} />
          <button type="button" disabled={saving} className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
            onClick={async () => { if (await save({ ...c, competitors: comps.filter((x) => x.name.trim()) })) onClose(); }}>{saving ? "Guardando…" : "Guardar contexto"}</button>
        </>}
      </div>
    </div>
  );
}
