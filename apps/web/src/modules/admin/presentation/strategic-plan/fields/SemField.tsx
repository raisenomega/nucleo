import type { KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import type { SemRow } from "../plan.types";
import { MAX_LEN, SEVS } from "../plan.types";
import { INPUT, ADD_BTN, DEL_BTN, DOTS } from "../edit/field.ui";
import { Head } from "./Head";

// Semáforo de filas dinámicas: clic en el punto cicla severidad; [x] quita; (+) añade. Value-based. Enter → guardar.
export function SemField({ title, hint, tip, rows, onChange, onEnter, addLabel, removeLabel, sevLabel }: {
  title: string; hint?: string; tip: string; rows: SemRow[]; onChange: (r: SemRow[]) => void; onEnter: () => void;
  addLabel: string; removeLabel: string; sevLabel: string;
}) {
  const setText = (i: number, text: string) => onChange(rows.map((r, j) => (j === i ? { ...r, text } : r)));
  const cycle = (i: number) => onChange(rows.map((r, j) => (j === i ? { ...r, sev: SEVS[(SEVS.indexOf(r.sev) + 1) % SEVS.length] ?? "verde" } : r)));
  const enter = (ev: KeyboardEvent) => { if (ev.key === "Enter") { ev.preventDefault(); onEnter(); } };
  return (
    <div>
      <Head title={title} hint={hint} tip={tip} />
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <button type="button" onClick={() => cycle(i)} title={sevLabel} aria-label={sevLabel} className={`h-4 w-4 shrink-0 rounded-sm ${DOTS[r.sev]}`} />
            <input value={r.text} maxLength={MAX_LEN} onChange={(e) => setText(i, e.target.value)} onKeyDown={enter} className={INPUT} />
            <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label={removeLabel} className={DEL_BTN}><X className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => onChange([...rows, { sev: "verde", text: "" }])} className={ADD_BTN}><Plus className="h-3.5 w-3.5" />{addLabel}</button>
      </div>
    </div>
  );
}
