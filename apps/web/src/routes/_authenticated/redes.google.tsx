import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { RedesGoogle } from "@connectors/presentation/RedesGoogle";

export const Route = createFileRoute("/_authenticated/redes/google")({ component: RedesGooglePage });

// /redes/google → superficies de Google Workspace (Gmail, Drive, Sheets, Contactos, Calendario).
function RedesGooglePage() {
  const { t } = useI18n();
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("redesGoogleWs")}</h1>
        <p className="text-sm text-muted-foreground">{t("redesSubtitle")}</p>
      </div>
      <RedesGoogle />
    </div>
  );
}
