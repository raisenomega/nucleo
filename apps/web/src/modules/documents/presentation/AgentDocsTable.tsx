import { useState } from "react";
import { Bot } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import { agentMeta } from "@cognition/domain/agent-meta";
import { useAgentDocs } from "@documents/application/useAgentDocs.hook";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import type { AgentDoc, AgentDocType } from "@documents/domain/agent-doc.types";

// Vista Agentes de /documents: MISMA tabla que Backup/Google (Documento·Descripción·Departamento·Fecha) +
// paginación. Chips de filtro por mesa (departamento) y por tipo. Clic en fila → onOpen (abre el PDF).
const MESA_LABEL: Record<string, [string, string]> = {
  finanzas_fiscal: ["Finanzas y Fiscal", "Finance & Tax"], comercial: ["Comercial", "Sales"],
  operaciones: ["Operaciones", "Operations"], compliance: ["Compliance", "Compliance"], inteligencia: ["Inteligencia", "Strategic Intel"],
};
const TYPE_LABEL: Record<AgentDocType, [string, string]> = { report: ["Informe", "Report"], artifact: ["Artefacto", "Artifact"], metrics: ["Métricas", "Metrics"] };
const TYPES: AgentDocType[] = ["report", "artifact", "metrics"];
const PER = 50;

export function AgentDocsTable({ onOpen }: { onOpen: (d: AgentDoc) => void }) {
  const { locale } = useI18n(); const es = locale === "es"; const i = es ? 0 : 1;
  const { list, loading } = useAgentDocs(supabaseAgentDocRepository);
  const [mesa, setMesa] = useState(""); const [typ, setTyp] = useState(""); const [page, setPage] = useState(1);
  const dept = (m: string | null) => { const l = m ? MESA_LABEL[m] : undefined; return l ? l[i] : (es ? "Junta" : "Board"); };
  const rows = list.filter((d) => (!mesa || d.mesa === mesa) && (!typ || d.docType === typ));
  const pageRows = rows.slice((page - 1) * PER, page * PER);
  const mesas = Array.from(new Set(list.map((d) => d.mesa)));
  const chip = (on: boolean) => `rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/70"}`;
  if (loading) return <p className="text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>;
  if (list.length === 0) return <p className="text-sm text-muted-foreground">{es ? "Aún no hay documentos de agentes." : "No agent documents yet."}</p>;
  return (
    <div className="space-y-3">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-foreground"><Bot className="h-3.5 w-3.5 text-primary" />{es ? "Origen: Agentes" : "Source: Agents"} · {list.length} {es ? "documentos" : "documents"}</span>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setMesa(""); setPage(1); }} className={chip(mesa === "")}>{es ? "Todas" : "All"} ({list.length})</button>
        {mesas.map((m) => <button key={m ?? "board"} type="button" onClick={() => { setMesa(m ?? ""); setPage(1); }} className={chip(mesa === (m ?? ""))}>{dept(m)} ({list.filter((x) => x.mesa === m).length})</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        {TYPES.map((tp) => <button key={tp} type="button" onClick={() => { setTyp(typ === tp ? "" : tp); setPage(1); }} className={chip(typ === tp)}>{TYPE_LABEL[tp][i]}</button>)}
      </div>
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
            <th className="px-3 py-2 text-left">{es ? "Documento" : "Document"}</th>
            <th className="px-3 py-2 text-left">{es ? "Descripción" : "Description"}</th>
            <th className="px-3 py-2 text-left">{es ? "Departamento" : "Department"}</th>
            <th className="px-3 py-2 text-right">{es ? "Fecha" : "Date"}</th>
          </tr></thead>
          <tbody>
            {pageRows.map((d) => (
              <tr key={d.id} onClick={() => onOpen(d)} className="cursor-pointer border-t border-border hover:bg-secondary/50">
                <td className="px-3 py-2 font-semibold text-foreground">{d.title}</td>
                <td className="max-w-xs truncate px-3 py-2 text-muted-foreground">{TYPE_LABEL[d.docType][i]}{d.agentCode ? ` · ${agentMeta(d.agentCode).label}` : ""}</td>
                <td className="px-3 py-2"><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{dept(d.mesa)}</span></td>
                <td className="px-3 py-2 text-right text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleDateString(locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination total={rows.length} page={page} pageSize={PER} onPageChange={setPage} />
    </div>
  );
}
