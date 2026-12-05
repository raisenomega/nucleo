import { useState } from "react";
import { LifeBuoy } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SUPPORT_HOST } from "@shared/support/support-host";

// Cabecera del drawer: anfitriona Sophia Soler. Avatar (foto) + nombre + rol + qué hace / qué NO.
// Presentacional: sin datos ni IA (la guía de navegación viva es una fase aparte).
export function SupportHostHeader() {
  const { t } = useI18n();
  const [broken, setBroken] = useState(false);
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-3">
      {broken
        ? <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"><LifeBuoy className="h-6 w-6" /></span>
        : <img src={SUPPORT_HOST.photo} alt={SUPPORT_HOST.name} onError={() => setBroken(true)} className="h-12 w-12 shrink-0 rounded-full object-cover" />}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{SUPPORT_HOST.name}</p>
        <p className="text-xs font-medium text-accent">{t("supportHostRole")}</p>
        <p className="mt-1.5 text-xs text-muted-foreground">{t("supportHostSkill")}</p>
        <p className="mt-1 text-xs text-muted-foreground">{t("supportHostLimit")}</p>
      </div>
    </div>
  );
}
