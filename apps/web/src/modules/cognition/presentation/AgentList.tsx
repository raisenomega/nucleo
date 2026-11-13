import type { CatalogAgent, AgentMesa } from "@cognition/domain/agent-catalog.types";
import { MESA_LABEL } from "@cognition/domain/agent-catalog.types";
import { AgentListItem } from "@cognition/presentation/AgentListItem";

const MESAS: AgentMesa[] = ["finanzas_fiscal", "comercial", "operaciones", "compliance", "inteligencia"];

// Columna izquierda: los 21 agentes agrupados por mesa.
export function AgentList({ agents, active, selected, onSelect }: {
  agents: readonly CatalogAgent[]; active: Set<string>; selected: string; onSelect: (code: string) => void;
}) {
  return (
    <div className="space-y-4">
      {MESAS.map((m) => {
        const items = agents.filter((a) => a.mesa === m);
        if (items.length === 0) return null;
        return (
          <div key={m}>
            <p className="mb-1 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{MESA_LABEL[m]}</p>
            <div className="space-y-0.5">
              {items.map((a) => (
                <AgentListItem key={a.code} agent={a} active={active.has(a.code)}
                  selected={selected === a.code} onSelect={() => onSelect(a.code)} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
