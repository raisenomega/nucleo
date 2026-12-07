import type { PlanLabels } from "../plan.labels";
import type { EquipoData } from "../plan.types";
import { SheetCard } from "../ui/SheetCard";
import { Semaforo } from "../ui/Semaforo";

const Txt = ({ v, empty }: { v: string; empty: string }) => (
  <p className={`min-h-16 whitespace-pre-wrap text-sm ${v ? "text-foreground" : "text-muted-foreground"}`}>{v || empty}</p>
);

// Dos filas × 3: Utilidad Por X / Indicador de Promesa / #Crítico Equipo — BHAG / Promesas / #Crítico Procesos.
export function BrandRow({ e, L }: { e: EquipoData; L: PlanLabels }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <SheetCard title={L.utilidadPorX}><Txt v={e.utilidadPorX} empty={L.empty} /></SheetCard>
      <SheetCard title={L.promesaIndicador}><Txt v={e.promesaIndicador} empty={L.empty} /></SheetCard>
      <SheetCard title={L.criticoEquipo} hint={L.semaforoHint}><Semaforo value={e.criticoEquipo} empty={L.empty} /></SheetCard>
      <SheetCard title={L.bhag} hint={L.bhagHint}><Txt v={e.bhag} empty={L.empty} /></SheetCard>
      <SheetCard title={L.promesas}><Txt v={e.promesas} empty={L.empty} /></SheetCard>
      <SheetCard title={L.criticoProcesos} hint={L.semaforoHint}><Semaforo value={e.criticoProcesos} empty={L.empty} /></SheetCard>
    </div>
  );
}
