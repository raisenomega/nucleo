import { createFileRoute } from "@tanstack/react-router";
import { BookUser } from "lucide-react";
import { useI18n } from "@shared/i18n";

export const Route = createFileRoute("/portal/_app/directory")({ component: PortalDirectory });

// Directorio abierto de servicios y profesionales. Página creada en blanco (contenido pendiente).
function PortalDirectory() {
  const { t } = useI18n();
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navDirectory")}</h1>
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-10 text-center">
        <BookUser className="h-10 w-10 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{t("pComingSoon")}</p>
      </div>
    </div>
  );
}
