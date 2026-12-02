import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";
import { AppointmentModal } from "@agenda/presentation/AppointmentModal";
import { AppointmentMonthView } from "@agenda/presentation/month-view/AppointmentMonthView";
import { useAgendaController } from "@agenda/presentation/useAgendaController.hook";
import { CalendarRow } from "@connectors/presentation/CalendarRow";
import { AppointmentDetailModal } from "@connectors/presentation/AppointmentDetailModal";
import type { Appointment, AppointmentInput, AppointmentStatus } from "@agenda/domain/appointment.types";

const body = (title: string, when: string, extra: string) => `${title}\n${new Date(when).toLocaleString()}${extra ? `\n\n${extra}` : ""}`;
const fmtDay = (d: Date) => { const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T09:00`; };

// Calendario INLINE en Correo: chips Lista/Mes + Nueva cita. Lista = filas (clic → detalle). Mes = grid (clic día → nueva cita).
// Guardar (nueva o acción de estado) hace 3 cosas: agenda + aquí + email real al contacto + toast.
export function MailCalendarView({ send }: { send: (to: string, subject: string, b: string) => Promise<string> }) {
  const { locale } = useI18n(); const es = locale === "es"; const toast = useToast(); const nav = useNavigate();
  const c = useAgendaController();
  const [mode, setMode] = useState<"list" | "month">("list"); const [month, setMonth] = useState(new Date());
  const [creating, setCreating] = useState(false); const [start, setStart] = useState<string | undefined>(undefined); const [detail, setDetail] = useState<Appointment | null>(null);
  const ok3 = (mailed: string, verb: string) => toast.success(`✓ ${verb} · ✓ ${es ? "En tu calendario" : "In calendar"}${mailed ? ` · ✓ ${es ? "Email a " : "Email to "}${mailed}` : ""}`);
  const save = async (input: AppointmentInput) => {
    const ok = await c.saveApt(null, input); let mailed = "";
    if (ok && input.leadId && input.notifyClient) {
      const { data } = await supabase.from("leads").select("email,contact_name").eq("id", input.leadId).single();
      const em = data as { email?: string; contact_name?: string } | null;
      if (em?.email) { const err = await send(em.email, `${es ? "Cita" : "Appointment"}: ${input.title}`, body(input.title, input.startsAt, (input.meetingLink ? `${es ? "Enlace" : "Link"}: ${input.meetingLink}\n` : "") + input.notes)); if (!err) mailed = em.contact_name || em.email; }
    }
    if (ok) ok3(mailed, es ? "Agendada" : "Scheduled"); setCreating(false);
  };
  const applyToAppt = async (a: Appointment, patch: { status?: AppointmentStatus; note?: string; startsAt?: string }) => {
    const dur = new Date(a.endsAt).getTime() - new Date(a.startsAt).getTime();
    const startsAt = patch.startsAt ? new Date(patch.startsAt).toISOString() : a.startsAt;
    const endsAt = patch.startsAt ? new Date(new Date(patch.startsAt).getTime() + dur).toISOString() : a.endsAt;
    const notes = patch.note ? `${a.notes}${a.notes ? "\n" : ""}${patch.note}` : a.notes;
    const input: AppointmentInput = { leadId: a.leadId, serviceId: a.serviceId, title: a.title, startsAt, endsAt, status: patch.status ?? a.status, notes, meetingLink: a.meetingLink, notifyClient: a.notifyClient };
    const ok = await c.saveApt(a.id, input); let mailed = "";
    if (ok && a.notifyClient && a.leadEmail) { const info = (patch.status ? `${es ? "Estado" : "Status"}: ${input.status}` : es ? "Reagendada" : "Rescheduled") + (patch.note ? `\n${patch.note}` : ""); const err = await send(a.leadEmail, `${es ? "Actualización de tu cita" : "Appointment update"}: ${a.title}`, body(a.title, startsAt, info)); if (!err) mailed = a.leadName || a.leadEmail; }
    if (ok) ok3(mailed, es ? "Actualizada" : "Updated");
  };
  const chip = (m: "list" | "month", lab: string) => <button type="button" onClick={() => setMode(m)} className={`rounded-full px-3 py-1 text-sm font-bold ${mode === m ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{lab}</button>;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {chip("list", es ? "Lista" : "List")}{chip("month", es ? "Mes" : "Month")}
        <button type="button" onClick={() => { setStart(undefined); setCreating(true); }} className="ml-auto inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"><CalendarPlus className="h-4 w-4" />{es ? "Nueva cita" : "New"}</button>
      </div>
      {mode === "month"
        ? <AppointmentMonthView month={month} appts={c.appts} origins={{}} notes={[]} blocked={c.blocked} onMonth={setMonth} onDay={(d) => { setStart(fmtDay(d)); setCreating(true); }} onNote={() => { /* noop */ }} />
        : (c.appts.length === 0 ? <p className="text-sm text-muted-foreground">{es ? "Sin citas." : "No appointments."}</p>
          : <div className="space-y-1">{c.appts.slice(0, 100).map((a) => <CalendarRow key={a.id} a={a} onOpen={() => setDetail(a)} />)}</div>)}
      {creating && <AppointmentModal defaultStart={start} onSave={save} onClose={() => setCreating(false)} />}
      {detail && <AppointmentDetailModal a={detail} onApply={applyToAppt} onAgenda={() => void nav({ to: "/agenda" })} onClose={() => setDetail(null)} />}
    </div>
  );
}
