import { useI18n } from "@shared/i18n";

// Tarjeta informativa "Estado del mes" (sin dar acceso al paquete). Los datos reales
// (paquete generado, deducciones detectadas, próxima corrida) llegan con el motor (FF-5+).
export function ForenseEstadoMes() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="text-sm font-bold text-foreground">{t("forenseEstadoTitle")}</div>
      <p className="mt-2 text-sm text-muted-foreground">{t("forenseEstadoBody")}</p>
    </div>
  );
}
