import { useState } from "react";
import { modelLabel } from "@admin/presentation/AILedgerLabels";
import type { ModelBoard } from "@admin/application/useAILedger.hook";

// Política de modelos por-agente (lever 5): aplicar la recomendación 1×1 (Haiku/Sonnet por agente) o
// volver a un modelo único. Vacío = todos los agentes usan el modelo del tenant (comportamiento de hoy).
export function AILedgerModelBar({ board, onApply, onReset }: {
  board: ModelBoard;
  onApply: () => Promise<boolean>;
  onReset: () => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);
  const overridden = board.agents.filter((a) => a.override).length;
  const run = async (fn: () => Promise<boolean>) => { setBusy(true); await fn(); setBusy(false); };
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3 text-sm">
      <span className="font-bold text-foreground">Modelo por agente</span>
      <span className="text-muted-foreground">{overridden} de {board.agents.length} con modelo propio · base: {modelLabel(board.tenant_model)}</span>
      <div className="ml-auto flex gap-2">
        <button type="button" disabled={busy} onClick={() => void run(onApply)} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">Aplicar recomendados (1×1)</button>
        <button type="button" disabled={busy} onClick={() => void run(onReset)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground disabled:opacity-50">Volver a modelo único</button>
      </div>
    </div>
  );
}
