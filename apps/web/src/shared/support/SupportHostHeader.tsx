import { useState } from "react";
import { LifeBuoy } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SUPPORT_HOST } from "@shared/support/support-host";

// Cabecera del drawer: anfitriona Sophia Soler. Avatar + nombre + rol + descripción.
// Sin cápsula (va sobre el fondo del drawer). Presentacional: sin datos ni IA (la guía viva es S3).
// El límite ("no veo tus datos…") es una RESPUESTA que dará la guía de navegación, no texto fijo aquí.
export function SupportHostHeader() {
  const { t } = useI18n();
  const [broken, setBroken] = useState(false);
  return (
    <div className="flex items-center gap-3">
      {broken
        ? <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"><LifeBuoy className="h-8 w-8" /></span>
        : <img src={SUPPORT_HOST.photo} alt={SUPPORT_HOST.name} onError={() => setBroken(true)} className="h-16 w-16 shrink-0 rounded-full object-cover" />}
      <div className="min-w-0">
        <p className="text-base font-semibold text-foreground">{SUPPORT_HOST.name}</p>
        <p className="text-xs font-medium text-accent">{t("supportHostRole")}</p>
        <p className="mt-1 text-xs text-muted-foreground">{t("supportHostSkill")}</p>
      </div>
    </div>
  );
}
