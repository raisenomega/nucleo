import type { ReactNode } from "react";
import type { ProService } from "@shared/directorio/directorio-services";
import { APPOINTMENT_STATUSES, type ProAppointmentInput } from "@shared/directorio/directorio-appointments";
import { statusLabel, type DirApptCopy } from "@directorio-public/data/directorio-appointments.copy";
import { DirMeetingLink } from "./DirMeetingLink";

const toInput = (iso: string) => { if (!iso) return ""; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const fromInput = (v: string) => (v ? new Date(v).toISOString() : "");

// DIR-R37c · Campos del modal Nueva Cita (presentacional). El cálculo de fin por duración vive en onStart/onService.
// DIR-R37i · readOnly sella los campos (cita reservada por el cliente): el pro solo mira + inicia la reunión.
export function ProAppointmentFields({ form, set, services, c, onStart, onService, readOnly, acceptMode }: {
  form: ProAppointmentInput; set: (p: Partial<ProAppointmentInput>) => void; services: ProService[]; c: DirApptCopy;
  onStart: (iso: string) => void; onService: (id: string | null) => void; readOnly?: boolean; acceptMode?: boolean;
}) {
  const ro = readOnly ?? false;
  const roSN = ro && !acceptMode; // estado + notas quedan editables en acceptMode (cita sellada: el pro solo acepta/nota).
  const inp = "mt-1 w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-70";
  const L = (label: string, node: ReactNode) => <label className="block text-xs text-muted-foreground">{label}{node}</label>;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {L(c.fTitle, <input value={form.title} onChange={(e) => set({ title: e.target.value })} disabled={ro} className={inp} />)}
      {L(c.fService, (
        <select value={form.serviceId ?? ""} onChange={(e) => onService(e.target.value || null)} disabled={ro} className={inp}>
          <option value="">{c.fServiceNone}</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.durationMinutes} min)</option>)}
        </select>
      ))}
      {L(c.fStart, <input type="datetime-local" value={toInput(form.startsAt)} onChange={(e) => onStart(fromInput(e.target.value))} disabled={ro} className={inp} />)}
      {L(c.fEnd, <input type="datetime-local" value={toInput(form.endsAt)} onChange={(e) => set({ endsAt: fromInput(e.target.value) })} disabled={ro} className={inp} />)}
      {L(c.fClient, <input value={form.clientName} onChange={(e) => set({ clientName: e.target.value })} disabled={ro} className={inp} />)}
      {L(c.fPhone, <input value={form.clientPhone} onChange={(e) => set({ clientPhone: e.target.value })} disabled={ro} className={inp} />)}
      {L(c.fEmail, <input value={form.clientEmail} onChange={(e) => set({ clientEmail: e.target.value })} disabled={ro} className={inp} />)}
      {L(c.fStatus, (
        <select value={form.status} onChange={(e) => set({ status: e.target.value as ProAppointmentInput["status"] })} disabled={roSN} className={inp}>
          {APPOINTMENT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(c, s)}</option>)}
        </select>
      ))}
      <div className="sm:col-span-2">{L(c.fNotes, <textarea value={form.notes} onChange={(e) => set({ notes: e.target.value })} disabled={roSN} rows={2} className={inp} />)}</div>
      <div className="sm:col-span-2"><DirMeetingLink value={form.meetingLink} onChange={(v) => set({ meetingLink: v })} label={c.fLink} genLabel={c.genLink}
        startLabel={c.startMeeting} regenLabel={c.regen} readOnly={ro} emptyLabel={c.noLink} /></div>
    </div>
  );
}
