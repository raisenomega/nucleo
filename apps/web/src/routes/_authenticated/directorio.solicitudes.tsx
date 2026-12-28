// DIR-4a · Ruta tenant /directorio/solicitudes: "Mis solicitudes" y adjudicación.
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { TenantRequests } from "@directorio-public/presentation/TenantRequests";

export const Route = createFileRoute("/_authenticated/directorio/solicitudes")({
  component: TenantRequestsPage,
});

function TenantRequestsPage() {
  const { locale } = useI18n();
  return <TenantRequests lang={locale === "en" ? "en" : "es"} />;
}
