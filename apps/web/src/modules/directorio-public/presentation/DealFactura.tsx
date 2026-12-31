import { useState } from "react";
import { Receipt } from "lucide-react";
import { createInvoiceFromDeal } from "@shared/directorio/directorio.pro-billing.repository";
import type { DirRoomCopy } from "@directorio-public/data/directorio-room.copy";

// DIR-4f·R3 · Botón del PRO dentro de la sala: crea la factura desde el deal (convierte la cotización aceptada si existe).
// Nace draft; aparece en el panel Facturación. Solo lado pro; vive antes del cierre.
const BTN = "inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-foreground hover:bg-secondary disabled:opacity-50";
export function DealFactura({ dealId, c }: { dealId: string; c: DirRoomCopy }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const emit = async () => {
    setState("busy");
    const err = await createInvoiceFromDeal(dealId);
    setState(err ? "err" : "done");
  };
  if (state === "done") return <p className="mt-6 text-sm font-bold text-primary">{c.factura.done}</p>;
  return (
    <div className="mt-6">
      <button type="button" disabled={state === "busy"} onClick={() => void emit()} className={BTN}>
        <Receipt className="h-4 w-4" />{state === "busy" ? c.factura.busy : c.factura.emit}
      </button>
      {state === "err" && <span className="ml-2 text-sm font-bold text-destructive">{c.factura.err}</span>}
    </div>
  );
}
