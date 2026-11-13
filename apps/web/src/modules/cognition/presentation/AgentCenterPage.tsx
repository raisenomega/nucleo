import { useMemo, useState } from "react";
import { useI18n } from "@shared/i18n";
import { useAgentCenter } from "@cognition/application/useAgentCenter.hook";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { AgentList } from "@cognition/presentation/AgentList";
import { AgentCenterDetail } from "@cognition/presentation/AgentCenterDetail";
import { AgentContextPanel } from "@cognition/presentation/AgentContextPanel";

// Agent Center: 3 columnas (agentes · chat/detalle · contexto). Read-only (sin IA viva aún).
export function AgentCenterPage() {
  const { t } = useI18n();
  const { agents, active, loading } = useAgentCenter(supabaseAgentCatalogRepository);
  const [sel, setSel] = useState("");
  const selected = useMemo(() => agents.find((a) => a.code === sel) ?? agents[0], [agents, sel]);
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("agentes")}</h1>
        <p className="text-sm text-muted-foreground">{t("cogSubtitle")}</p>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">…</p> : (
        <div className="grid gap-4 lg:grid-cols-[16rem_1fr_18rem]">
          <AgentList agents={agents} active={active} selected={selected?.code ?? ""} onSelect={setSel} />
          {selected
            ? <AgentCenterDetail agent={selected} active={active.has(selected.code)} />
            : <p className="text-sm text-muted-foreground">Sin agentes en el catálogo.</p>}
          <AgentContextPanel />
        </div>
      )}
    </div>
  );
}
