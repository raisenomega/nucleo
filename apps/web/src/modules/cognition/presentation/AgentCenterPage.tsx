import { useMemo, useState } from "react";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { useAgentSessions } from "@cognition/application/useAgentSessions.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { supabaseAgentChatRepository } from "@cognition/infrastructure/supabase-agent-chat.repository";
import { AgentSidebar } from "@cognition/presentation/AgentSidebar";
import { AgentCenterDetail } from "@cognition/presentation/AgentCenterDetail";

// Agent Center estilo claude.ai: sidebar (agentes + hilos) con toggle + chat a pantalla completa.
export function AgentCenterPage() {
  const { agents, active, loading } = useAgentCenter(supabaseAgentCatalogRepository);
  const [sel, setSel] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  const selected = useMemo(() => agents.find((a) => a.code === sel) ?? agents[0], [agents, sel]);
  const { sessions, refresh } = useAgentSessions(supabaseAgentChatRepository, selected?.code ?? "");
  const pick = (code: string) => { setSel(code); setSessionId(null); };
  const onSession = (id: string) => { setSessionId(id); refresh(); };
  const rename = (id: string, title: string) => { void supabaseAgentChatRepository.renameSession(id, title).then(refresh); };
  const del = (id: string) => { void supabaseAgentChatRepository.deleteSession(id).then(() => { if (sessionId === id) setSessionId(null); refresh(); }); };
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden">
      <AgentSidebar agents={agents} active={active} selected={selected?.code ?? ""} open={open}
        sessions={sessions} session={sessionId} onPick={pick} onResume={setSessionId}
        onNew={() => setSessionId(null)} onRename={rename} onDelete={del} />
      <div className="min-w-0 flex-1 bg-card">
        {loading ? <p className="p-6 text-sm text-muted-foreground">…</p>
          : selected ? <AgentCenterDetail agent={selected} active={active.has(selected.code)}
              sessionId={sessionId} onSession={onSession} onToggle={() => setOpen((v) => !v)} />
          : <p className="p-6 text-sm text-muted-foreground">Sin agentes en el catálogo.</p>}
      </div>
    </div>
  );
}
