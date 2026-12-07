import { NumberedList } from "../ui/NumberedList";

type Col = { title: string; items: string[] };

// Fila de 3 columnas estilo CoreTable (EQ): header oscuro (bg-foreground) + franjas grises verticales entre columnas.
export function ProcColumns({ cols, empty }: { cols: Col[]; empty: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="grid bg-foreground md:grid-cols-3">
        {cols.map((c) => (
          <div key={c.title} className="p-2">
            <span className="font-display text-xs font-bold text-background">{c.title}</span>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-3">
        {cols.map((c, i) => (
          <div key={c.title} className={`min-h-24 p-3 md:border-r md:border-border md:last:border-r-0 ${i > 0 ? "border-t border-border md:border-t-0" : ""}`}>
            <NumberedList items={c.items} empty={empty} />
          </div>
        ))}
      </div>
    </div>
  );
}
