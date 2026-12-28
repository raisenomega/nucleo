// DIR-4a · Ruta tenant /directorio/solicitudes: "Mis solicitudes" y adjudicación.
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { TenantRequests } from "@directorio-public/presentation/TenantRequests";
import { TenantDeals } from "@directorio-public/presentation/TenantDeals";

export const Route = createFileRoute("/_authenticated/directorio/solicitudes")({
  component: TenantRequestsPage,
});

function TenantRequestsPage() {
  const { locale } = useI18n();
  const lang = locale === "en" ? "en" : "es";
  return (
    <>
      <TenantRequests lang={lang} />
      <div className="mx-auto w-full max-w-2xl px-4 md:px-8"><TenantDeals lang={lang} /></div>
    </>
  );
}
