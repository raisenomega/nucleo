import type { PlanLabels } from "../plan.labels";
import { SheetCard } from "./SheetCard";
import { NumberedList } from "./NumberedList";

export type Column = { title: string; hint?: string; items: string[] };

// Fila de N tarjetas con lista numerada (Empleados/Clientes/Accionistas · Acciones/Impulsos/Iniciativas · FODA).
export function ListColumns({ cols, L, grid = "md:grid-cols-3" }: { cols: Column[]; L: PlanLabels; grid?: string }) {
  return (
    <div className={`grid gap-3 ${grid}`}>
      {cols.map((c) => (
        <SheetCard key={c.title} title={c.title} hint={c.hint}>
          <NumberedList items={c.items} empty={L.empty} />
        </SheetCard>
      ))}
    </div>
  );
}
