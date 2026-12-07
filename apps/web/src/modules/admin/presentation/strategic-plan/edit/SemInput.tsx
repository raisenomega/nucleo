import type { KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import type { EquipoData, SemRow } from "../plan.types";
import { MAX_LEN, SEVS } from "../plan.types";
import type { PlanLabels } from "../plan.labels";
import type { SemKey } from "../plan.schema";
import { INPUT, ADD_BTN, DEL_BTN, DOTS } from "./field.ui";

// Semáforo de filas dinámicas: clic en el punto cicla la severidad; [x] quita fila; (+) añade. Enter → guardar.
export function SemInput({ k, label, hint, e, patch, L, onEnter }: {
  k: SemKey; label: keyof PlanLabels; hint?: keyof PlanLabels;
  e: EquipoData; patch: (p: Partial<EquipoData>) => void; L: PlanLabels; onEnter: () => void;
}) {
  const rows = e[k];
  const upd = (next: SemRow[]) => patch({ [k]: next } as Partial<EquipoData>);
  const setText = (i: number, text: string) => upd(rows.map((r, j) => (j === i ? { ...r, text } : r)));
  const cycle = (i: number) => upd(rows.map((r, j) => (j === i ? { ...r, sev: SEVS[(SEVS.indexOf(r.sev) + 1) % SEVS.length] ?? "verde" } : r)));
  const enter = (ev: KeyboardEvent) => { if (ev.key === "Enter") { ev.preventDefault(); onEnter(); } };
  return (
    <div>
      <div className="mb-1 leading-tight">
        <span className="font-display text-xs font-bold text-foreground">{L[label]}</span>
        {hint && <span className="ml-1.5 text-[11px] text-muted-foreground">{L[hint]}</span>}
        <span className="ml-1.5 text-[11px] font-bold text-primary">· {L.semaforoTip}</span>
      </div>
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <button type="button" onClick={() => cycle(i)} title={L.severity} aria-label={L.severity} className={`h-4 w-4 shrink-0 rounded-sm ${DOTS[r.sev]}`} />
            <input value={r.text} maxLength={MAX_LEN} onChange={(ev) => setText(i, ev.target.value)} onKeyDown={enter} className={INPUT} />
            <button type="button" onClick={() => upd(rows.filter((_, j) => j !== i))} aria-label={L.removeRow} className={DEL_BTN}><X className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => upd([...rows, { sev: "verde", text: "" }])} className={ADD_BTN}><Plus className="h-3.5 w-3.5" />{L.addRow}</button>
      </div>
    </div>
  );
}
