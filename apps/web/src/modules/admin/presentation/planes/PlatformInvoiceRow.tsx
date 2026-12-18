import { Download } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { PlatformInvoicePayButton } from "./PlatformInvoicePayButton";
import type { SavedCard } from "@shared/portal/payment-methods.repository";
import type { PlatformInvoice } from "@admin/infrastructure/supabase-platform-pay.repository";

// Fila de factura del plan (Stripe): número + fecha + total + estado + PDF + pagar. Espejo de InvoiceCard.
export function PlatformInvoiceRow({ invoice, card, onPaid }: { invoice: PlatformInvoice; card: SavedCard | null; onPaid: () => void }) {
  const { t } = useI18n();
  const date = invoice.created ? new Date(invoice.created * 1000).toISOString().slice(0, 10) : "";
  const paid = invoice.status === "paid";
  const payable = invoice.status === "open" && invoice.amountDue > 0;
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between">
        <span>
          <span className="font-bold text-foreground">{invoice.number || "—"}</span>
          <span className="block text-xs text-muted-foreground">{date}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="font-semibold text-foreground">{formatCurrency(invoice.total)}</span>
          <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${paid ? "bg-green-500/10 text-green-600" : "bg-blue-500/10 text-blue-600"}`}>{t(paid ? "pPaid" : "pPending")}</span>
          {invoice.pdfUrl ? <a href={invoice.pdfUrl} target="_blank" rel="noopener noreferrer" aria-label={t("downloadPdf")} className="text-primary"><Download className="h-4 w-4" /></a>
            : <span title={t("pPdfUnavailable")} className="text-muted-foreground opacity-40"><Download className="h-4 w-4" /></span>}
        </span>
      </div>
      {payable ? <div className="mt-2 flex justify-end"><PlatformInvoicePayButton invoiceId={invoice.id} card={card} onPaid={onPaid} /></div> : null}
    </div>
  );
}
