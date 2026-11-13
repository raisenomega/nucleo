import { Lock } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { agentIcon } from "@cognition/presentation/agent-icon";

// Un agente en el sidebar: icono + nombre (ES/EN) + punto (activo) o candado (no activo).
export function AgentListItem({ agent, active, selected, onSelect }: {
  agent: CatalogAgent; active: boolean; selected: boolean; onSelect: () => void;
}) {
  const { locale } = useI18n();
  const Icon = agentIcon(agent.icon);
  const name = locale === "en" ? agent.nameEn : agent.name;
  return (
    <button type="button" onClick={onSelect} title={name}
      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${selected ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
      <Icon className="h-5 w-5 shrink-0" />
      <span className="flex-1 truncate">{name}</span>
      {active ? <span className="h-2 w-2 shrink-0 rounded-full bg-accent" /> : <Lock className="h-3.5 w-3.5 shrink-0 opacity-60" />}
    </button>
  );
}
