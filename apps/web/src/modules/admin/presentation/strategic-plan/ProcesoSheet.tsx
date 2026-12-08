import { useState } from "react";
import { Plus } from "lucide-react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useProcesoPlan } from "@admin/application/useProcesoPlan.hook";
import type { ProcLabels } from "./proceso.labels";
import { SheetCard } from "./ui/SheetCard";
import { NumberedList } from "./ui/NumberedList";
import { ProcColumns } from "./sheet/ProcColumns";
import { ProcGrid } from "./sheet/ProcGrid";
import { ProcesoEditModal } from "./ProcesoEditModal";
import { DominioResult } from "./dominio/DominioResult";

// Hoja PROCESO (Factores de Productividad): render tipo PDF, identidad del tenant, misma mecánica que Equipo.
export function ProcesoSheet({ L, en }: { L: ProcLabels; en: boolean }) {
  const { proceso: p, patch, save, loading, saving } = useProcesoPlan();
  const { can } = useModuleAccess();
  const [open, setOpen] = useState(false);
  if (loading) return <div className="py-12 text-center text-sm text-muted-foreground">…</div>;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-sm font-bold uppercase tracking-wide text-primary">{L.productivity}</span>
        {can("settings", "edit") && (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">
            <Plus className="h-4 w-4" />{L.write}
          </button>
        )}
      </div>
      <ProcColumns empty={L.empty} cols={[
        { title: L.producirComprar, items: p.producirComprar }, { title: L.vender, items: p.vender }, { title: L.contabilidad, items: p.contabilidad },
      ]} />
      <ProcGrid p={p} L={L} />
      <div className="grid gap-3 md:grid-cols-2">
        <SheetCard title={L.tendencias}><NumberedList items={p.tendencias} empty={L.empty} /></SheetCard>
        <SheetCard title={L.direccion} hint={L.direccionHint}><DominioResult en={en} /></SheetCard>
      </div>
      {open && <ProcesoEditModal data={p} patch={patch} save={save} saving={saving} L={L} onClose={() => setOpen(false)} />}
    </div>
  );
}
