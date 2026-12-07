import type { KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import type { DuoRow } from "../proceso.types";
import { MAX_LEN } from "../plan.types";
import { INPUT, ADD_BTN, DEL_BTN } from "../edit/field.ui";
import { Head } from "./Head";

// Fila doble: texto principal + segundo campo (Quién / Meta / Plazo). Dinámica (+ / [x]). Enter → guardar.
export function DuoField({ title, hint, bTitle, rows, onChange, onEnter, addLabel, removeLabel }: {
  title: string; hint?: string; bTitle: string; rows: DuoRow[]; onChange: (r: DuoRow[]) => void; onEnter: () => void; addLabel: string; removeLabel: string;
}) {
  const setA = (i: number, a: string) => onChange(rows.map((r, j) => (j === i ? { ...r, a } : r)));
  const setB = (i: number, b: string) => onChange(rows.map((r, j) => (j === i ? { ...r, b } : r)));
  const enter = (ev: KeyboardEvent) => { if (ev.key === "Enter") { ev.preventDefault(); onEnter(); } };
  return (
    <div>
      <Head title={title} hint={hint} />
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-4 shrink-0 text-right text-xs font-bold text-primary">{i + 1}</span>
            <input value={r.a} maxLength={MAX_LEN} onChange={(e) => setA(i, e.target.value)} onKeyDown={enter} className={`${INPUT} min-w-0`} />
            <input value={r.b} maxLength={MAX_LEN} placeholder={bTitle} onChange={(e) => setB(i, e.target.value)} onKeyDown={enter} className={`${INPUT} w-24 shrink-0`} />
            <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={removeLabel} className={DEL_BTN}><X className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...rows, { a: "", b: "" }])} className={ADD_BTN}><Plus className="h-3.5 w-3.5" />{addLabel}</button>
      </div>
    </div>
  );
}
