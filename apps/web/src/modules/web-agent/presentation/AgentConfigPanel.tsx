import { Globe, Sparkles, ShieldCheck, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { AgentIdentityForm } from "@web-agent/presentation/AgentIdentityForm";
import { AgentInstructionsSection } from "@web-agent/presentation/AgentInstructionsSection";
import { AgentPhotosSection } from "@web-agent/presentation/AgentPhotosSection";
import { AgentDocsSection } from "@web-agent/presentation/AgentDocsSection";
import { AgentLinksSection } from "@web-agent/presentation/AgentLinksSection";

// Superficie de configuración del Agente Web (vendedor_web). Identidad + base de
// conocimiento (instrucciones, fotos, documentos) ya funcionales; el resto en rebanadas.
const SOON: { icon: typeof Globe; key: TranslationKey }[] = [
  { icon: Sparkles, key: "supAgentSkills" },
  { icon: ShieldCheck, key: "supAgentSecurity" },
];

export function AgentConfigPanel({ onClose, tenantId }: { onClose: () => void; tenantId: string }) {
  const { t } = useI18n();
  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">{t("supAgentConfig")}</h2>
            <p className="text-xs text-muted-foreground">{t("supAgentSubtitle")}</p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label={t("supAgentConfig")}
          className="rounded p-1 text-muted-foreground transition hover:text-foreground"><X className="h-4 w-4" /></button>
      </div>
      <AgentIdentityForm tenantId={tenantId} />
      <AgentInstructionsSection />
      <AgentPhotosSection tenantId={tenantId} />
      <AgentDocsSection tenantId={tenantId} />
      <AgentLinksSection />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SOON.map((s) => (
          <div key={s.key} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground"><s.icon className="h-4 w-4 text-muted-foreground" /> {t(s.key)}</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("supAgentSoon")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
