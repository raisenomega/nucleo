import type { LucideIcon } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";

type Props = { icon: LucideIcon; title: TranslationKey; desc: TranslationKey;
  on: boolean; core?: boolean; busy?: boolean; onToggle?: () => void };

// Fila de una habilidad: ícono + título + mensaje honesto (qué/para qué) + toggle o badge "siempre activo".
export function AgentSkillRow({ icon: Icon, title, desc, on, core, busy, onToggle }: Props) {
  const { t } = useI18n();
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-foreground">{t(title)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t(desc)}</p>
      </div>
      {core
        ? <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("webAgentSkillAlwaysOn")}</span>
        : <button type="button" disabled={busy} onClick={onToggle} aria-pressed={on}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-primary" : "bg-secondary"} disabled:opacity-60`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
          </button>}
    </div>
  );
}
