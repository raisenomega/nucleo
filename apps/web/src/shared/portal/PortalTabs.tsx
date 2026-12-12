import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";

// Tabs/segmented scroll-x (estilo filtros de HUB). Activo = primary del tenant (señal por bg, no border).
export function PortalTabs({ tabs, active, onChange }: {
  tabs: { key: string; label: TranslationKey }[]; active: string; onChange: (k: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {tabs.map((tab) => (
        <button key={tab.key} type="button" onClick={() => onChange(tab.key)}
          className={`shrink-0 rounded-full border border-border px-4 py-2 text-xs font-semibold ${active === tab.key ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}>
          {t(tab.label)}
        </button>
      ))}
    </div>
  );
}
