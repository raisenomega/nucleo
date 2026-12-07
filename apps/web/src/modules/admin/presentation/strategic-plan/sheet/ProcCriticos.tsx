import type { ProcLabels } from "../proceso.labels";
import type { ProcesoData } from "../proceso.types";
import { SheetCard } from "../ui/SheetCard";
import { Semaforo } from "../ui/Semaforo";
import { ReadText } from "../ui/ReadText";

// Bloque inferior del PDF: 4 #Crítico (semáforo) intercalados con Celebración y Recompensa.
export function ProcCriticos({ p, L }: { p: ProcesoData; L: ProcLabels }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <SheetCard title={L.critico} hint={L.semaforoHint}><Semaforo rows={p.critico1} empty={L.empty} /></SheetCard>
      <SheetCard title={L.celebracion}><ReadText value={p.celebracion} empty={L.empty} /></SheetCard>
      <SheetCard title={L.critico} hint={L.semaforoHint}><Semaforo rows={p.critico2} empty={L.empty} /></SheetCard>
      <SheetCard title={L.critico} hint={L.semaforoHint}><Semaforo rows={p.critico3} empty={L.empty} /></SheetCard>
      <SheetCard title={L.recompensa}><ReadText value={p.recompensa} empty={L.empty} /></SheetCard>
      <SheetCard title={L.critico} hint={L.semaforoHint}><Semaforo rows={p.critico4} empty={L.empty} /></SheetCard>
    </div>
  );
}
