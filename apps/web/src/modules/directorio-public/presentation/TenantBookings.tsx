import { Video } from "lucide-react";
import { useTenantBookings } from "./useTenantBookings.hook";
import { DIR_APPT_COPY, statusLabel } from "@directorio-public/data/directorio-appointments.copy";
import { DIR_TENANT_COPY } from "@directorio-public/data/directorio-tenant.copy";
import type { DirLang } from "@directorio-public/data/copy";

const fmt = (s: string) => { try { return new Date(s).toLocaleString(); } catch { return s; } };

// DIR-R37j · Lista de citas que el tenant agendó con un pro. Sellada (solo lectura) + "Unirse" (nunca "Iniciar").
export function TenantBookings({ lang }: { lang: DirLang }) {
  const { rows, loading } = useTenantBookings();
  const t = DIR_TENANT_COPY[lang];
  const ac = DIR_APPT_COPY[lang];
  if (loading) return <p className="py-8 text-center text-sm text-muted-foreground">{t.loading}</p>;
  if (rows.length === 0) return <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">{t.bookingsEmpty}</p>;
  return (
    <div className="rounded-lg border border-border">
      {rows.map((b) => (
        <div key={b.id} className="flex items-center gap-3 border-t border-border p-3 text-sm first:border-0">
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-foreground">{b.proName}</span>
            <span className="block text-xs text-muted-foreground">{fmt(b.startsAt)}{b.serviceName ? ` · ${b.serviceName}` : ""}</span>
          </span>
          <span className="shrink-0 rounded bg-secondary px-2 py-0.5 text-xs">{statusLabel(ac, b.status)}</span>
          {b.meetingLink && (
            <a href={b.meetingLink} target="_blank" rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90">
              <Video className="h-4 w-4" />{t.unirse}
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
