import { X } from "lucide-react";
import type { BacklogItem, BacklogStatus } from "@cognition/domain/agent-backlog.types";
import { agentMeta } from "@cognition/domain/agent-meta";
import { ST_LABEL } from "@cognition/presentation/AgentBacklogRow";

const FLOW: BacklogStatus[] = ["en_revision", "fix_sometido", "solucionado", "cerrado"];
const Field = ({ label, value }: { label: string; value: string | null }) =>
  value ? <div><p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p><p className="text-sm text-foreground">{value}</p></div> : null;

// Detalle completo del hallazgo + ciclo de estados. Claude marca Solucionado/Cerrado al reparar; override manual.
export function AgentBacklogDetail({ item, onStatus, onClose }: {
  item: BacklogItem; onStatus: (id: string, s: BacklogStatus) => void; onClose: () => void;
}) {
  const meta = agentMeta(item.agentCode);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-background shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between border-b border-border p-4">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{meta.label} · {meta.mesa} · {item.category} · {item.severity} · {item.scope}</p>
            <h2 className="font-display text-lg font-bold text-foreground">{item.title}</h2>
            <span className="text-xs text-muted-foreground">Estado: <b>{ST_LABEL[item.status] ?? item.status}</b>{item.seenCount > 1 ? ` · visto ×${item.seenCount}` : ""}{item.source === "agent" ? " · reportado por el agente" : ""}</span>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          <Field label="Qué hacía cuando lo detectó" value={item.taskContext} />
          <Field label="Qué encontró / lo que lo limitó" value={item.precedent} />
          <Field label="Ubicación exacta" value={item.location} />
          <Field label="Fix propuesto" value={item.proposedFix} />
          <Field label="Lo que le gustaría tener / alcanzar" value={item.wish} />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-border p-3">
          <span className="text-[11px] text-muted-foreground">Claude marca Solucionado/Cerrado al reparar y probar; override manual:</span>
          {FLOW.map((s) => <button key={s} type="button" onClick={() => onStatus(item.id, s)}
            className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary">{ST_LABEL[s]}</button>)}
        </div>
      </div>
    </div>
  );
}
