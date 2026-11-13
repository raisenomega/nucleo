import { Lock, PanelLeft, PanelRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { agentIcon } from "@cognition/presentation/agent-icon";
import { AgentChat } from "@cognition/presentation/AgentChat";

// Panel del agente: header (toggle sidebar + nombre ES/EN + tier·descripción + toggle contexto) + chat / CTA.
export function AgentCenterDetail({ agent, active, sessionId, onSession, onToggle, onToggleCtx, onNewChat }: {
  agent: CatalogAgent; active: boolean; sessionId: string | null; onSession: (id: string) => void;
  onToggle: () => void; onToggleCtx: () => void; onNewChat: () => void;
}) {
  const { locale } = useI18n();
  const Icon = agentIcon(agent.icon);
  const name = locale === "en" ? agent.nameEn : agent.name;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-start gap-2 border-b border-border px-3 py-3">
        <button type="button" onClick={onToggle} title="Barra lateral" className="mt-0.5 rounded p-1 text-muted-foreground hover:bg-secondary"><PanelLeft className="h-5 w-5" /></button>
        <Icon className="mt-0.5 h-6 w-6 shrink-0 text-foreground" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-bold text-foreground">{name}</h2>
          <p className="truncate text-xs text-muted-foreground"><span className="font-bold uppercase">{agent.modelTier}</span> · {agent.description}</p>
        </div>
        <button type="button" onClick={onToggleCtx} title="Contexto" className="mt-0.5 rounded p-1 text-muted-foreground hover:bg-secondary"><PanelRight className="h-5 w-5" /></button>
      </div>
      {active
        ? <AgentChat key={`${agent.code}:${sessionId ?? "new"}`} agentCode={agent.code} sessionId={sessionId} onSession={onSession} onNewChat={onNewChat} />
        : (
          <div className="m-auto mt-16 max-w-sm rounded-lg border border-border bg-secondary p-6 text-center">
            <Lock className="mx-auto mb-2 h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-bold text-foreground">Agente no activo</p>
            <p className="mb-3 text-xs text-muted-foreground">Actívalo para conversar con él.</p>
            <span className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Activar · ${agent.pricingMonthly}/mes</span>
          </div>
        )}
    </div>
  );
}
