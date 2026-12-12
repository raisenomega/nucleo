import { type ReactNode } from "react";
import { ReceiptText, FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { CenteredModal } from "@shared/components/CenteredModal";
import { payBadge } from "@shared/portal/service-status";
import { usePortal } from "@shared/portal/portal-context";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePublicPdfBrand } from "@web-agent/public/usePublicPdfBrand";
import { serviceReceiptDoc } from "@shared/portal/service-receipt-pdf";
import type { CustomerService } from "@shared/portal/service.types";

// Recibo (comprobante) de un servicio de ruta: limpio desde datos existentes + descarga del MISMO PDF del tenant.
export function ServiceReceipt({ service, onClose }: { service: CustomerService; onClose: () => void }) {
  const { t } = useI18n();
  const { customer } = usePortal();
  const brand = usePublicPdfBrand();
  const { generating, exportPdf } = usePdfExport();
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
      <button type="button" disabled={generating}
        onClick={() => void exportPdf(() => serviceReceiptDoc(service, customer.fullName, brand, t), `${t("docService")}.pdf`)}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50">
        <FileDown className="h-4 w-4" />{t("svcDownloadPdf")}
      </button>
    </CenteredModal>
  );
}
