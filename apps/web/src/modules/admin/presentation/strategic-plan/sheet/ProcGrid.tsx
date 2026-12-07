import type { ProcLabels } from "../proceso.labels";
import type { ProcesoData } from "../proceso.types";
import type { SemRow } from "../plan.types";
import { SheetCard } from "../ui/SheetCard";
import { Semaforo } from "../ui/Semaforo";
import { ReadText } from "../ui/ReadText";
import { DuoList } from "./DuoList";
import { ProcLema } from "./ProcLema";
import { ProcRendicion } from "./ProcRendicion";

// 3 secciones verticales separadas por líneas grises (md:border-l), igual que las franjas de EQ.
const DIV = "space-y-3 md:border-l md:border-border md:pl-4";

export function ProcGrid({ p, L }: { p: ProcesoData; L: ProcLabels }) {
  const Crit = ({ rows }: { rows: SemRow[] }) => (
    <SheetCard title={L.critico} hint={L.semaforoHint}><Semaforo rows={rows} empty={L.empty} /></SheetCard>
  );
  return (
    <div className="grid gap-x-4 gap-y-3 md:grid-cols-3">
      <div className="space-y-3">
        <SheetCard dark title={L.accionesTrim} hint={L.accionesTrimHint}><DuoList rows={p.rocas} bTitle={L.quien} empty={L.empty} /></SheetCard>
        <Crit rows={p.critico1} />
        <Crit rows={p.critico3} />
      </div>
      <div className={DIV}>
        <ProcLema p={p} L={L} />
        <SheetCard title={L.celebracion}><ReadText value={p.celebracion} empty={L.empty} /></SheetCard>
        <SheetCard title={L.recompensa}><ReadText value={p.recompensa} empty={L.empty} /></SheetCard>
      </div>
      <div className={DIV}>
        <ProcRendicion p={p} L={L} />
        <Crit rows={p.critico2} />
        <Crit rows={p.critico4} />
      </div>
    </div>
  );
}
