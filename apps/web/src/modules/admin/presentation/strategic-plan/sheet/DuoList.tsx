import type { DuoRow } from "../proceso.types";

// Lista de solo-lectura de filas dobles: texto + segundo campo (Quién/Meta/Plazo) como etiqueta a la derecha.
export function DuoList({ rows, bTitle, empty }: { rows: DuoRow[]; bTitle: string; empty: string }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ol className="space-y-1">
      {rows.map((r, i) => (
        <li key={i} className="flex items-start gap-2 text-sm">
          <span className="font-bold text-primary">{i + 1}.</span>
          <span className={`flex-1 whitespace-pre-wrap ${r.a ? "text-foreground" : "text-muted-foreground"}`}>{r.a || empty}</span>
          {r.b && <span title={bTitle} className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[11px] font-bold text-muted-foreground">{r.b}</span>}
        </li>
      ))}
    </ol>
  );
}
