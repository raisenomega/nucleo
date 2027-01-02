import { useState } from "react";
import { CalendarClock, Video, X } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { ProAvatar } from "./ProAvatar";
import { BookingPayButton } from "./BookingPayButton";
import { cancelBooking, type TenantBooking } from "@shared/directorio/directorio-tenant-bookings";
import { DIR_APPT_COPY, statusLabel } from "@directorio-public/data/directorio-appointments.copy";
import { DIR_TENANT_COPY } from "@directorio-public/data/directorio-tenant.copy";
import type { DirLang } from "@directorio-public/data/copy";

const fmt = (s: string) => { try { return new Date(s).toLocaleString(); } catch { return s; } };
const DetailRow = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-3 border-t border-border py-2 text-sm first:border-0">
    <span className="text-muted-foreground">{k}</span><span className="text-right font-medium text-foreground">{v}</span>
  </div>
);

// DIR-A3·R1/R2a · Detalle de una cita que el tenant reservó + acción Cancelar (soft).
export function TenantBookingModal({ booking: b, lang, onClose, onChanged, onReschedule }: { booking: TenantBooking; lang: DirLang; onClose: () => void; onChanged: () => void; onReschedule: () => void }) {
  const t = DIR_TENANT_COPY[lang]; const ac = DIR_APPT_COPY[lang];
  const [confirming, setConfirming] = useState(false); const [busy, setBusy] = useState(false);
  const canCancel = b.status !== "cancelada" && b.status !== "completada";
  const accepted = b.status === "confirmada"; // el pro aceptó → verde + nota visible (D-Pay-2).
  const doCancel = async () => {
    setBusy(true); const e = await cancelBooking(b.id); setBusy(false);
    if (!e) { onChanged(); onClose(); }
  };
  return (
    <CenteredModal title={t.bookingDetail} onClose={onClose} closeLabel={t.close} widthClass="max-w-md">
      <div className="flex items-center gap-3">
        <ProAvatar name={b.proName} src={b.proAvatar || undefined} size="h-12 w-12" />
        <span className="min-w-0">
          <span className="block font-bold text-foreground">{b.proName}</span>
          <span className={`block text-xs font-bold ${accepted ? "text-green-700" : "text-muted-foreground"}`}>{accepted ? t.accepted : statusLabel(ac, b.status)}</span>
        </span>
      </div>
      <div className="mt-4">
        <DetailRow k={ac.fService} v={b.serviceName ?? ac.fServiceNone} />
        <DetailRow k={ac.fStart} v={fmt(b.startsAt)} />
        <DetailRow k={ac.fEnd} v={fmt(b.endsAt)} />
      </div>
      {accepted && b.proNote && (
        <div className="mt-4 rounded-md bg-green-500/10 p-3 ring-1 ring-green-600/40">
          <p className="text-xs font-bold text-green-700">{t.proNote}</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{b.proNote}</p>
        </div>
      )}
      {b.meetingLink && (
        <a href={b.meetingLink} target="_blank" rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90">
          <Video className="h-4 w-4" />{t.unirse}
        </a>
      )}
      {canCancel && (
        <div className="mt-4 border-t border-border pt-3">
          {confirming ? (
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1 text-xs text-muted-foreground">{t.cancelConfirm}</span>
              <button type="button" disabled={busy} onClick={() => void doCancel()} className="shrink-0 rounded-md bg-destructive px-3 py-1.5 text-xs font-bold text-destructive-foreground disabled:opacity-50">{busy ? t.cancelling : t.cancelBooking}</button>
              <button type="button" onClick={() => setConfirming(false)} className="shrink-0 rounded-md border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary">{t.keep}</button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {accepted && (b.reserveType === "deposit" || b.reserveType === "full") && b.reservePrice != null &&
                <BookingPayButton amount={b.reservePrice} label={t.pay} soon={t.paySoon} />}
              <button type="button" onClick={onReschedule} className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary"><CalendarClock className="h-3.5 w-3.5" />{t.reschedule}</button>
              <button type="button" onClick={() => setConfirming(true)} className="inline-flex items-center gap-1 rounded-md border border-destructive/40 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10"><X className="h-3.5 w-3.5" />{t.cancelBooking}</button>
            </div>
          )}
        </div>
      )}
    </CenteredModal>
  );
}
