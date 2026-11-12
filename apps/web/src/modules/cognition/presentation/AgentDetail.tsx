import type { AgentCard } from "@cognition/domain/agent-roster";
import { AgentStatusBadge } from "@cognition/presentation/AgentStatusBadge";

// Detalle honesto del agente seleccionado: scope, qué hace y habilidades.
export function AgentDetail({ agent }: { agent: AgentCard }) {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">{agent.name}</h2>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{agent.scope}</p>
        </div>
        <AgentStatusBadge status={agent.status} kind={agent.kind} />
      </div>
      <p className="text-sm text-foreground">{agent.role}</p>
      <div>
        <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Habilidades</p>
        <ul className="space-y-1.5">
          {agent.abilities.map((ab) => (
            <li key={ab} className="flex items-start gap-2 text-sm text-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{ab}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
