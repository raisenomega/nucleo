import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { rescheduleBooking, type TenantBooking } from "@shared/directorio/directorio-tenant-bookings";
import { useTenantReschedule } from "./useTenantReschedule.hook";
import { DIR_TENANT_COPY } from "@directorio-public/data/directorio-tenant.copy";
import { DIR_BOOKING_COPY, bookingErr } from "@directorio-public/data/directorio-booking.copy";
import type { DirLang } from "@directorio-public/data/copy";

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const durMin = (b: TenantBooking) => Math.max(5, Math.round((Date.parse(b.endsAt) - Date.parse(b.startsAt)) / 60000));

// DIR-A3·R2b · Re-agendar: día + slots libres del pro → mueve la cita (re-chequeo server-side).
export function TenantRescheduleModal({ booking: b, lang, onClose, onChanged }: { booking: TenantBooking; lang: DirLang; onClose: () => void; onChanged: () => void }) {
  const t = DIR_TENANT_COPY[lang]; const bc = DIR_BOOKING_COPY[lang];
  const r = useTenantReschedule(b.proSlug, durMin(b));
  const [slot, setSlot] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null);
  const inp = "mt-1 w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground";
  const confirm = async () => {
    if (!slot) return;
    setBusy(true); setErr(null);
    const e = await rescheduleBooking(b.id, slot); setBusy(false);
    if (e) { setErr(bookingErr(bc, e)); return; }
    onChanged(); onClose();
  };
  return (
    <CenteredModal title={t.reschedule} icon={<CalendarClock className="h-4 w-4 text-primary" />} onClose={onClose} closeLabel={t.close} widthClass="max-w-xl">
      <label className="block text-xs text-muted-foreground">{bc.date}
        <input type="date" value={r.date} onChange={(e) => { r.setDate(e.target.value); setSlot(""); }} className={inp} />
      </label>
      <p className="mt-3 text-xs font-bold text-foreground">{bc.slots}</p>
      {r.slots.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">{bc.noSlots}</p> : (
        <div className="mt-2 flex flex-wrap gap-2">
          {r.slots.map((s) => (
            <button key={s} type="button" onClick={() => setSlot(s)}
              className={`rounded-md border px-3 py-1.5 text-xs font-bold ${slot === s ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground hover:bg-secondary"}`}>
              {hhmm(s)}
            </button>
          ))}
        </div>
      )}
      {err && <p className="mt-3 text-xs font-bold text-destructive">{err}</p>}
      <button type="button" disabled={busy || !slot} onClick={() => void confirm()}
        className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        {busy ? t.rescheduling : t.reschedule}
      </button>
    </CenteredModal>
  );
}
