import type { Sev, SemRow } from "../plan.types";

// Semáforo de solo-lectura: cada fila lleva su color de severidad (señal por bg, no por borde — gotcha global).
const DOT: Record<Sev, string> = { verde: "bg-emerald-500", ambar: "bg-amber-500", rojo: "bg-rose-500" };

export function Semaforo({ rows, empty }: { rows: SemRow[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="space-y-1.5">
      {rows.map((r, i) => (
        <div key={i} className="flex items-start gap-2 text-sm">
          <span className={`mt-1 h-3 w-3 shrink-0 rounded-sm ${DOT[r.sev]}`} />
          <span className={`whitespace-pre-wrap ${r.text ? "text-foreground" : "text-muted-foreground"}`}>{r.text || empty}</span>
        </div>
      ))}
    </div>
  );
}
