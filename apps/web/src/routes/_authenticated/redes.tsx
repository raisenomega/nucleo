import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { RedesGoogle } from "@connectors/presentation/RedesGoogle";

export const Route = createFileRoute("/_authenticated/redes")({ component: RedesPage });

// Página R1 (superficies de Google Workspace). La selección de red se hace desde el sidebar (sección "Redes").
function RedesPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  if (!can("redes", "view")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("navRedes")}</h1>
        <p className="text-sm text-muted-foreground">{t("redesSubtitle")}</p>
      </div>
      <RedesGoogle />
    </div>
  );
}
