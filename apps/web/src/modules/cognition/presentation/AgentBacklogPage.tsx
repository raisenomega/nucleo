import { useState } from "react";
import { Plus } from "lucide-react";
import { useAgentBacklog } from "@cognition/application/useAgentBacklog.hook";
import { supabaseAgentBacklogRepository } from "@cognition/infrastructure/supabase-agent-backlog.repository";
import { AgentBacklogTable } from "@cognition/presentation/AgentBacklogTable";
import { AgentBacklogDetail } from "@cognition/presentation/AgentBacklogDetail";
import { AgentBacklogForm } from "@cognition/presentation/AgentBacklogForm";
import { AGENT_META } from "@cognition/domain/agent-meta";
import type { BacklogItem } from "@cognition/domain/agent-backlog.types";

const AGENTS = Object.keys(AGENT_META);
const FILTERS: [string, string][] = [["", "Todos"], ["pendiente", "Pendientes"], ["en_revision", "En revisión"], ["fix_sometido", "Fix sometido"], ["solucionado", "Solucionados"], ["cerrado", "Cerrados"]];

// Vista dueño/superadmin: backlog de auto-mejora, estilo e paginación idénticos a la página de Clientes.
export function AgentBacklogPage() {
  const m = useAgentBacklog(supabaseAgentBacklogRepository);
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<BacklogItem | null>(null);
  const [adding, setAdding] = useState(false);
  const rows = status ? m.list.filter((i) => i.status === status) : m.list;
  const pend = m.list.filter((i) => i.status === "pendiente" || i.status === "en_revision").length;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">Backlog de Agentes</h1>
          <p className="text-xs text-muted-foreground">Lo que cada agente reporta que le impide dar su mejor performance. {pend} pendiente(s). Solo vos lo ves.</p>
        </div>
        <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" /> Nueva</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map(([v, label]) => <button key={v || "all"} type="button" onClick={() => setStatus(v)} className={`rounded-lg px-3 py-1.5 text-sm font-bold ${status === v ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{label}</button>)}
      </div>
      {m.loading ? <p className="text-sm text-muted-foreground">…</p>
        : m.list.length === 0 ? <div className="rounded-lg border border-border bg-card p-8 text-center"><p className="font-bold text-foreground">Sin entradas todavía</p><p className="text-sm text-muted-foreground">Los agentes registrarán aquí lo que detecten durante su trabajo.</p></div>
        : <AgentBacklogTable rows={rows} onOpen={setSel} />}
      {sel && <AgentBacklogDetail item={sel} onClose={() => setSel(null)} onStatus={(id, s) => { void m.setStatus(id, s); setSel(null); }} />}
      {adding && <AgentBacklogForm agents={AGENTS} onSave={(i) => { void m.add(i); setAdding(false); }} onClose={() => setAdding(false)} />}
    </div>
  );
}
