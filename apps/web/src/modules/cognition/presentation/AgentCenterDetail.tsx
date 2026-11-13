import { Lock } from "lucide-react";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { agentIcon } from "@cognition/presentation/agent-icon";

// Columna central: detalle del agente + chat (placeholder) o CTA de activación si no está activo.
export function AgentCenterDetail({ agent, active }: { agent: CatalogAgent; active: boolean }) {
  const Icon = agentIcon(agent.icon);
  return (
    <div className="flex min-h-[20rem] flex-col rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-3 border-b border-border pb-3">
        <Icon className="h-6 w-6 text-foreground" />
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">{agent.name}</h2>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{agent.modelTier}</p>
        </div>
      </div>
      <p className="py-4 text-sm text-foreground">{agent.description}</p>
      {active ? (
        <div className="mt-auto rounded-lg border border-border bg-background p-4 text-center text-sm text-muted-foreground">
          El chat con este agente llega en una próxima rodaja.
        </div>
      ) : (
        <div className="mt-auto rounded-lg border border-border bg-secondary p-4 text-center">
          <Lock className="mx-auto mb-2 h-5 w-5 text-muted-foreground" />
          <p className="text-sm font-bold text-foreground">Agente no activo</p>
          <p className="mb-3 text-xs text-muted-foreground">Actívalo para conversar con él.</p>
          <span className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Activar · ${agent.pricingMonthly}/mes</span>
        </div>
      )}
    </div>
  );
}
