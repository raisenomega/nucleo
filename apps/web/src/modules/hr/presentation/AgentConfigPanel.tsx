import { Globe, UserCircle, BookOpen, Sparkles, ShieldCheck, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";

// Superficie de configuración del Agente Web (vendedor_web). Shell honesto: cada sección
// se construye end-to-end en rebanadas posteriores (identidad, base de conocimiento, etc.).
const SECTIONS: { icon: typeof Globe; key: TranslationKey }[] = [
  { icon: UserCircle, key: "supAgentIdentity" },
  { icon: BookOpen, key: "supAgentKnowledge" },
  { icon: Sparkles, key: "supAgentSkills" },
  { icon: ShieldCheck, key: "supAgentSecurity" },
];

export function AgentConfigPanel({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <div className="rounded-xl border border-border bg-card p-4 md:p-6">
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
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SECTIONS.map((s) => (
          <div key={s.key} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground"><s.icon className="h-4 w-4 text-muted-foreground" /> {t(s.key)}</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("supAgentSoon")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
