import { useState } from "react";
import { FileText } from "lucide-react";
import { ProQuoteModal } from "./ProQuoteModal";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-4f·R4b · Chip del PRO en la fila de la propuesta: "Crear cotización" abre el modal A1 reusado.
// Vive ANTES del deal. El cliente se precarga = negocio del tenant. Hermano de ProSendToRoomChip.
const CHIP = "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary";
export function ProQuoteChip({ proposalId, clientName, c }: { proposalId: string; clientName: string; c: ProPortalCopy }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={CHIP}>
        <FileText className="h-3.5 w-3.5" />{c.quoteCreate}
      </button>
      {open && <ProQuoteModal proposalId={proposalId} clientName={clientName} c={c} onClose={() => setOpen(false)} onDone={() => setOpen(false)} />}
    </>
  );
}
