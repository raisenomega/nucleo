import { useState } from "react";
import { FileText } from "lucide-react";
import { createQuoteFromProposal } from "@shared/directorio/directorio.pro-billing.repository";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-4f·R2 · Chip del PRO en la fila de la propuesta: crea+envía una cotización (sembrada de la propuesta).
// Vive ANTES del deal. Si el cliente la acepta, se crea el deal automático. Hermano de ProSendToRoomChip.
const CHIP = "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50";
export function ProQuoteChip({ proposalId, c }: { proposalId: string; c: ProPortalCopy }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const emit = async () => {
    setState("busy");
    const err = await createQuoteFromProposal(proposalId);
    setState(err ? "err" : "done");
  };
  if (state === "done") return <span className="text-xs font-bold text-primary">{c.quoteDone}</span>;
  return (
    <>
      <button type="button" disabled={state === "busy"} onClick={() => void emit()} className={CHIP}>
        <FileText className="h-3.5 w-3.5" />{state === "busy" ? c.quoteBusy : c.quoteSend}
      </button>
      {state === "err" && <span className="text-xs font-bold text-destructive">{c.quoteErr}</span>}
    </>
  );
}
