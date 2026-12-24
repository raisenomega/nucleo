import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { CategoriesManager } from "@landing/presentation/CategoriesManager";

export const Route = createFileRoute("/_authenticated/settings/landing/categories")({ component: Page });

function Page() {
  const { t } = useI18n(); const { can } = useModuleAccess();
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-4 p-4 md:p-8">
      <CategoriesManager heading={<h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("landing")} · {t("landingCategories")}</h1>} />
    </div>
  );
}
