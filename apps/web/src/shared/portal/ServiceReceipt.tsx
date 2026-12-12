import { type ReactNode } from "react";
import { ReceiptText } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { CenteredModal } from "@shared/components/CenteredModal";
import { payBadge } from "@shared/portal/service-status";
import type { CustomerService } from "@shared/portal/service.types";

// Vista de recibo (comprobante) de un servicio de ruta: limpio, desde los datos existentes. Sin número formal ni PDF.
export function ServiceReceipt({ service, onClose }: { service: CustomerService; onClose: () => void }) {
  const { t } = useI18n();
  const pay = payBadge(service.pendingCollection);
  const row = (k: string, v: ReactNode) => (v ? (
    <div className="flex items-center justify-between gap-3 border-b border-border py-2 text-sm">
      <span className="text-muted-foreground">{k}</span><span className="text-right font-semibold text-foreground">{v}</span>
    </div>
  ) : null);
  return (
    <CenteredModal title={t("svcReceipt")} icon={<ReceiptText className="h-4 w-4" />} onClose={onClose} closeLabel={t("svcClose")}>
      <div className="space-y-1">
        {row(t("pService"), service.serviceType)}
        {row(t("svcDate"), service.completedAt ? service.completedAt.slice(0, 10) : service.scheduledTime.slice(0, 5))}
        {row(t("pAddress"), service.address)}
        {row(t("svcMethod"), service.paymentMethod)}
        {row(t("svcAmount"), service.amount != null ? formatCurrency(service.amount) : null)}
        {row(t("svcReceipt"), <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${pay.cls}`}>{t(pay.labelKey)}</span>)}
      </div>
    </CenteredModal>
  );
}
