import { FileText } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePublicPdfBrand } from "@web-agent/public/usePublicPdfBrand";
import { quoteDoc } from "@quotes/presentation/pdf/quote-pdf";
import type { WebQuote } from "@web-agent/public/webAgentChat.api";
import type { Quote, QuoteStatus } from "@quotes/domain/quote.types";

// Botón "Ver cotización (PDF)" en la burbuja del agente (Fase E.2). Rinde el MISMO PDF de Cotizaciones
// (quoteDoc + SalesDocPdf) client-side en el browser del cliente → pestaña nueva. No sube a storage.
function toQuote(q: WebQuote): Quote {
  return {
    id: q.id, quoteNumber: q.quoteNumber, customerId: null, clientName: q.clientName,
    clientPhone: q.clientPhone, clientEmail: q.clientEmail, clientAddress: q.clientAddress,
    items: q.items, subtotal: q.subtotal, taxTotal: q.taxTotal, total: q.total,
    status: q.status as QuoteStatus, validUntil: q.validUntil, notes: q.notes, terms: q.terms,
    linkedLeadId: null, linkedInvoiceId: null, createdAt: q.createdAt,
    sentAt: null, sentChannels: [], updatedAt: null,
  };
}

export function QuoteDownloadButton({ quote }: { quote: WebQuote }) {
  const { t } = useI18n();
  const brand = usePublicPdfBrand();
  const { generating, exportPdf } = usePdfExport();
  return (
    <button type="button" disabled={generating} onClick={() => void exportPdf(() => quoteDoc(toQuote(quote), brand, t))}
      className="mt-1 flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold text-foreground disabled:opacity-50">
      <FileText className="h-3.5 w-3.5" />{t("webAgentChatViewQuote")}
    </button>
  );
}
