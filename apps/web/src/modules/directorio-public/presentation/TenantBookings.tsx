import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useTenantBookings } from "./useTenantBookings.hook";
import { ProAvatar } from "./ProAvatar";
import { TenantBookingModal } from "./TenantBookingModal";
import { TenantRescheduleModal } from "./TenantRescheduleModal";
import { DIR_APPT_COPY, statusLabel } from "@directorio-public/data/directorio-appointments.copy";
import { DIR_TENANT_COPY } from "@directorio-public/data/directorio-tenant.copy";
import type { DirLang } from "@directorio-public/data/copy";
import type { TenantBooking } from "@shared/directorio/directorio-tenant-bookings";

const fmt = (s: string) => { try { return new Date(s).toLocaleString(); } catch { return s; } };

// DIR-A3·R1 · Mis citas del tenant: fila con identidad del pro + clic → modal de detalle.
export function TenantBookings({ lang }: { lang: DirLang }) {
  const { rows, loading, reload } = useTenantBookings();
  const [sel, setSel] = useState<TenantBooking | null>(null);
  const [resched, setResched] = useState<TenantBooking | null>(null);
  const t = DIR_TENANT_COPY[lang];
  const ac = DIR_APPT_COPY[lang];
  if (loading) return <p className="py-8 text-center text-sm text-muted-foreground">{t.loading}</p>;
  if (rows.length === 0) return <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">{t.bookingsEmpty}</p>;
  return (
    <div className="rounded-lg border border-border">
      {rows.map((b) => (
        <button key={b.id} type="button" onClick={() => setSel(b)}
          className="flex w-full items-center gap-3 border-t border-border p-3 text-left text-sm first:border-0 hover:bg-secondary">
          <ProAvatar name={b.proName} src={b.proAvatar || undefined} />
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-foreground">{b.proName}</span>
            <span className="block text-xs text-muted-foreground">{fmt(b.startsAt)}{b.serviceName ? ` · ${b.serviceName}` : ""}</span>
          </span>
          <span className={`shrink-0 rounded px-2 py-0.5 text-xs ${b.status === "confirmada" ? "bg-green-500/10 text-green-700 ring-1 ring-green-600/40" : "border border-border text-foreground"}`}>{b.status === "confirmada" ? t.accepted : statusLabel(ac, b.status)}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      ))}
      {sel && <TenantBookingModal booking={sel} lang={lang} onClose={() => setSel(null)} onChanged={() => void reload()} onReschedule={() => { setResched(sel); setSel(null); }} />}
      {resched && <TenantRescheduleModal booking={resched} lang={lang} onClose={() => setResched(null)} onChanged={() => void reload()} />}
    </div>
  );
}
