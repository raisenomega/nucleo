import type { BacklogItem } from "@cognition/domain/agent-backlog.types";
import { agentMeta } from "@cognition/domain/agent-meta";

const SEV: Record<string, string> = { high: "bg-red-500", medium: "bg-amber-500", low: "bg-slate-400" };
export const ST_LABEL: Record<string, string> = { pendiente: "Pendiente", en_revision: "En revisión", fix_sometido: "Fix sometido", solucionado: "Solucionado", cerrado: "Cerrado" };
const ST_CLS: Record<string, string> = {
  pendiente: "bg-amber-500/15 text-amber-600 dark:text-amber-400", en_revision: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  fix_sometido: "bg-violet-500/15 text-violet-600 dark:text-violet-400", solucionado: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  cerrado: "bg-secondary text-muted-foreground",
};

// Fila clickeable: agente + mesa + estado + título + tarea en curso. Al clic abre el detalle.
export function AgentBacklogRow({ item, onOpen }: { item: BacklogItem; onOpen: (i: BacklogItem) => void }) {
  const meta = agentMeta(item.agentCode);
  const done = item.status === "solucionado" || item.status === "cerrado";
  return (
    <button type="button" onClick={() => onOpen(item)} className={`w-full rounded-xl border border-border p-3 text-left hover:bg-secondary ${done ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-2">
        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${SEV[item.severity] ?? "bg-slate-400"}`} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-foreground">{meta.label}</span>
            <span className="text-[10px] text-muted-foreground">· {meta.mesa}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${ST_CLS[item.status] ?? ""}`}>{ST_LABEL[item.status] ?? item.status}</span>
            {item.source === "agent" && <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">auto</span>}
          </div>
          <p className="mt-1 text-sm font-medium text-foreground">{item.title}</p>
          {item.taskContext && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">Mientras: {item.taskContext}</p>}
        </div>
      </div>
    </button>
  );
}
