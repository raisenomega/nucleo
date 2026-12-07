import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";

export const Route = createFileRoute("/_authenticated/company-values")({ component: CompanyValues });

// Página "Valores de la empresa" — EN BLANCO por ahora (ruta propia reservada; contenido pendiente).
function CompanyValues() {
  const { t } = useI18n();
  return (
    <div className="p-4 md:p-8">
      <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("companyValues")}<span className="text-amber-500">.</span></h1>
    </div>
  );
}
