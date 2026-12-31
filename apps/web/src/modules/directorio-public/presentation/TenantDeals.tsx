import { useState } from "react";
import { formatCurrency } from "@shared/lib/format";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { useMyDeals } from "@directorio-public/presentation/useMyDeals.hook";
import { DealRoomModal } from "@directorio-public/presentation/DealRoomModal";

// DIR-4b · Sección "Trabajos adjudicados" del tenant: lista deals → DIR-4e·R2.2 abre la sala en MODAL (no navega).
// embedded = sin heading/sección propia + estado vacío, para renderizar dentro del modal del grid del tenant.
const H = "mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground";
export function TenantDeals({ lang, embedded = false }: { lang: RoomLang; embedded?: boolean }) {
  const c = DIR_ROOM_COPY[lang];
  const { rows, loading } = useMyDeals();
  const [openId, setOpenId] = useState<string | null>(null);
  if (loading) return embedded ? <p className="text-sm text-muted-foreground">{c.loading}</p> : null;
  if (rows.length === 0) return embedded ? <p className="text-sm text-muted-foreground">{c.dealsEmpty}</p> : null;
  const list = (
    <ul className="space-y-2">
      {rows.map((d) => (
        <li key={d.id}>
          <button type="button" onClick={() => setOpenId(d.id)} className="flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-left transition hover:border-primary">
            <span className="min-w-0"><span className="block truncate font-bold text-foreground">{d.serviceType}</span><span className="block truncate text-sm text-muted-foreground">{d.professionalName}</span></span>
            <span className="flex shrink-0 items-center gap-2 text-sm"><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{c.stage[d.stage] ?? d.stage}</span><span className="font-bold text-foreground">{formatCurrency(d.agreedPrice)}</span></span>
          </button>
        </li>
      ))}
    </ul>
  );
  const modal = openId ? <DealRoomModal lang={lang} side="tenant" dealId={openId} onClose={() => setOpenId(null)} /> : null;
  if (embedded) return <>{list}{modal}</>;
  return <><section className="mt-8"><h2 className={H}>{c.deals}</h2>{list}</section>{modal}</>;
}
