import { useState } from "react";
import { Check } from "lucide-react";
import { MODEL_OPTIONS, modelLabel, tierLabel } from "@admin/presentation/AILedgerLabels";
import type { AgentModelRow } from "@admin/application/useAILedger.hook";

// Control de MODELO por-agente (dentro del drill-down): muestra la recomendación 1×1 y deja fijar el
// modelo de ESTE agente (o volver al modelo del tenant). Guardar escribe tenant_agent_model.
export function AgentModelControl({ info, onSave }: {
  info: AgentModelRow;
  onSave: (model: string) => Promise<boolean>;
}) {
  const [val, setVal] = useState(info.override ?? "");
  const [saved, setSaved] = useState(false);
  const save = async () => { const ok = await onSave(val); setSaved(ok); };
  return (
    <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold text-foreground">Modelo del agente</span>
        <span className="rounded bg-secondary px-2 py-0.5 text-xs text-muted-foreground">recomendado 1×1: {tierLabel(info.tier)} · {modelLabel(info.recommended)}</span>
        <span className="text-xs text-muted-foreground">efectivo hoy: {modelLabel(info.effective)}{info.override ? "" : " (del tenant)"}</span>
      </div>
      <p className="text-xs text-muted-foreground">{info.rationale}</p>
      <div className="flex flex-wrap items-center gap-2">
        <select value={val} onChange={(e) => { setVal(e.target.value); setSaved(false); }} className="rounded border border-border bg-background p-1 text-sm">
          <option value="">— usar el modelo del tenant —</option>
          {MODEL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button type="button" onClick={() => void save()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">Guardar modelo</button>
        {saved && <span className="inline-flex items-center gap-1 text-xs text-green-600"><Check className="h-3 w-3" />guardado</span>}
      </div>
    </div>
  );
}
