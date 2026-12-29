import { CheckCircle2, Clock } from "lucide-react";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { useDealClose } from "@directorio-public/presentation/useDealClose.hook";
import { DealReview } from "@directorio-public/presentation/DealReview";

// DIR-4f · Entrega/cierre del deal: el pro marca entregado, el tenant confirma y cierra, luego la reseña.
const BTN = "inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50";
const WAIT = "flex items-center gap-2 text-sm text-muted-foreground";
export function DealClose({ lang, side, stage, dealId, onChanged }: { lang: RoomLang; side: "tenant" | "pro"; stage: string; dealId: string; onChanged: () => void }) {
  const c = DIR_ROOM_COPY[lang].close;
  const { review, busy, deliver, confirm, submitReview } = useDealClose(dealId, onChanged);
  const canDeliver = side === "pro" && (stage === "awarded" || stage === "in_progress");
  const canConfirm = side === "tenant" && stage === "delivered";
  const inProgress = stage === "awarded" || stage === "in_progress";
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.title}</h2>
      <div className="rounded-xl border border-border bg-card p-4">
        {canDeliver && <button type="button" disabled={busy} onClick={() => void deliver()} className={BTN}><CheckCircle2 className="h-4 w-4" />{c.markDelivered}</button>}
        {canConfirm && <button type="button" disabled={busy} onClick={() => void confirm()} className={BTN}><CheckCircle2 className="h-4 w-4" />{c.confirmClose}</button>}
        {side === "pro" && stage === "delivered" && <p className={WAIT}><Clock className="h-4 w-4" />{c.waitingClient}</p>}
        {side === "tenant" && inProgress && <p className={WAIT}><Clock className="h-4 w-4" />{c.waitingPro}</p>}
        {stage === "completed" && <DealReview lang={lang} side={side} review={review} busy={busy} onSubmit={submitReview} />}
      </div>
    </section>
  );
}
