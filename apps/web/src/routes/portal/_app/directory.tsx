import { createFileRoute } from "@tanstack/react-router";
import { BookUser, ArrowUpRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { DIRECTORIO_URL } from "@shared/directorio/directorio.constants";

export const Route = createFileRoute("/portal/_app/directory")({ component: PortalDirectory });

// Directorio: invita al cliente al ecosistema (directorio.nucleoraisen.com) para encontrar/contratar o enlistarse como profesional.
function PortalDirectory() {
  const { t } = useI18n();
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navDirectory")}</h1>
      <div className="flex flex-col items-center gap-4 rounded-lg border border-border bg-card p-10 text-center">
        <BookUser className="h-10 w-10 text-primary" />
        <p className="max-w-sm text-sm text-muted-foreground">{t("pDirJoinHint")}</p>
        <a href={DIRECTORIO_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-bold text-primary-foreground">
          {t("pDirJoin")}<ArrowUpRight className="h-5 w-5" />
        </a>
      </div>
    </div>
  );
}
