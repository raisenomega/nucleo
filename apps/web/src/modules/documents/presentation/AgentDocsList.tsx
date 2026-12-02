import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import { useAgentDocs } from "@documents/application/useAgentDocs.hook";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import type { AgentDoc, AgentDocType } from "@documents/domain/agent-doc.types";

// Lista de documentos de agente con sub-chips por MESA y por TIPO. Reutilizable: el caller decide qué hace
// al elegir uno (abrir en /documents, adjuntar en el paperclip) vía onPick. Labels inline (no acopla a cognition).
const MESA_LABEL: Record<string, [string, string]> = {
  finanzas_fiscal: ["Finanzas y Fiscal", "Finance & Tax"], comercial: ["Comercial", "Sales"],
  operaciones: ["Operaciones", "Operations"], compliance: ["Compliance", "Compliance"], inteligencia: ["Inteligencia", "Strategic Intel"],
};
const TYPE_LABEL: Record<AgentDocType, [string, string]> = { report: ["Informe", "Report"], artifact: ["Artefacto", "Artifact"], metrics: ["Métricas", "Metrics"] };
const MESAS = Object.entries(MESA_LABEL);
const TYPES: AgentDocType[] = ["report", "artifact", "metrics"];

export function AgentDocsList({ onPick }: { onPick: (d: AgentDoc) => void }) {
  const { locale } = useI18n(); const es = locale === "es"; const i = es ? 0 : 1;
  const { list, loading } = useAgentDocs(supabaseAgentDocRepository);
  const [mesa, setMesa] = useState(""); const [typ, setTyp] = useState(""); const [page, setPage] = useState(1);
  const rows = list.filter((d) => (!mesa || d.mesa === mesa) && (!typ || d.docType === typ));
  const paged = rows.slice((page - 1) * 12, page * 12);
  const chip = (on: boolean) => `shrink-0 rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`;
  const mesaTxt = (m: string | null) => { const l = m ? MESA_LABEL[m] : undefined; return l ? l[i] : (es ? "Junta" : "Board"); };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-border px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button type="button" onClick={() => { setMesa(""); setPage(1); }} className={chip(!mesa)}>{es ? "Todas" : "All"}</button>
        {MESAS.map(([m, lbl]) => <button key={m} type="button" onClick={() => { setMesa(mesa === m ? "" : m); setPage(1); }} className={chip(mesa === m)}>{lbl[i]}</button>)}
      </div>
      <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-border px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TYPES.map((tp) => <button key={tp} type="button" onClick={() => { setTyp(typ === tp ? "" : tp); setPage(1); }} className={chip(typ === tp)}>{TYPE_LABEL[tp][i]}</button>)}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? <p className="px-4 py-3 text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>
          : rows.length === 0 ? <p className="px-4 py-3 text-sm text-muted-foreground">{es ? "Aún no hay documentos de agentes" : "No agent documents yet"}</p>
          : paged.map((d) => (
            <button key={d.id} type="button" onClick={() => onPick(d)} className="grid w-full grid-cols-[1.4fr_2fr_auto] items-center gap-4 border-b border-border/50 px-4 py-3.5 text-left hover:bg-secondary">
              <span className="truncate text-sm font-semibold text-foreground">{d.title}</span>
              <span className="truncate text-xs text-muted-foreground">{mesaTxt(d.mesa)} · {TYPE_LABEL[d.docType][i]}</span>
              <span className="whitespace-nowrap text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleDateString(locale)}</span>
            </button>
          ))}
      </div>
      <div className="shrink-0 border-t border-border px-4 py-2"><Pagination total={rows.length} page={page} onPageChange={setPage} /></div>
    </div>
  );
}
