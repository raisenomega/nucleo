import { Eye, FileText, UserPlus, Headphones, ShieldOff, Gauge } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useWebAgentSkills } from "@web-agent/application/useWebAgentSkills.hook";
import { supabaseWebAgentSkillsRepository } from "@web-agent/infrastructure/supabase-web-agent-skills.repository";
import { AgentSkillRow } from "@web-agent/presentation/AgentSkillRow";

// Pestaña Habilidades (híbrida): el dueño lee qué hace su agente y apaga Visión / Crear cotización.
// Crear-lead y derivar son core (siempre ON). Los mensajes explican qué/para qué y el beneficio.
const CAPS = [20, 50, 100, 250, 500];

export function AgentSkillsTab() {
  const { t } = useI18n();
  const { skills, busy, save, saveCap } = useWebAgentSkills(supabaseWebAgentSkillsRepository);
  return (
    <div className="max-w-xl space-y-3">
      <p className="text-sm text-muted-foreground">{t("webAgentSkillsIntro")}</p>
      <AgentSkillRow icon={Eye} title="webAgentSkillVision" desc="webAgentSkillVisionDesc"
        on={skills.vision} busy={busy} onToggle={() => void save({ ...skills, vision: !skills.vision })} />
      <AgentSkillRow icon={FileText} title="webAgentSkillQuote" desc="webAgentSkillQuoteDesc"
        on={skills.quote} busy={busy} onToggle={() => void save({ ...skills, quote: !skills.quote })} />
      <AgentSkillRow icon={UserPlus} title="webAgentSkillLead" desc="webAgentSkillLeadDesc" on core />
      <AgentSkillRow icon={Headphones} title="webAgentSkillHandoff" desc="webAgentSkillHandoffDesc" on core />
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-foreground"><Gauge className="h-5 w-5 text-primary" /> {t("webAgentSendCap")}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t("webAgentSendCapDesc")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {CAPS.map((n) => (
            <button key={n} type="button" disabled={busy} onClick={() => void saveCap(n)}
              className={`rounded-lg px-3 py-1 text-sm font-bold ${skills.cap === n ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"} disabled:opacity-60`}>
              {n}/{t("webAgentSendCapPerDay")}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-start gap-2 rounded-lg border border-border bg-secondary/40 p-3 text-xs text-muted-foreground">
        <ShieldOff className="mt-0.5 h-4 w-4 shrink-0" /> {t("webAgentSkillsLimits")}
      </div>
    </div>
  );
}
