import type { KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { MAX_LEN } from "../plan.types";
import { INPUT, ADD_BTN, DEL_BTN } from "../edit/field.ui";
import { Head } from "./Head";

// Lista de líneas de longitud dinámica (+ añade, [x] quita). Value-based. Enter → guardar.
export function LinesField({ title, hint, values, onChange, onEnter, addLabel, removeLabel }: {
  title: string; hint?: string; values: string[]; onChange: (v: string[]) => void; onEnter: () => void; addLabel: string; removeLabel: string;
}) {
  const set = (i: number, v: string) => onChange(values.map((x, j) => (j === i ? v : x)));
  const enter = (ev: KeyboardEvent) => { if (ev.key === "Enter") { ev.preventDefault(); onEnter(); } };
  return (
    <div>
      <Head title={title} hint={hint} />
      <div className="space-y-1.5">
        {values.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-4 shrink-0 text-right text-xs font-bold text-primary">{i + 1}</span>
            <input value={v} maxLength={MAX_LEN} onChange={(e) => set(i, e.target.value)} onKeyDown={enter} className={INPUT} />
            <button type="button" onClick={() => onChange(values.filter((_, j) => j !== i))} aria-label={removeLabel} className={DEL_BTN}><X className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...values, ""])} className={ADD_BTN}><Plus className="h-3.5 w-3.5" />{addLabel}</button>
      </div>
    </div>
  );
}
