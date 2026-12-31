import { FileText } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useToast } from "@shared/providers/toast-context";
import { QuoteForm } from "@quotes/presentation/QuoteForm";
import { EditStyleButton } from "./EditStyleButton";
import { saveProQuote } from "@shared/directorio/directorio.pro-billing.repository";
import type { QuoteInput, QuoteResult } from "@quotes/domain/quote.types";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-4f·R4b · Modal del pro: reusa QuoteForm (A1) con maestros ocultos y cliente precargado = negocio del tenant.
// Mapea QuoteInput → saveProQuote (borrador / enviar). QuoteForm cierra vía onCancel al terminar OK.
export function ProQuoteModal({ proposalId, clientName, c, onClose, onDone }: {
  proposalId: string; clientName: string; c: ProPortalCopy; onClose: () => void; onDone: () => void;
}) {
  const toast = useToast();
  const submit = async (d: QuoteInput): Promise<QuoteResult> => {
    const draft = d.status === "draft";
    const err = await saveProQuote(proposalId, {
      clientName: d.clientName, clientPhone: d.clientPhone, clientEmail: d.clientEmail, clientAddress: d.clientAddress,
      scope: "", items: d.items, subtotal: d.subtotal, taxTotal: d.taxTotal, total: d.total,
      notes: d.notes, terms: d.terms, validUntil: d.validUntil,
    }, draft ? "draft" : "sent");
    if (err) return { ok: false, error: err };
    toast.success(draft ? c.quoteDraftSaved : c.quoteSentOk);
    onDone();
    return { ok: true };
  };
  return (
    <CenteredModal title={c.quoteCreate} icon={<FileText className="h-4 w-4" />} onClose={onClose} closeLabel={c.close}>
      <QuoteForm hideMasters prefill={{ clientName }} onSubmit={submit} onCancel={onClose} extraAction={<EditStyleButton />} />
    </CenteredModal>
  );
}
