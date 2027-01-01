import { FileText } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useToast } from "@shared/providers/toast-context";
import { QuoteForm } from "@quotes/presentation/QuoteForm";
import { EditStyleButton } from "./EditStyleButton";
import { saveProQuote } from "@shared/directorio/directorio.pro-billing.repository";
import type { ProQuote } from "@shared/directorio/pro-billing.types";
import type { Quote, QuoteInput, QuoteResult } from "@quotes/domain/quote.types";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-4f·R4b/R6a · Modal del pro: reusa QuoteForm (A1). Sin `quote` = crear (borrador/enviar);
// con `quote` = editar en sitio (precarga + "Guardar cambios" reenvía). El server bloquea accepted/converted.
const toFormQuote = (q: ProQuote): Quote => ({
  id: q.id, quoteNumber: q.quoteNumber, customerId: null, clientName: q.clientName, clientPhone: q.clientPhone,
  clientEmail: q.clientEmail, clientAddress: q.clientAddress, items: [...q.items], subtotal: q.subtotal ?? 0,
  taxTotal: q.taxTotal ?? 0, total: q.total ?? 0, status: q.status, validUntil: q.validUntil, notes: q.notes,
  terms: q.terms, linkedLeadId: null, linkedInvoiceId: null, createdAt: q.createdAt, sentAt: null, sentChannels: [], updatedAt: null,
});

export function ProQuoteModal({ proposalId, clientName, quote, c, onClose, onDone }: {
  proposalId: string; clientName: string; quote?: ProQuote; c: ProPortalCopy; onClose: () => void; onDone: () => void;
}) {
  const toast = useToast();
  const submit = async (d: QuoteInput): Promise<QuoteResult> => {
    const status = quote ? "sent" : d.status === "draft" ? "draft" : "sent"; // editar = reenviar; crear = según botón
    const err = await saveProQuote(proposalId, {
      clientName: d.clientName, clientPhone: d.clientPhone, clientEmail: d.clientEmail, clientAddress: d.clientAddress,
      scope: "", items: d.items, subtotal: d.subtotal, taxTotal: d.taxTotal, total: d.total,
      notes: d.notes, terms: d.terms, validUntil: d.validUntil,
    }, status);
    if (err) return { ok: false, error: err };
    toast.success(status === "draft" ? c.quoteDraftSaved : c.quoteSentOk);
    onDone();
    return { ok: true };
  };
  return (
    <CenteredModal title={c.quoteCreate} icon={<FileText className="h-4 w-4" />} onClose={onClose} closeLabel={c.close}>
      <QuoteForm initial={quote ? toFormQuote(quote) : undefined} hideMasters prefill={{ clientName }} onSubmit={submit} onCancel={onClose} extraAction={<EditStyleButton />} />
    </CenteredModal>
  );
}
