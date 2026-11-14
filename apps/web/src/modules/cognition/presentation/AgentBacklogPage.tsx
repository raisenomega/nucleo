import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useAgentBacklog } from "@cognition/application/useAgentBacklog.hook";
import { supabaseAgentBacklogRepository } from "@cognition/infrastructure/supabase-agent-backlog.repository";
import { AgentBacklogRow } from "@cognition/presentation/AgentBacklogRow";
import { AgentBacklogDetail } from "@cognition/presentation/AgentBacklogDetail";
import { AgentBacklogForm } from "@cognition/presentation/AgentBacklogForm";
import { AGENT_META } from "@cognition/domain/agent-meta";
import type { BacklogItem } from "@cognition/domain/agent-backlog.types";

const AGENTS = Object.keys(AGENT_META);

// Vista dueño: backlog de auto-mejora agrupado por agente, con filtro de estado, detalle y alta manual.
export function AgentBacklogPage() {
  const m = useAgentBacklog(supabaseAgentBacklogRepository);
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<BacklogItem | null>(null);
  const [adding, setAdding] = useState(false);
  const rows = status ? m.list.filter((i) => i.status === status) : m.list;
  const groups = useMemo(() => {
    const g: Record<string, typeof rows> = {};
    for (const i of rows) (g[i.agentCode] ??= []).push(i);
    return Object.entries(g).sort((a, b) => b[1].length - a[1].length);
  }, [rows]);
  const pend = m.list.filter((i) => i.status === "pendiente" || i.status === "en_revision").length;
  const fld = "rounded-lg border border-border bg-background p-2 text-sm text-foreground";
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">Backlog de Agentes</h1>
          <p className="text-xs text-muted-foreground">Lo que cada agente reporta que le impide dar su mejor performance. {pend} pendiente(s). Solo vos lo ves.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={fld}>
            <option value="">Todos</option><option value="pendiente">Pendientes</option><option value="en_revision">En revisión</option><option value="fix_sometido">Fix sometido</option><option value="solucionado">Solucionados</option><option value="cerrado">Cerrados</option></select>
          <button type="button" onClick={() => setAdding(true)} className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" /> Nueva</button>
        </div>
      </div>
      {m.loading ? <p className="text-sm text-muted-foreground">…</p>
        : groups.length === 0 ? <p className="text-sm text-muted-foreground">Sin entradas. Los agentes registrarán aquí lo que detecten durante su trabajo.</p>
        : groups.map(([code, items]) => (
          <section key={code} className="space-y-2">
            <h2 className="font-display text-sm font-bold text-foreground">{AGENT_META[code]?.label ?? code} <span className="font-normal text-muted-foreground">({items.length})</span></h2>
            {items.map((i) => <AgentBacklogRow key={i.id} item={i} onOpen={setSel} />)}
          </section>
        ))}
      {sel && <AgentBacklogDetail item={sel} onClose={() => setSel(null)}
        onStatus={(id, s) => { void m.setStatus(id, s); setSel(null); }} />}
      {adding && <AgentBacklogForm agents={AGENTS} onSave={(i) => { void m.add(i); setAdding(false); }} onClose={() => setAdding(false)} />}
    </div>
  );
}
