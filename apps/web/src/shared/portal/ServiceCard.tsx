import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { serviceBadge } from "@shared/portal/service-status";
import { ServiceEvidence } from "@shared/portal/ServiceEvidence";
import type { CustomerService } from "@shared/portal/service.types";

// Ticket del servicio de ruta: tipo + fecha/hora + estado honesto + dirección + monto cobrado + notas + evidencia.
export function ServiceCard({ service }: { service: CustomerService }) {
  const { t } = useI18n();
  const b = serviceBadge(service.status);
  const when = service.completedAt ? service.completedAt.slice(0, 10) : service.scheduledTime ? service.scheduledTime.slice(0, 5) : "—";
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-foreground">{service.serviceType || t("pService")}</span>
        <span className="text-xs text-muted-foreground">{when}</span>
      </div>
      {service.address && <p className="text-xs text-muted-foreground">{service.address}</p>}
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded px-1.5 py-0.5 font-semibold ${b.cls}`}>{b.labelKey ? t(b.labelKey) : service.status}</span>
        {service.amount != null && <span className="font-semibold text-foreground">{t("svcCharged")}: {formatCurrency(service.amount)}</span>}
      </div>
      {service.notes && <p className="mt-1 text-sm text-foreground">{service.notes}</p>}
      <ServiceEvidence before={service.evidenceBefore} after={service.evidenceAfter} />
    </div>
  );
}
