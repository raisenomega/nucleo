import { Plus, X } from "lucide-react";
import type { TimeRange } from "@shared/directorio/directorio-agenda";
import type { DirAgendaCopy } from "@directorio-public/data/directorio-agenda.copy";

// DIR-R37a · Una fila del horario semanal: etiqueta del día + N ventanas from/to (agregar/quitar).
export function ProDayRow({ label, ranges, c, onChange }: {
  label: string; ranges: TimeRange[]; c: DirAgendaCopy; onChange: (r: TimeRange[]) => void;
}) {
  const set = (i: number, patch: Partial<TimeRange>) => onChange(ranges.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const add = () => onChange([...ranges, { from: "09:00", to: "17:00" }]);
  const del = (i: number) => onChange(ranges.filter((_, k) => k !== i));
  const inp = "rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground";
  return (
    <div className="rounded-lg border border-border p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-foreground">{label}</span>
        <button type="button" onClick={add} className="inline-flex items-center gap-1 text-xs font-bold text-primary">
          <Plus className="h-3.5 w-3.5" />{c.addRange}
        </button>
      </div>
      {ranges.length === 0 ? <p className="mt-1 text-xs text-muted-foreground">{c.empty}</p> : (
        <div className="mt-2 space-y-1.5">
          {ranges.map((r, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="time" value={r.from} onChange={(e) => set(i, { from: e.target.value })} className={inp} aria-label={c.blkStart} />
              <span className="text-muted-foreground">–</span>
              <input type="time" value={r.to} onChange={(e) => set(i, { to: e.target.value })} className={inp} aria-label={c.blkEnd} />
              <button type="button" onClick={() => del(i)} aria-label={c.blkDelete} className="text-muted-foreground hover:text-red-600"><X className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
