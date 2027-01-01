import { useState } from "react";
import { FileText } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { ProQuoteModal } from "./ProQuoteModal";
import { QUOTE_CHIP_COPY } from "@directorio-public/data/pro-quote-chip.copy";
import type { ProQuote } from "@shared/directorio/pro-billing.types";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// R6a · Chip ÚNICO de ciclo de vida en la fila de la propuesta: el texto muta por estado de la cotización.
// null/draft/sent = accionable (abre el modal: crear o editar en sitio). accepted/rejected/converted = sello (no editable).
const BTN = "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary";
const TAG = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-foreground";

export function ProQuoteChip({ proposalId, clientName, quote, c, onChanged }: {
  proposalId: string; clientName: string; quote: ProQuote | null; c: ProPortalCopy; onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const cc = QUOTE_CHIP_COPY[currentLang() === "en" ? "en" : "es"];
  const st = quote?.status;
  const editable = !quote || st === "draft" || st === "sent";
  const label = !quote ? c.quoteCreate
    : st === "draft" ? cc.send
    : st === "sent" ? (quote.viewedAt ? cc.delivered : cc.sent)
    : st === "accepted" ? cc.accepted
    : st === "rejected" ? cc.rejected
    : cc.converted;
  if (!editable) return <span className={TAG}><FileText className="h-3.5 w-3.5" />{label}</span>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={BTN}>
        <FileText className="h-3.5 w-3.5" />{label}
      </button>
      {open && <ProQuoteModal proposalId={proposalId} clientName={clientName} quote={quote ?? undefined} c={c}
        onClose={() => setOpen(false)} onDone={() => { setOpen(false); onChanged(); }} />}
    </>
  );
}
