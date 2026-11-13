import { useState } from "react";
import { X } from "lucide-react";
import type { OfficialForm, OfficialFormInput } from "@documents/domain/official-form.types";

type Props = { initial: OfficialForm | null; onSave: (f: OfficialFormInput) => void; onClose: () => void };

export function OfficialFormEditor({ initial, onSave, onClose }: Props) {
  const [f, setF] = useState<OfficialFormInput>({
    id: initial?.id, jurisdiction: initial?.jurisdiction ?? "PR", category: initial?.category ?? "",
    code: initial?.code ?? "", name: initial?.name ?? "", authority: initial?.authority ?? "",
    frequency: initial?.frequency ?? "annual", sourceUrl: initial?.sourceUrl ?? "",
    description: initial?.description ?? "", fillable: initial?.fillable ?? false, active: initial?.active ?? true,
  });
  const set = (k: keyof OfficialFormInput, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const submit = () => { if (f.name && f.category) onSave(f); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-lg space-y-3 rounded-2xl border border-border bg-background p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">{initial ? "Editar formulario" : "Nuevo formulario"}</h2>
          <button type="button" onClick={onClose}><X className="h-5 w-5 text-muted-foreground" /></button></div>
        <div className="grid grid-cols-2 gap-2">
          <input className={fld} placeholder="Jurisdicción (PR/US)" value={f.jurisdiction} onChange={(e) => set("jurisdiction", e.target.value)} />
          <input className={fld} placeholder="Categoría" value={f.category} onChange={(e) => set("category", e.target.value)} />
          <input className={fld} placeholder="Código" value={f.code ?? ""} onChange={(e) => set("code", e.target.value)} />
          <input className={fld} placeholder="Autoridad" value={f.authority ?? ""} onChange={(e) => set("authority", e.target.value)} />
        </div>
        <input className={fld} placeholder="Nombre del formulario" value={f.name} onChange={(e) => set("name", e.target.value)} />
        <input className={fld} placeholder="URL oficial" value={f.sourceUrl ?? ""} onChange={(e) => set("sourceUrl", e.target.value)} />
        <textarea className={fld} rows={2} placeholder="Descripción" value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        <div className="flex items-center justify-between gap-2">
          <select className={fld} value={f.frequency ?? ""} onChange={(e) => set("frequency", e.target.value)}>
            <option value="monthly">Mensual</option><option value="quarterly">Trimestral</option><option value="annual">Anual</option><option value="event">Evento</option></select>
          <label className="flex items-center gap-2 whitespace-nowrap text-sm"><input type="checkbox" checked={f.fillable} onChange={(e) => set("fillable", e.target.checked)} />Rellenable</label>
        </div>
        <button type="button" onClick={submit} className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Guardar</button>
      </div>
    </div>
  );
}
