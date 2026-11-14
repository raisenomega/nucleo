import { useState } from "react";
import { Pagination } from "@shared/components/Pagination";
import { agentMeta, ST_LABEL } from "@cognition/domain/agent-meta";
import type { BacklogItem } from "@cognition/domain/agent-backlog.types";

const SEV: Record<string, string> = { high: "bg-red-500/10 text-red-600", medium: "bg-amber-500/10 text-amber-600", low: "bg-secondary text-muted-foreground" };
const ST: Record<string, string> = {
  pendiente: "bg-amber-500/10 text-amber-600", en_revision: "bg-blue-500/10 text-blue-600", fix_sometido: "bg-violet-500/10 text-violet-600",
  solucionado: "bg-green-500/10 text-green-600", cerrado: "bg-secondary text-muted-foreground",
};

// Tabla del backlog con el mismo estilo/paginación que la página de Clientes del tenant (12/pág).
export function AgentBacklogTable({ rows, onOpen }: { rows: readonly BacklogItem[]; onOpen: (i: BacklogItem) => void }) {
  const [page, setPage] = useState(1);
  const visible = rows.slice((page - 1) * 12, page * 12);
  const th = "px-3 py-2 text-left font-bold";
  return (
    <>
      <div className="hidden overflow-hidden rounded-lg border border-border bg-card md:block"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr><th className={th}>Agente</th><th className={th}>Mesa</th><th className={th}>Estado</th><th className={th}>Sev</th><th className={th}>Título</th><th className={th}>Mientras hacía</th><th className={`${th} text-right`}>Visto</th></tr></thead>
        <tbody>{visible.map((i) => { const m = agentMeta(i.agentCode); const done = i.status === "solucionado" || i.status === "cerrado"; return (
          <tr key={i.id} onClick={() => onOpen(i)} className={`cursor-pointer border-t border-border hover:bg-secondary ${done ? "opacity-60" : ""}`}>
            <td className="px-3 py-2 font-medium">{m.label}{i.source === "agent" && <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">auto</span>}</td>
            <td className="px-3 py-2 text-muted-foreground">{m.mesa}</td>
            <td className="px-3 py-2"><span className={`rounded px-1.5 py-0.5 text-xs font-bold ${ST[i.status] ?? ""}`}>{ST_LABEL[i.status] ?? i.status}</span></td>
            <td className="px-3 py-2"><span className={`rounded px-1.5 py-0.5 text-xs font-bold ${SEV[i.severity] ?? ""}`}>{i.severity}</span></td>
            <td className="px-3 py-2 font-medium">{i.title}</td>
            <td className="px-3 py-2 text-muted-foreground">{i.taskContext ?? "—"}</td>
            <td className="px-3 py-2 text-right">{i.seenCount > 1 ? `×${i.seenCount}` : "—"}</td>
          </tr>); })}</tbody>
      </table></div></div>
      <div className="space-y-2 md:hidden">{visible.map((i) => { const m = agentMeta(i.agentCode); return (
        <button key={i.id} type="button" onClick={() => onOpen(i)} className="block w-full rounded-lg border border-border bg-card p-3 text-left">
          <div className="flex justify-between gap-2"><span className="font-bold text-foreground">{m.label}</span><span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${ST[i.status] ?? ""}`}>{ST_LABEL[i.status] ?? i.status}</span></div>
          <p className="text-sm text-foreground">{i.title}</p><p className="text-xs text-muted-foreground">{m.mesa}{i.taskContext ? ` · ${i.taskContext}` : ""}</p>
        </button>); })}</div>
      <Pagination total={rows.length} page={page} onPageChange={setPage} />
    </>
  );
}
