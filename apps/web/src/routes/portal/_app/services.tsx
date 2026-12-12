import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { usePortal } from "@shared/portal/portal-context";
import { useCustomerServices } from "@shared/portal/useCustomerServices.hook";
import { ServiceCard } from "@shared/portal/ServiceCard";
import { Pagination } from "@shared/components/Pagination";

export const Route = createFileRoute("/portal/_app/services")({ component: PortalServices });

const PAGE_SIZE = 6;
// Historial de servicios (route_stops por teléfono). Paginado de 6 por pantalla.
function PortalServices() {
  const { t } = useI18n();
  const { customer } = usePortal();
  const s = useCustomerServices(customer.tenantId);
  const [page, setPage] = useState(1);
  const shown = s.services.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navServices")}</h1>
      <p className="text-xs text-muted-foreground">{t("pServicesNote")}</p>
      {s.services.length === 0 && <p className="text-sm text-muted-foreground">{t("pNoServices")}</p>}
      {shown.map((sv) => <ServiceCard key={sv.id} service={sv} />)}
      <Pagination total={s.services.length} page={page} pageSize={PAGE_SIZE} onPageChange={setPage} />
    </div>
  );
}
