import { Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { MESA_LABEL, MESA_LABEL_EN } from "@cognition/domain/agent-catalog.types";
import { personaFor, controlTag } from "@cognition/domain/agent-personas";
import { AgentHireAvatar } from "@cognition/presentation/AgentHireAvatar";

// Ficha comercial de un agente IA (estilo CV limpio): persona + especialidad + control honesto + precio.
export function AgentHireCard({ agent, active, photoUrl, onHire }: {
  agent: CatalogAgent; active: boolean; photoUrl?: string | null; onHire: (a: CatalogAgent) => void;
}) {
  const { locale } = useI18n();
  const en = locale === "en";
  const p = personaFor(agent.code);
  const ctl = controlTag(agent.description);
  const mesa = (en ? MESA_LABEL_EN : MESA_LABEL)[agent.mesa];
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-background p-5">
      <div className="flex items-center gap-3">
        <AgentHireAvatar name={p.persona} icon={agent.icon} photoUrl={photoUrl} />
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold text-foreground">{p.persona}</p>
          <p className="truncate text-sm text-muted-foreground">{en ? agent.nameEn : agent.name}</p>
          <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{mesa}</span>
        </div>
      </div>
      <p className="mt-3 text-sm font-medium text-foreground">{en ? p.taglineEn : p.taglineEs}</p>
      <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">{agent.description}</p>
      <div className="mt-3 flex items-center gap-2 text-[11px]">
        <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">{en ? ctl.en : ctl.es}</span>
        <span className="rounded border border-border px-1.5 py-0.5 uppercase text-muted-foreground">{agent.modelTier}</span>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="font-display text-lg font-bold text-foreground">${agent.pricingMonthly}<span className="text-xs font-normal text-muted-foreground">/{en ? "mo" : "mes"}</span></p>
        {active
          ? <Link to="/agentes" className="flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-foreground"><Check className="h-3.5 w-3.5 text-accent" /> {en ? "Active" : "Activo"}</Link>
          : <button type="button" onClick={() => onHire(agent)} className="rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground">{en ? "Hire" : "Contratar"}</button>}
      </div>
    </div>
  );
}
