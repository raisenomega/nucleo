import { useState } from "react";
import { Check, Save } from "lucide-react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useDestinoPlan } from "@admin/application/useDestinoPlan.hook";
import type { BlockKey } from "./destino.types";
import { destinoBlocks } from "./destino.content";
import { destinoFields } from "./destino.fields";
import { allFills } from "./destino.progress";
import type { DestinoLabels } from "./destino.labels";
import { SubChips, type SubView } from "./destino/SubChips";
import { BlockTimeline } from "./destino/BlockTimeline";
import { LecturaView } from "./destino/LecturaView";
import { LlenarView } from "./destino/LlenarView";

// Sesión fundacional Destino·CEO (primer chip): sub-chips Lectura/Llenar, gate por bloque, persistencia + Guardar.
export function DestinoSheet({ L, en }: { L: DestinoLabels; en: boolean }) {
  const { data, mark, setField, save, loading, saving } = useDestinoPlan();
  const { can } = useModuleAccess();
  const [view, setView] = useState<SubView>("lectura");
  const [ok, setOk] = useState(false);
  const onSave = () => { void save().then((r) => { if (r) { setOk(true); setTimeout(() => setOk(false), 1500); } }); };
  const jump = (k: BlockKey) => document.getElementById(`destino-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  if (loading) return <div className="py-12 text-center text-sm text-muted-foreground">…</div>;
  return (
    <div className="space-y-4">
      <div>
        <span className="font-display text-sm font-bold uppercase tracking-wide text-primary">{L.sheetTitle}</span>
        <p className="text-xs text-muted-foreground">{L.sheetTag}</p>
      </div>
      <BlockTimeline fills={allFills(destinoFields(en), data)} onJump={jump} L={L} />
      <div className="flex items-center justify-between gap-3">
        <SubChips view={view} onChange={setView} L={L} />
        {can("settings", "edit") && (
          <button type="button" onClick={onSave} disabled={saving} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {ok ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}{ok ? L.saved : L.save}
          </button>
        )}
      </div>
      {view === "lectura"
        ? <LecturaView blocks={destinoBlocks(en)} data={data} onMark={mark} L={L} />
        : <LlenarView fields={destinoFields(en)} data={data} onField={setField} L={L} />}
    </div>
  );
}
