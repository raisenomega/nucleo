import { useState } from "react";
import { X, Video, ExternalLink } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import type { Appointment, AppointmentStatus } from "@agenda/domain/appointment.types";

// Modal de detalle de una cita YA creada: info + Entrar a la reunión / Ver en agenda + acciones de estado
// (Reagendar/Completado/No atendió/Cancelar) con nota/motivo → Guardar aplica el cambio y notifica.
export function AppointmentDetailModal({ a, onApply, onAgenda, onClose }: {
  a: Appointment; onAgenda: () => void; onClose: () => void;
  onApply: (a: Appointment, patch: { status?: AppointmentStatus; note?: string; startsAt?: string }) => Promise<void>;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [mode, setMode] = useState(""); const [note, setNote] = useState(""); const [when, setWhen] = useState(""); const [busy, setBusy] = useState(false);
  const bs = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold text-foreground hover:bg-background";
  const actions: [string, string][] = [[es ? "Reagendar" : "Reschedule", "reagendar"], [es ? "Completado" : "Completed", "completada"], [es ? "No atendió" : "No-show", "no-show"], [es ? "Cancelar" : "Cancel", "cancelada"]];
  const apply = async () => { setBusy(true); await onApply(a, mode === "reagendar" ? { note, startsAt: when } : { status: mode as AppointmentStatus, note }); setBusy(false); onClose(); };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-xl">
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><p className="truncate font-display text-lg font-bold text-foreground">{a.title}</p><p className="truncate text-xs text-muted-foreground">{new Date(a.startsAt).toLocaleString()}{a.leadName ? ` · ${a.leadName}` : ""} · {a.status}</p></div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-6 w-6" /></button>
        </div>
        {a.notes && <p className="whitespace-pre-wrap rounded-lg bg-secondary/50 p-2 text-sm text-muted-foreground">{a.notes}</p>}
        <div className="flex flex-wrap gap-2">
          {a.meetingLink && <a href={a.meetingLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"><Video className="h-4 w-4" />{es ? "Entrar a reunión" : "Join meeting"}</a>}
          <button type="button" onClick={onAgenda} className={bs}><ExternalLink className="h-4 w-4" />{es ? "Ver en agenda" : "In agenda"}</button>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-border pt-3">
          {actions.map(([lab, st]) => <button key={st} type="button" onClick={() => setMode(mode === st ? "" : st)} className={`${bs} ${mode === st ? "ring-1 ring-primary" : ""}`}>{lab}</button>)}
        </div>
        {mode && (
          <div className="space-y-2 rounded-lg bg-secondary/50 p-2">
            {mode === "reagendar" && <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="w-full rounded border border-border bg-background p-2 text-sm" />}
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={es ? "Nota o motivo…" : "Note or reason…"} className="w-full rounded border border-border bg-background p-2 text-sm" />
            <button type="button" disabled={busy || (mode === "reagendar" && !when)} onClick={() => void apply()} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (es ? "Guardar" : "Save")}</button>
          </div>
        )}
      </div>
    </ScreenModal>
  );
}
