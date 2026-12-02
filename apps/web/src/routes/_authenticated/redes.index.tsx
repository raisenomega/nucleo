import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { RedesMailboxes } from "@connectors/presentation/RedesMailboxes";

export const Route = createFileRoute("/_authenticated/redes/")({ component: RedesCorreoPage });

// /redes → Correo corporativo: los buzones del usuario (scope por asignación) + su bandeja.
function RedesCorreoPage() {
  const { t, locale } = useI18n(); const es = locale === "es";
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("redesCorreoCorp")}</h1>
        <p className="text-sm text-muted-foreground">{es ? "Tus buzones de correo conectados y asignados." : "Your connected and assigned mailboxes."}</p>
      </div>
      <RedesMailboxes />
    </div>
  );
}
