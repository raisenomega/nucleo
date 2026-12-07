import { useState } from "react";
import { Plus } from "lucide-react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useStrategicPlan } from "@admin/application/useStrategicPlan.hook";
import type { PlanLabels } from "./plan.labels";
import { ListColumns } from "./ui/ListColumns";
import { CoreTable } from "./sheet/CoreTable";
import { BrandRow } from "./sheet/BrandRow";
import { EquipoEditModal } from "./EquipoEditModal";

// Hoja EQUIPO (Factores para la Reputación): render tipo PDF, edge-to-edge, con identidad del tenant por tokens.
export function EquipoSheet({ L }: { L: PlanLabels }) {
  const { equipo: e, patch, save, loading, saving } = useStrategicPlan();
  const { can } = useModuleAccess();
  const [open, setOpen] = useState(false);
  if (loading) return <div className="py-12 text-center text-sm text-muted-foreground">…</div>;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-sm font-bold uppercase tracking-wide text-primary">{L.reputation}</span>
        {can("settings", "edit") && (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">
            <Plus className="h-4 w-4" />{L.write}
          </button>
        )}
      </div>
      <ListColumns empty={L.empty} cols={[
        { title: L.empleados, items: e.empleados }, { title: L.clientes, items: e.clientes }, { title: L.accionistas, items: e.accionistas },
      ]} />
      <CoreTable e={e} L={L} />
      <ListColumns empty={L.empty} cols={[
        { title: L.acciones, hint: L.accionesHint, items: e.acciones }, { title: L.impulsos, items: e.impulsos }, { title: L.iniciativas, items: e.iniciativas },
      ]} />
      <BrandRow e={e} L={L} />
      <ListColumns grid="md:grid-cols-2" empty={L.empty} cols={[
        { title: L.fortalezas, items: e.fortalezas }, { title: L.debilidades, items: e.debilidades },
      ]} />
      {open && <EquipoEditModal e={e} patch={patch} save={save} saving={saving} L={L} onClose={() => setOpen(false)} />}
    </div>
  );
}
