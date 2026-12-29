import { formatCurrency } from "@shared/lib/format";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { DealClose } from "@directorio-public/presentation/DealClose";
import { DealMilestones } from "@directorio-public/presentation/DealMilestones";
import { DealMessages } from "@directorio-public/presentation/DealMessages";
import type { DealDetail } from "@shared/directorio/deal.types";

// DIR-4b · Vista de la sala de trabajo, compartida por ambos lados. side define a qué contraparte mostrar.
// Dentro: entrega/cierre + reseña (4f), hitos (4d), mensajería (4c). onChanged refresca el deal tras cerrar.
const ROW = "flex justify-between gap-3 border-b border-border py-2 text-sm";
export function DealRoom({ lang, side, deal, onChanged }: { lang: RoomLang; side: "tenant" | "pro"; deal: DealDetail; onChanged: () => void }) {
  const c = DIR_ROOM_COPY[lang];
  const counterpart = side === "pro" ? deal.tenantName : deal.professionalName;
  const counterpartLabel = side === "pro" ? c.counterpartPro : c.counterpartTenant;
  return (
    <div className="mx-auto w-full max-w-2xl p-4 md:p-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-foreground">{deal.serviceType}</h1>
        <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-foreground">{c.stage[deal.stage] ?? deal.stage}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{deal.detail}</p>
      <div className="mt-6 rounded-xl border border-border bg-card p-4">
        <div className={ROW}><span className="text-muted-foreground">{counterpartLabel}</span><span className="font-bold text-foreground">{counterpart}</span></div>
        <div className={ROW}><span className="text-muted-foreground">{c.scope}</span><span className="max-w-[60%] text-right text-foreground">{deal.scope}</span></div>
        <div className={ROW}><span className="text-muted-foreground">{c.agreedPrice}</span><span className="font-bold text-foreground">{formatCurrency(deal.agreedPrice)}</span></div>
        {deal.estimatedDays != null && (
          <div className="flex justify-between gap-3 py-2 text-sm"><span className="text-muted-foreground">{c.estDays}</span><span className="text-foreground">{deal.estimatedDays} {c.days}</span></div>
        )}
      </div>
      <DealClose lang={lang} side={side} stage={deal.stage} dealId={deal.id} onChanged={onChanged} />
      <DealMilestones lang={lang} dealId={deal.id} />
      <DealMessages lang={lang} dealId={deal.id} counterpart={counterpart} />
    </div>
  );
}
