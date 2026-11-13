import { Lock } from "lucide-react";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { agentIcon } from "@cognition/presentation/agent-icon";

// Un agente en el sidebar. compact = solo icono (sidebar cerrado), con un punto de estado.
export function AgentListItem({ agent, active, selected, compact, onSelect }: {
  agent: CatalogAgent; active: boolean; selected: boolean; compact?: boolean; onSelect: () => void;
}) {
  const Icon = agentIcon(agent.icon);
  const dot = active ? "bg-accent" : "bg-foreground/30";
  return (
    <button type="button" onClick={onSelect} title={agent.name}
      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${selected ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"} ${compact ? "justify-center" : ""}`}>
      <span className="relative shrink-0">
        <Icon className="h-5 w-5" />
        {compact && <span className={`absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full ${dot}`} />}
      </span>
      {!compact && <span className="flex-1 truncate">{agent.name}</span>}
      {!compact && (active
        ? <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
        : <Lock className="h-3.5 w-3.5 shrink-0 opacity-60" />)}
    </button>
  );
}
