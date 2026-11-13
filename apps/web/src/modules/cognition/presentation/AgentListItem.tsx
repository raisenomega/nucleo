import { Lock } from "lucide-react";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { agentIcon } from "@cognition/presentation/agent-icon";

// Un agente en la lista izquierda. Punto = activo; candado = no activo.
export function AgentListItem({ agent, active, selected, onSelect }: {
  agent: CatalogAgent; active: boolean; selected: boolean; onSelect: () => void;
}) {
  const Icon = agentIcon(agent.icon);
  return (
    <button type="button" onClick={onSelect}
      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${selected ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate">{agent.name}</span>
      {active
        ? <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
        : <Lock className="h-3.5 w-3.5 shrink-0 opacity-60" />}
    </button>
  );
}
