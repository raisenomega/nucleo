import type { KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import type { EquipoData } from "../plan.types";
import { MAX_LEN } from "../plan.types";
import type { PlanLabels } from "../plan.labels";
import type { ListKey } from "../plan.schema";
import { FieldHead } from "./FieldHead";
import { INPUT, ADD_BTN, DEL_BTN } from "./field.ui";

// Lista de longitud dinámica. Botón (+) añade una fila (estilo del + de categorías en Leads). Enter → guardar.
export function ListInput({ k, label, hint, e, patch, L, onEnter }: {
  k: ListKey; label: keyof PlanLabels; hint?: keyof PlanLabels;
  e: EquipoData; patch: (p: Partial<EquipoData>) => void; L: PlanLabels; onEnter: () => void;
}) {
  const arr = e[k];
  const set = (i: number, v: string) => { const c = [...arr]; c[i] = v; patch({ [k]: c } as Partial<EquipoData>); };
  const add = () => patch({ [k]: [...arr, ""] } as Partial<EquipoData>);
  const del = (i: number) => patch({ [k]: arr.filter((_, j) => j !== i) } as Partial<EquipoData>);
  const enter = (ev: KeyboardEvent) => { if (ev.key === "Enter") { ev.preventDefault(); onEnter(); } };
  return (
    <div>
      <FieldHead L={L} label={label} hint={hint} />
      <div className="space-y-1.5">
        {arr.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-4 shrink-0 text-right text-xs font-bold text-primary">{i + 1}</span>
            <input value={v} maxLength={MAX_LEN} onChange={(ev) => set(i, ev.target.value)} onKeyDown={enter} className={INPUT} />
            <button type="button" onClick={() => del(i)} aria-label={L.removeRow} className={DEL_BTN}><X className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={add} className={ADD_BTN}><Plus className="h-3.5 w-3.5" />{L.addRow}</button>
      </div>
    </div>
  );
}
