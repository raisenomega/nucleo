import { useState } from "react";
import type { FormLine, FormLineInput } from "@documents/domain/official-form-line.types";

type Props = { initial: FormLine | null; formCode: string; revision: string; fiscalYear: number; onSave: (l: FormLineInput) => void; onCancel: () => void };

// FF-11a.1b · Alta/edición de UNA línea de la estructura. revision/fiscalYear vienen del editor (nivel forma).
export function FormLineForm({ initial, formCode, revision, fiscalYear, onSave, onCancel }: Props) {
  const [l, setL] = useState({
    parte: initial?.parte ?? "", lineNo: initial?.lineNo ?? "", label: initial?.label ?? "", block: initial?.block ?? "",
    kind: initial?.kind ?? "", sort: initial?.sort ?? 0, requiresAup: initial?.requiresAup ?? false, requiresInformativa: initial?.requiresInformativa ?? false,
  });
  const set = (k: keyof typeof l, v: string | number | boolean) => setL((p) => ({ ...p, [k]: v }));
  const fld = "rounded-lg border border-border bg-background p-2 text-sm";
  const submit = () => {
    if (!l.parte || !l.lineNo || !l.label) return;
    onSave({ id: initial?.id, formCode, revision, fiscalYear, parte: l.parte, lineNo: l.lineNo, label: l.label,
      block: l.block || null, kind: l.kind || null, sort: Number(l.sort) || 0, requiresAup: l.requiresAup, requiresInformativa: l.requiresInformativa });
  };
  return (
    <div className="space-y-2 rounded-xl border border-primary/40 bg-muted/30 p-3">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <input className={fld} placeholder="Parte/Sección" value={l.parte} onChange={(e) => set("parte", e.target.value)} />
        <input className={fld} placeholder="Nº línea (ej. 2(d))" value={l.lineNo} onChange={(e) => set("lineNo", e.target.value)} />
        <input className={fld} placeholder="Bloque (opc.)" value={l.block} onChange={(e) => set("block", e.target.value)} />
        <input className={fld} type="number" placeholder="Orden" value={l.sort} onChange={(e) => set("sort", Number(e.target.value))} />
      </div>
      <input className={`${fld} w-full`} placeholder="Etiqueta oficial" value={l.label} onChange={(e) => set("label", e.target.value)} />
      <div className="flex flex-wrap items-center gap-3">
        <input className={fld} placeholder="kind (income/tax/…)" value={l.kind} onChange={(e) => set("kind", e.target.value)} />
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={l.requiresAup} onChange={(e) => set("requiresAup", e.target.checked)} />AUP</label>
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={l.requiresInformativa} onChange={(e) => set("requiresInformativa", e.target.checked)} />Informativa</label>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-border px-3 py-1 text-sm font-bold text-foreground">Cancelar</button>
          <button type="button" onClick={submit} className="rounded-lg bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">Guardar línea</button>
        </div>
      </div>
    </div>
  );
}
