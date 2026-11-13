import { useMemo, useState } from "react";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { AgentSidebar } from "@cognition/presentation/AgentSidebar";
import { AgentCenterDetail } from "@cognition/presentation/AgentCenterDetail";

// Agent Center: sidebar colapsable (abre al pasar el cursor, se cierra al elegir) + chat a pantalla completa.
export function AgentCenterPage() {
  const { agents, active, loading } = useAgentCenter(supabaseAgentCatalogRepository);
  const [sel, setSel] = useState("");
  const [open, setOpen] = useState(false);
  const selected = useMemo(() => agents.find((a) => a.code === sel) ?? agents[0], [agents, sel]);
  const pick = (code: string) => { setSel(code); setOpen(false); };
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden">
      <AgentSidebar agents={agents} active={active} selected={selected?.code ?? ""}
        open={open} onHover={setOpen} onPick={pick} />
      <div className="relative flex-1 overflow-y-auto bg-card">
        {loading ? <p className="p-6 text-sm text-muted-foreground">…</p>
          : selected ? <AgentCenterDetail agent={selected} active={active.has(selected.code)} />
          : <p className="p-6 text-sm text-muted-foreground">Sin agentes en el catálogo.</p>}
      </div>
    </div>
  );
}
