import { useState } from "react";
import { Trash2 } from "lucide-react";
import { RESERVE_TYPES, type ProService, type ReserveType } from "@shared/directorio/directorio-services";
import type { DirAgendaCopy } from "@directorio-public/data/directorio-agenda.copy";

// DIR-R37b · Una fila de servicio reservable: duración + tipo de reserva + precio (depósito), con borrar.
export function ProServiceRow({ svc, c, onUpdate, onDelete }: {
  svc: ProService; c: DirAgendaCopy;
  onUpdate: (durationMinutes: number, reserveType: ReserveType, reservePrice: number | null) => void;
  onDelete: () => void;
}) {
  const [dur, setDur] = useState(svc.durationMinutes);
  const [type, setType] = useState<ReserveType>(svc.reserveType);
  const [price, setPrice] = useState<number | null>(svc.reservePrice);
  const push = (d: number, t: ReserveType, p: number | null) => { setDur(d); setType(t); setPrice(p); onUpdate(d, t, p); };
  const fld = "rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground";
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border py-2">
      <span className="flex-1 min-w-32 text-sm font-medium text-foreground">{svc.name}</span>
      <input type="number" min={5} step={5} value={dur} aria-label={c.svcDuration}
        onChange={(e) => push(Number(e.target.value), type, price)} className={`w-20 ${fld}`} />
      <select value={type} aria-label={c.svcType} onChange={(e) => push(dur, e.target.value as ReserveType, price)} className={fld}>
        {RESERVE_TYPES.map((v) => <option key={v} value={v}>{c.reserve[v]}</option>)}
      </select>
      {type === "deposit" && (
        <input type="number" min={0} value={price ?? ""} aria-label={c.svcPrice} placeholder="$"
          onChange={(e) => push(dur, "deposit", e.target.value ? Number(e.target.value) : null)} className={`w-24 ${fld}`} />
      )}
      <button type="button" onClick={onDelete} aria-label={c.blkDelete} className="text-muted-foreground hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}
