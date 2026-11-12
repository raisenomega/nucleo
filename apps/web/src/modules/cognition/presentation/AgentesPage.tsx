import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { useSuperAdmin } from "@shared/hooks/useSuperAdmin";
import { AGENT_ROSTER } from "@cognition/domain/agent-roster";
import { AgentChips } from "@cognition/presentation/AgentChips";
import { AgentDetail } from "@cognition/presentation/AgentDetail";

// Página /agentes: catálogo honesto (read-only, sin IA). El tenant ve sus agentes
// de negocio; el superadmin ve los de seguridad/plataforma (guardian/sentinel/hermes + ops).
export function AgentesPage() {
  const { t } = useI18n();
  const { isSuperAdmin } = useSuperAdmin();
  const audience = isSuperAdmin ? "superadmin" : "tenant";
  const agents = AGENT_ROSTER.filter((a) => a.audience === audience);
  const [active, setActive] = useState("");
  const agent = agents.find((a) => a.key === active) ?? agents[0];
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="space-y-1">
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("agentes")}</h1>
        <p className="text-sm text-muted-foreground">{t("cogSubtitle")}</p>
      </div>
      <AgentChips agents={agents} activeKey={agent?.key ?? ""} onSelect={setActive} />
      {agent && <AgentDetail agent={agent} />}
    </div>
  );
}
