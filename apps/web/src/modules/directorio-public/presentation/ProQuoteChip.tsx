import { useState } from "react";
import { FileText } from "lucide-react";
import { currentLang } from "@shared/seo/lang";
import { ProQuoteModal } from "./ProQuoteModal";
import { DealRoomModal } from "./DealRoomModal";
import { getProDealIdForProposal } from "@shared/directorio/directorio.pro-quote-get";
import { QUOTE_CHIP_COPY } from "@directorio-public/data/pro-quote-chip.copy";
import type { ProQuote } from "@shared/directorio/pro-billing.types";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// R6a/R6b · Chip ÚNICO de ciclo de vida en la fila: el texto muta por estado vivo de la cotización.
// null/draft/sent = abre el modal (crear o editar en sitio). accepted/converted = abre el Deal Room (convertir/ver factura).
// rejected = sello. El server bloquea la edición de accepted/converted con quote_locked.
const BTN = "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary";
const TAG = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-foreground";

export function ProQuoteChip({ proposalId, clientName, quote, c, onChanged }: {
  proposalId: string; clientName: string; quote: ProQuote | null; c: ProPortalCopy; onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [dealId, setDealId] = useState<string | null>(null);
  const lang = currentLang() === "en" ? "en" : "es";
  const cc = QUOTE_CHIP_COPY[lang];
  const st = quote?.status;
  const icon = <FileText className="h-3.5 w-3.5" />;
  if (st === "rejected") return <span className={TAG}>{icon}{cc.rejected}</span>;
  if (st === "accepted" || st === "converted") {
    const label = st === "accepted" ? cc.convert : cc.converted;
    return (
      <>
        <button type="button" onClick={() => void getProDealIdForProposal(proposalId).then(setDealId)} className={BTN}>{icon}{label}</button>
        {dealId && <DealRoomModal lang={lang} side="pro" dealId={dealId} onClose={() => { setDealId(null); onChanged(); }} />}
      </>
    );
  }
  const label = !quote ? c.quoteCreate : st === "draft" ? cc.send : quote.viewedAt ? cc.delivered : cc.sent;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={BTN}>{icon}{label}</button>
      {open && <ProQuoteModal proposalId={proposalId} clientName={clientName} quote={quote ?? undefined} c={c}
        onClose={() => setOpen(false)} onDone={() => { setOpen(false); onChanged(); }} />}
    </>
  );
}
