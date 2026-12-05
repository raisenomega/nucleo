import { useEffect, useState } from "react";
import { X, Check } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { formatCurrency } from "@shared/lib/format";
import { fmtTok } from "@admin/presentation/AILedgerPage";
import { taskLabel, statusLabel } from "@admin/presentation/AILedgerLabels";
import { AgentModelControl } from "@admin/presentation/AgentModelControl";
import type { AgentTask, LedgerAgentRow, AgentModelRow } from "@admin/application/useAILedger.hook";

// Drill-down (2º modal, encima): modelo del agente (lever 5) + rentabilidad + detalle de CADA tarea (fecha/hora/tipo/estado/tokens/costo).
export function AgentTasksModal({ agentRow, tenantName, modelInfo, loadTasks, onSavePrice, onSaveModel, onClose }: {
  agentRow: LedgerAgentRow; tenantName: string; modelInfo: AgentModelRow | null;
  loadTasks: () => Promise<AgentTask[]>;
  onSavePrice: (price: number) => Promise<boolean>;
  onSaveModel: (model: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const [tasks, setTasks] = useState<AgentTask[] | null>(null);
  const [price, setPrice] = useState(String(agentRow.price));
  const [margin, setMargin] = useState(agentRow.margin);
  const [saved, setSaved] = useState(false);
  useEffect(() => { void loadTasks().then(setTasks); }, [loadTasks]);
  const save = async () => { const p = Number(price) || 0; const ok = await onSavePrice(p); setSaved(ok); if (ok) setMargin(p - (agentRow.price - agentRow.margin)); };
  const td = "px-2 py-1";
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-5xl">
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-foreground">{agentRow.agent} <span className="text-sm font-normal text-muted-foreground">· {tenantName} · detalle por tarea</span></h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-6 w-6" /></button>
        </div>
        <div className="flex flex-wrap items-end gap-4 rounded-lg border border-border p-3 text-sm">
          <label className="text-xs text-muted-foreground">Precio del agente/mes<br /><input value={price} onChange={(e) => { setPrice(e.target.value); setSaved(false); }} className="mt-1 w-28 rounded border border-border bg-background p-1 font-mono text-sm" /></label>
          <button type="button" onClick={() => void save()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">Guardar precio</button>
          {saved && <Check className="h-4 w-4 text-green-600" />}
          <span className="text-muted-foreground">Costo(30d): <b className="text-foreground">{formatCurrency(agentRow.price - agentRow.margin)}</b></span>
          <span className="text-muted-foreground">Rentabilidad/mes: <b className={margin >= 0 ? "text-green-600" : "text-destructive"}>{formatCurrency(margin)}</b></span>
          <span className="text-muted-foreground">Llamadas: <b className="text-foreground">{agentRow.calls}</b> · {fmtTok(agentRow.tokens)} tok</span>
        </div>
        {modelInfo && <AgentModelControl info={modelInfo} onSave={onSaveModel} />}
        {!tasks ? <p className="text-sm text-muted-foreground">…</p>
          : tasks.length === 0 ? <p className="text-sm text-muted-foreground">Sin tareas en el rango.</p>
          : <div className="overflow-x-auto rounded-xl border border-border"><table className="w-full text-sm">
              <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
                <th className={`${td} text-left`}>Fecha</th><th className={`${td} text-left`}>Hora</th><th className={`${td} text-left`}>Tipo</th>
                <th className={`${td} text-left`}>Estado</th><th className={`${td} text-right`}>Tokens</th><th className={`${td} text-right`}>Costo</th></tr></thead>
              <tbody>{tasks.map((t, i) => { const st = statusLabel(t.status); const dt = new Date(t.at);
                return (<tr key={i} className="border-t border-border">
                  <td className={td}>{dt.toLocaleDateString()}</td>
                  <td className={`${td} text-muted-foreground`}>{dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                  <td className={td}>{taskLabel(t.task)}</td>
                  <td className={`${td} ${st.cls}`}><span className="inline-flex items-center gap-1"><st.Icon className="h-3.5 w-3.5" />{st.label}</span></td>
                  <td className={`${td} text-right font-mono text-muted-foreground`}>{fmtTok((t.tokens_in || 0) + (t.tokens_out || 0))}</td>
                  <td className={`${td} text-right font-mono`}>{formatCurrency(t.cost)}</td>
                </tr>); })}
              </tbody></table></div>}
      </div>
    </ScreenModal>
  );
}
