import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { AGENT_ROSTER } from "@cognition/domain/agent-roster";
import { AgentChips } from "@cognition/presentation/AgentChips";
import { AgentDetail } from "@cognition/presentation/AgentDetail";

// Página /agentes: catálogo honesto de los agentes de NÚCLEO (read-only, sin IA).
export function AgentesPage() {
  const { t } = useI18n();
  const [active, setActive] = useState(AGENT_ROSTER[0]?.key ?? "");
  const agent = AGENT_ROSTER.find((a) => a.key === active) ?? AGENT_ROSTER[0];
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="space-y-1">
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("agentes")}</h1>
        <p className="text-sm text-muted-foreground">{t("cogSubtitle")}</p>
      </div>
      <AgentChips agents={AGENT_ROSTER} activeKey={agent?.key ?? ""} onSelect={setActive} />
      {agent && <AgentDetail agent={agent} />}
    </div>
  );
}
