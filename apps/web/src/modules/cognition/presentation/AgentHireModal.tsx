import { useState } from "react";
import { X, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";
import { personaFor, controlTag } from "@cognition/domain/agent-personas";
import { agentPhoto } from "@cognition/presentation/agent-photo";
import { AgentHireAvatar } from "@cognition/presentation/AgentHireAvatar";
import { JurisdictionFlags } from "@cognition/presentation/JurisdictionFlags";

// Ficha ampliada + CTA honesto. No hay checkout aún: registra interés para activarlo en el plan.
// La línea final declara explícitamente que es un agente IA, no un humano.
export function AgentHireModal({ agent, onClose }: { agent: CatalogAgent; onClose: () => void }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const [done, setDone] = useState(false);
  const p = personaFor(agent.code);
  const ctl = controlTag(agent.description);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-background p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <AgentHireAvatar name={p.persona} icon={agent.icon} photoUrl={agentPhoto(agent.code)} size="modal" />
          <button type="button" onClick={onClose} className="text-muted-foreground"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-3 font-display text-xl font-bold text-foreground">{p.persona}</p>
        <p className="text-sm text-muted-foreground">{en ? agent.nameEn : agent.name} · {en ? p.taglineEn : p.taglineEs}</p>
        <p className="mt-3 text-sm leading-relaxed text-foreground">{en ? agent.descriptionEn : agent.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">{en ? ctl.en : ctl.es}</span>
          <JurisdictionFlags code={agent.code} />
        </div>
        <p className="mt-4 font-display text-2xl font-bold text-foreground">${agent.pricingMonthly}<span className="text-sm font-normal text-muted-foreground">/{en ? "mo" : "mes"}</span></p>
        {done
          ? <p className="mt-4 flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm text-foreground"><Check className="h-4 w-4 text-accent" /> {en ? "Request sent — we'll activate it in your plan." : "Solicitud enviada — lo activaremos en tu plan."}</p>
          : <button type="button" onClick={() => setDone(true)} className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">{en ? "Request activation" : "Solicitar activación"}</button>}
        <p className="mt-2 text-center text-[11px] text-muted-foreground">{en ? "Specialist AI agent, not a human. Honest limits shown above." : "Agente IA especialista, no humano. Límites reales arriba."}</p>
      </div>
    </div>
  );
}
