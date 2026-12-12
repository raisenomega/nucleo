import { useState } from "react";
import { Clock, Truck, ReceiptText } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { serviceBadge, payBadge } from "@shared/portal/service-status";
import { ServiceEvidence } from "@shared/portal/ServiceEvidence";
import { ServiceReceipt } from "@shared/portal/ServiceReceipt";
import type { CustomerService } from "@shared/portal/service.types";

// Ticket del servicio de ruta: tipo + fecha/hora + estado honesto + cobro (Pagado/Por cobrar + método) +
// dirección + vehículo + notas + evidencia (clic → pantalla completa) + recibo (si está pagado).
export function ServiceCard({ service }: { service: CustomerService }) {
  const { t } = useI18n();
  const [receipt, setReceipt] = useState(false);
  const st = serviceBadge(service.status);
  const pay = payBadge(service.pendingCollection);
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-foreground">{service.serviceType || t("pService")}</span>
        <span className="text-xs text-muted-foreground">{service.completedAt ? service.completedAt.slice(0, 10) : "—"}</span>
      </div>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {service.scheduledTime && <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{service.scheduledTime.slice(0, 5)}</span>}
        {service.vehicle && <span className="inline-flex items-center gap-1"><Truck className="h-3 w-3" />{service.vehicle}</span>}
      </div>
      {service.address && <p className="mt-0.5 text-xs text-muted-foreground">{service.address}</p>}
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded px-1.5 py-0.5 font-semibold ${st.cls}`}>{st.labelKey ? t(st.labelKey) : service.status}</span>
        <span className={`rounded px-1.5 py-0.5 font-semibold ${pay.cls}`}>{t(pay.labelKey)}</span>
        {service.paymentMethod && <span className="text-muted-foreground">{service.paymentMethod}</span>}
        {service.amount != null && <span className="font-semibold text-foreground">{formatCurrency(service.amount)}</span>}
      </div>
      {service.notes && <p className="mt-1 text-sm text-foreground">{service.notes}</p>}
      <ServiceEvidence before={service.evidenceBefore} after={service.evidenceAfter} />
      {!service.pendingCollection && (
        <button type="button" onClick={() => setReceipt(true)}
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-border bg-transparent px-2.5 py-1 text-xs font-semibold text-foreground transition hover:bg-secondary">
          <ReceiptText className="h-3.5 w-3.5" />{t("svcViewReceipt")}
        </button>
      )}
      {receipt && <ServiceReceipt service={service} onClose={() => setReceipt(false)} />}
    </div>
  );
}
