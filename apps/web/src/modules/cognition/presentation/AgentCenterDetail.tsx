import { Lock, PanelLeft, PanelRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import type { Artifact } from "@cognition/domain/agent-artifacts";
import { personaFor } from "@cognition/domain/agent-personas";
import { agentPhoto } from "@cognition/presentation/agent-photo";
import { AgentHireAvatar } from "@cognition/presentation/AgentHireAvatar";
import { AgentChat } from "@cognition/presentation/AgentChat";

// Panel del agente: header (foto + persona + posición + leyenda honesta) + chat / CTA.
export function AgentCenterDetail({ agent, active, sessionId, newNonce, onSession, onToggle, onToggleCtx, onNewChat, onArtifact }: {
  agent: CatalogAgent; active: boolean; sessionId: string | null; newNonce: number; onSession: (id: string) => void;
  onToggle: () => void; onToggleCtx: () => void; onNewChat: () => void; onArtifact: (a: Artifact) => void;
}) {
  const { locale, t } = useI18n();
  const en = locale === "en";
  const p = personaFor(agent.code);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-3">
        <button type="button" onClick={onToggle} title={t("agSidebar")} className="rounded p-1 text-muted-foreground hover:bg-secondary"><PanelLeft className="h-5 w-5" /></button>
        <AgentHireAvatar name={p.persona} icon={agent.icon} photoUrl={agentPhoto(agent.code)} size="sm" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-base font-bold text-foreground">{p.persona}</h2>
          <p className="truncate text-xs text-muted-foreground">{en ? agent.nameEn : agent.name} · {en ? p.taglineEn : p.taglineEs}</p>
        </div>
        <button type="button" onClick={onToggleCtx} title={t("agCtxContext")} className="rounded p-1 text-muted-foreground hover:bg-secondary"><PanelRight className="h-5 w-5" /></button>
      </div>
      {active
        ? <AgentChat key={`${agent.code}:${sessionId ?? "new"}:${newNonce}`} agentCode={agent.code} agentName={en ? agent.nameEn : agent.name} sessionId={sessionId} onSession={onSession} onNewChat={onNewChat} onArtifact={onArtifact} />
        : (
          <div className="m-auto mt-16 max-w-sm rounded-lg border border-border bg-secondary p-6 text-center">
            <Lock className="mx-auto mb-2 h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-bold text-foreground">{t("agNotActive")}</p>
            <p className="mb-3 text-xs text-muted-foreground">{t("agNotActiveHint")}</p>
            <span className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Activar · ${agent.pricingMonthly}/mes</span>
          </div>
        )}
    </div>
  );
}
