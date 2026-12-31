import { useState } from "react";
import { FileText } from "lucide-react";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { createQuoteFromDeal } from "@shared/directorio/directorio.pro-billing.repository";
import type { DealDetail } from "@shared/directorio/deal.types";

// DIR-4f·R1 · Acción por-deal del PRO: emitir una cotización sembrada del deal (agreed_price/scope). Solo side="pro".
// La cotización queda en el panel "Facturación" del pro (motor pro-scoped). Oculto para el tenant.
const BTN = "inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50";
export function DealEmitir({ lang, side, deal }: { lang: RoomLang; side: "tenant" | "pro"; deal: DealDetail }) {
  const c = DIR_ROOM_COPY[lang];
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  if (side !== "pro") return null;
  const emit = async () => {
    setState("busy");
    const err = await createQuoteFromDeal(deal.id);
    setState(err ? "err" : "done");
  };
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.emitTitle}</h2>
      <div className="rounded-xl border border-border bg-card p-4">
        {state === "done"
          ? <p className="text-sm font-bold text-foreground">{c.emitDone}</p>
          : <button type="button" disabled={state === "busy"} onClick={() => void emit()} className={BTN}><FileText className="h-4 w-4" />{state === "busy" ? c.emitBusy : c.emit}</button>}
        {state === "err" && <p className="mt-2 text-sm text-destructive">{c.emitErr}</p>}
      </div>
    </section>
  );
}
