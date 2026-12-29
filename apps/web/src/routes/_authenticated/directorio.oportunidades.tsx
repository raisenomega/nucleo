// DIR-6a · Ruta tenant /directorio/oportunidades: publicar + gestionar oportunidades (bolsa inversa).
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { TenantOpportunities } from "@directorio-public/presentation/TenantOpportunities";

export const Route = createFileRoute("/_authenticated/directorio/oportunidades")({ component: OpportunitiesPage });

function OpportunitiesPage() {
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "es";
  return <TenantOpportunities lang={lang} />;
}
