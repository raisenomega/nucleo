import { useState } from "react";
import { Check, Save } from "lucide-react";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useDestinoPlan } from "@admin/application/useDestinoPlan.hook";
import { useBusinessContext } from "@admin/application/useBusinessContext.hook";
import { exampleLead } from "./destino.example";
import { BLOCK_KEYS, type BlockKey } from "./destino.types";
import { destinoBlocks } from "./destino.content";
import { destinoFields } from "./destino.fields";
import { allFills } from "./destino.progress";
import type { DestinoLabels } from "./destino.labels";
import { SubChips, type SubView } from "./destino/SubChips";
import { BlockTimeline } from "./destino/BlockTimeline";
import { BlockPanel } from "./destino/BlockPanel";

// Sesión Destino·CEO: UN bloque por pantalla. La línea de tiempo elige el bloque activo; los sub-chips
// alternan Lectura/Llenar de ese bloque. Gate por bloque (entendí/no entendí) + persistencia + Guardar.
export function DestinoSheet({ L, en }: { L: DestinoLabels; en: boolean }) {
  const { data, mark, setField, save, loading, saving } = useDestinoPlan();
  const { profile } = useBusinessContext();
  const { can } = useModuleAccess();
  const [view, setView] = useState<SubView>("lectura");
  const [active, setActive] = useState<BlockKey>("b1");
  const [ok, setOk] = useState(false);
  const onSave = () => { void save().then((r) => { if (r) { setOk(true); setTimeout(() => setOk(false), 1500); } }); };
  if (loading) return <div className="py-12 text-center text-sm text-muted-foreground">…</div>;
  const blocks = destinoBlocks(en);
  const fields = destinoFields(en);
  const idx = BLOCK_KEYS.indexOf(active);
  return (
    <div className="space-y-4">
      <div>
        <span className="font-display text-sm font-bold uppercase tracking-wide text-primary">{L.sheetTitle}</span>
        <p className="text-xs text-muted-foreground">{L.sheetTag}</p>
      </div>
      <BlockTimeline fills={allFills(fields, data)} active={active} onSelect={setActive} L={L} />
      <div className="flex items-center justify-between gap-3">
        <SubChips view={view} onChange={setView} L={L} />
        {can("settings", "edit") && (
          <button type="button" onClick={onSave} disabled={saving} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
            {ok ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}{ok ? L.saved : L.save}
          </button>
        )}
      </div>
      <BlockPanel k={active} block={blocks[idx]} fields={fields} view={view} data={data} exampleLead={exampleLead(profile, en)}
        onMark={(m) => mark(active, m)} onField={setField} L={L} />
    </div>
  );
}
