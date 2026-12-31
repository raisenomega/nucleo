import { useState } from "react";
import { CalendarCheck } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { bookAppointment } from "@shared/directorio/directorio-booking";
import { DIR_BOOKING_COPY, bookingErr } from "@directorio-public/data/directorio-booking.copy";
import { useProBooking } from "./useProBooking.hook";
import { DirMeetingLink } from "./DirMeetingLink";
import type { DirLang } from "@directorio-public/data/copy";

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// DIR-R37d · Modal de reserva directa (Calendly): servicio + día + slots libres + contacto → reserva en la agenda del pro.
export function BookingModal({ lang, slug, onClose }: { lang: DirLang; slug: string; onClose: () => void }) {
  const c = DIR_BOOKING_COPY[lang];
  const b = useProBooking(slug);
  const [slot, setSlot] = useState(""); const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(""); const [notes, setNotes] = useState(""); const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null); const [done, setDone] = useState(false);
  const inp = "mt-1 w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground";
  const onConfirm = async () => {
    if (!name.trim()) { setErr(c.errName); return; }
    setBusy(true); setErr(null);
    const e = await bookAppointment(slug, b.serviceId, slot, name.trim(), phone, email, notes, link);
    setBusy(false);
    if (e) { setErr(bookingErr(c, e)); return; }
    setDone(true);
  };
  return (
    <CenteredModal title={c.title} icon={<CalendarCheck className="h-4 w-4 text-primary" />} onClose={onClose} closeLabel={c.close} widthClass="max-w-xl">
      {done ? <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-700">{c.done}</p>
        : !b.config || b.config.services.length === 0 ? <p className="text-sm text-muted-foreground">{c.noServices}</p> : (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs text-muted-foreground">{c.service}
              <select value={b.serviceId} onChange={(e) => { b.setServiceId(e.target.value); setSlot(""); }} className={inp}>
                {b.config.services.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.durationMinutes} min)</option>)}
              </select>
            </label>
            <label className="block text-xs text-muted-foreground">{c.date}
              <input type="date" value={b.date} onChange={(e) => { b.setDate(e.target.value); setSlot(""); }} className={inp} />
            </label>
          </div>
          <p className="text-xs font-bold text-foreground">{c.slots}</p>
          {b.slots.length === 0 ? <p className="text-sm text-muted-foreground">{c.noSlots}</p> : (
            <div className="flex flex-wrap gap-2">
              {b.slots.map((s) => (
                <button key={s} type="button" onClick={() => setSlot(s)}
                  className={`rounded-lg px-3 py-1.5 text-sm ${slot === s ? "bg-primary text-primary-foreground" : "border border-border text-foreground hover:bg-secondary"}`}>{hhmm(s)}</button>
              ))}
            </div>
          )}
          {slot && (
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={name} placeholder={c.name} onChange={(e) => setName(e.target.value)} className={inp} />
              <input value={phone} placeholder={c.phone} onChange={(e) => setPhone(e.target.value)} className={inp} />
              <input value={email} placeholder={c.email} onChange={(e) => setEmail(e.target.value)} className={inp} />
              <input value={notes} placeholder={c.notes} onChange={(e) => setNotes(e.target.value)} className={inp} />
              <div className="sm:col-span-2"><DirMeetingLink value={link} onChange={setLink} label={c.link} genLabel={c.gen} /></div>
              <div className="sm:col-span-2">
                {err && <p className="mb-2 text-xs font-medium text-red-600">{err}</p>}
                <button type="button" onClick={onConfirm} disabled={busy}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60">{busy ? c.booking : c.confirm}</button>
              </div>
            </div>
          )}
        </div>
      )}
    </CenteredModal>
  );
}
