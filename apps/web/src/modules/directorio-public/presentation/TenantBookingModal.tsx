import { Video } from "lucide-react";
import { CenteredModal } from "@shared/components/CenteredModal";
import { ProAvatar } from "./ProAvatar";
import { DIR_APPT_COPY, statusLabel } from "@directorio-public/data/directorio-appointments.copy";
import { DIR_TENANT_COPY } from "@directorio-public/data/directorio-tenant.copy";
import type { DirLang } from "@directorio-public/data/copy";
import type { TenantBooking } from "@shared/directorio/directorio-tenant-bookings";

const fmt = (s: string) => { try { return new Date(s).toLocaleString(); } catch { return s; } };
const DetailRow = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-3 border-t border-border py-2 text-sm first:border-0">
    <span className="text-muted-foreground">{k}</span><span className="text-right font-medium text-foreground">{v}</span>
  </div>
);

// DIR-A3·R1 · Modal de detalle (solo lectura) de una cita que el tenant reservó con un pro.
export function TenantBookingModal({ booking: b, lang, onClose }: { booking: TenantBooking; lang: DirLang; onClose: () => void }) {
  const t = DIR_TENANT_COPY[lang]; const ac = DIR_APPT_COPY[lang];
  return (
    <CenteredModal title={t.bookingDetail} onClose={onClose} closeLabel={t.close} widthClass="max-w-md">
      <div className="flex items-center gap-3">
        <ProAvatar name={b.proName} src={b.proAvatar || undefined} size="h-12 w-12" />
        <span className="min-w-0">
          <span className="block font-bold text-foreground">{b.proName}</span>
          <span className="block text-xs text-muted-foreground">{statusLabel(ac, b.status)}</span>
        </span>
      </div>
      <div className="mt-4">
        <DetailRow k={ac.fService} v={b.serviceName ?? ac.fServiceNone} />
        <DetailRow k={ac.fStart} v={fmt(b.startsAt)} />
        <DetailRow k={ac.fEnd} v={fmt(b.endsAt)} />
      </div>
      {b.meetingLink && (
        <a href={b.meetingLink} target="_blank" rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90">
          <Video className="h-4 w-4" />{t.unirse}
        </a>
      )}
    </CenteredModal>
  );
}
