import { useState } from "react";
import { Clock, Truck, ReceiptText, ChevronDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { serviceBadge, payBadge } from "@shared/portal/service-status";
import { ServiceEvidence } from "@shared/portal/ServiceEvidence";
import { ServiceReceipt } from "@shared/portal/ServiceReceipt";
import type { CustomerService } from "@shared/portal/service.types";

// Ticket colapsable: fila compacta (tipo+fecha+hora+dirección+estado+monto); al clic despliega
// vehículo+método+notas+evidencia+recibo (si está pagado). Capa visual, sin lógica nueva.
export function ServiceCard({ service }: { service: CustomerService }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const st = serviceBadge(service.status);
  const pay = payBadge(service.pendingCollection, service.paidViaStripe);
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full flex-col gap-0.5 text-left">
        <span className="flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">{service.serviceType || t("pService")}</span>
          <span className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{service.completedAt ? service.completedAt.slice(0, 10) : "—"}</span>
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition ${open ? "rotate-180" : ""}`} />
          </span>
        </span>
        {service.scheduledTime && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" />{service.scheduledTime.slice(0, 5)}</span>}
        {service.address && <span className="text-xs text-muted-foreground">{service.address}</span>}
        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded px-1.5 py-0.5 font-semibold ${st.cls}`}>{st.labelKey ? t(st.labelKey) : service.status}</span>
          {service.amount != null && <span className="font-semibold text-foreground">{formatCurrency(service.amount)}</span>}
        </span>
      </button>
      {open && (
        <div className="mt-2 border-t border-border pt-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {service.vehicle && <span className="inline-flex items-center gap-1"><Truck className="h-3 w-3" />{service.vehicle}</span>}
            <span className={`rounded px-1.5 py-0.5 font-semibold ${pay.cls}`}>{t(pay.labelKey)}</span>
            {service.paymentMethod && <span>{service.paymentMethod}</span>}
          </div>
          {service.notes && <p className="mt-1 text-sm text-foreground">{service.notes}</p>}
          <ServiceEvidence before={service.evidenceBefore} after={service.evidenceAfter} />
          {!service.pendingCollection && (
            <button type="button" onClick={() => setReceipt(true)}
              className="mt-2 inline-flex items-center gap-1 rounded-lg border border-border bg-transparent px-2.5 py-1 text-xs font-semibold text-foreground transition hover:bg-secondary">
              <ReceiptText className="h-3.5 w-3.5" />{t("svcViewReceipt")}
            </button>
          )}
        </div>
      )}
      {receipt && <ServiceReceipt service={service} onClose={() => setReceipt(false)} />}
    </div>
  );
}
