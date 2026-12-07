import type { ProcLabels } from "../proceso.labels";
import type { ProcesoData } from "../proceso.types";
import { SheetCard } from "../ui/SheetCard";
import { DuoList } from "./DuoList";

// Columna derecha del PDF: Rendición de Cuentas → Indicadores Clave (+Meta) y Prioridades Trimestrales (+Plazo).
export function ProcRendicion({ p, L }: { p: ProcesoData; L: ProcLabels }) {
  return (
    <SheetCard dark title={L.rendicion} hint={L.rendicionHint}>
      <div className="space-y-3">
        <div>
          <div className="mb-1 text-[11px] font-bold text-muted-foreground">{L.indicadores}</div>
          <DuoList rows={p.indicadores} bTitle={L.meta} empty={L.empty} />
        </div>
        <div>
          <div className="mb-1 text-[11px] font-bold text-muted-foreground">{L.prioridadesTrim}</div>
          <DuoList rows={p.prioridadesTrim} bTitle={L.plazo} empty={L.empty} />
        </div>
      </div>
    </SheetCard>
  );
}
