import { Lock } from "lucide-react";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { agentIcon } from "@cognition/presentation/agent-icon";
import { AgentChat } from "@cognition/presentation/AgentChat";

// Panel del agente: header sticky (nombre + tier · descripción) + chat (activo) o CTA (bloqueado).
export function AgentCenterDetail({ agent, active }: { agent: CatalogAgent; active: boolean }) {
  const Icon = agentIcon(agent.icon);
  return (
    <>
      <div className="sticky top-0 z-10 flex items-start gap-3 border-b border-border bg-card px-4 py-3">
        <Icon className="mt-0.5 h-6 w-6 shrink-0 text-foreground" />
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold text-foreground">{agent.name}</h2>
          <p className="truncate text-xs text-muted-foreground">
            <span className="font-bold uppercase">{agent.modelTier}</span> · {agent.description}
          </p>
        </div>
      </div>
      {active ? <AgentChat key={agent.code} agentCode={agent.code} /> : (
        <div className="m-auto mt-16 max-w-sm rounded-lg border border-border bg-secondary p-6 text-center">
          <Lock className="mx-auto mb-2 h-5 w-5 text-muted-foreground" />
          <p className="text-sm font-bold text-foreground">Agente no activo</p>
          <p className="mb-3 text-xs text-muted-foreground">Actívalo para conversar con él.</p>
          <span className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Activar · ${agent.pricingMonthly}/mes</span>
        </div>
      )}
    </>
  );
}
