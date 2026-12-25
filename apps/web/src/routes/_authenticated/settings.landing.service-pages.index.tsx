import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Layers } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { ServicePagesManager } from "@landing/presentation/service-pages-admin/ServicePagesManager";

export const Route = createFileRoute("/_authenticated/settings/landing/service-pages/")({ component: Page });

function Page() {
  const { t } = useI18n(); const { can } = useModuleAccess();
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-4 p-4 md:p-8">
      <ServicePagesManager heading={<h1 className="font-display text-xl font-bold text-foreground md:text-2xl"><Layers className="mr-2 inline h-6 w-6" />{t("landingServicePages")}</h1>} />
    </div>
  );
}
