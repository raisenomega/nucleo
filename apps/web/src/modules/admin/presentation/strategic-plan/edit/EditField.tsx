import type { KeyboardEvent } from "react";
import type { PlanLabels } from "../plan.labels";
import type { EquipoData, Semaforo } from "../plan.types";
import type { Field } from "../plan.schema";

const INPUT = "w-full rounded-md border border-border bg-background p-2 text-sm text-foreground outline-none focus:border-primary";
const DOTS: Record<keyof Semaforo, string> = { verde: "bg-emerald-500", ambar: "bg-amber-500", rojo: "bg-rose-500" };

// Un campo del modal "Escribir". Al teclear hace patch (la hoja de abajo refleja en vivo); Enter en una línea → save.
export function EditField({ field, e, patch, L, onEnter }: {
  field: Field; e: EquipoData; L: PlanLabels; patch: (p: Partial<EquipoData>) => void; onEnter: () => void;
}) {
  const enter = (ev: KeyboardEvent) => { if (ev.key === "Enter") { ev.preventDefault(); onEnter(); } };
  const head = (
    <div className="mb-1 leading-tight">
      <span className="font-display text-xs font-bold text-foreground">{L[field.label]}</span>
      {field.hint && <span className="ml-1.5 text-[11px] text-muted-foreground">{L[field.hint]}</span>}
    </div>
  );
  if (field.kind === "text") {
    return <label className="block">{head}
      <textarea rows={field.lines ?? 2} value={e[field.key]} onChange={(ev) => patch({ [field.key]: ev.target.value } as Partial<EquipoData>)} className={INPUT} />
    </label>;
  }
  if (field.kind === "list") {
    const arr = e[field.key];
    const set = (i: number, val: string) => { const c = [...arr]; c[i] = val; patch({ [field.key]: c } as Partial<EquipoData>); };
    return <div>{head}<div className="space-y-1.5">
      {arr.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-4 text-right text-xs font-bold text-primary">{i + 1}</span>
          <input value={v} onChange={(ev) => set(i, ev.target.value)} onKeyDown={enter} className={INPUT} />
        </div>
      ))}
    </div></div>;
  }
  const s = e[field.key];
  const setK = (k: keyof Semaforo, val: string) => patch({ [field.key]: { ...s, [k]: val } } as Partial<EquipoData>);
  return <div>{head}<div className="space-y-1.5">
    {(Object.keys(DOTS) as (keyof Semaforo)[]).map((k) => (
      <div key={k} className="flex items-center gap-2">
        <span className={`h-3 w-3 shrink-0 rounded-sm ${DOTS[k]}`} />
        <input value={s[k]} onChange={(ev) => setK(k, ev.target.value)} onKeyDown={enter} className={INPUT} />
      </div>
    ))}
  </div></div>;
}
