import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { TestimonialsManager } from "@landing/presentation/TestimonialsManager";

export const Route = createFileRoute("/_authenticated/settings/landing/testimonials")({ component: Page });

function Page() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  if (!can("settings", "edit")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-4 p-4 md:p-8">
      <TestimonialsManager heading={<h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("landing")} · {t("testimonials")}</h1>} />
    </div>
  );
}
