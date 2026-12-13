import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { PortalSettingsPanel } from "@shared/portal/PortalSettingsPanel";

export const Route = createFileRoute("/portal/_app/settings")({ component: PortalSettings });

// Ruta directa de Configuración (deep-link). En el Menú ya no hay tile: se accede desde Mi perfil (chip).
function PortalSettings() {
  const { t } = useI18n();
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navSettings")}</h1>
      <PortalSettingsPanel />
    </div>
  );
}
