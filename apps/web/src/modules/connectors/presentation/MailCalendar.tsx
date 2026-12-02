import { useState } from "react";
import { X, CalendarPlus } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";
import { AppointmentModal } from "@agenda/presentation/AppointmentModal";
import { useAgendaController } from "@agenda/presentation/useAgendaController.hook";
import { CalendarRow } from "@connectors/presentation/CalendarRow";
import type { Appointment, AppointmentInput, AppointmentStatus } from "@agenda/domain/appointment.types";

const body = (title: string, when: string, extra: string) => `${title}\n${new Date(when).toLocaleString()}${extra ? `\n\n${extra}` : ""}`;

// Calendario de Correo: lista clicable (CalendarRow) + "Nueva cita". Guardar (nueva o acción de estado) hace 3 cosas:
// agenda (saveApt) + aparece aquí + email real al contacto (si notifica) + toast de éxito.
export function MailCalendar({ send, onClose }: { send: (to: string, subject: string, b: string) => Promise<string>; onClose: () => void }) {
  const { locale } = useI18n(); const es = locale === "es"; const toast = useToast(); const nav = useNavigate();
  const c = useAgendaController(); const [creating, setCreating] = useState(false);
  const ok3 = (mailed: string, verb: string) => toast.success(`✓ ${verb} · ✓ ${es ? "En tu calendario" : "In calendar"}${mailed ? ` · ✓ ${es ? "Email a " : "Email to "}${mailed}` : ""}`);
  const save = async (input: AppointmentInput) => {
    const ok = await c.saveApt(null, input); let mailed = "";
    if (ok && input.leadId && input.notifyClient) {
      const { data } = await supabase.from("leads").select("email,contact_name").eq("id", input.leadId).single();
      const em = data as { email?: string; contact_name?: string } | null;
      if (em?.email) { const err = await send(em.email, `${es ? "Cita" : "Appointment"}: ${input.title}`, body(input.title, input.startsAt, (input.meetingLink ? `${es ? "Enlace" : "Link"}: ${input.meetingLink}\n` : "") + input.notes)); if (!err) mailed = em.contact_name || em.email; }
    }
    if (ok) ok3(mailed, es ? "Agendada" : "Scheduled");
    setCreating(false);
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
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-2xl">
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-bold text-foreground">{es ? "Calendario" : "Calendar"}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setCreating(true)} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"><CalendarPlus className="h-4 w-4" />{es ? "Nueva cita" : "New"}</button>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="max-h-[70vh] space-y-1 overflow-y-auto">
          {c.appts.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">{es ? "Sin citas." : "No appointments."}</p>
            : c.appts.slice(0, 60).map((a) => <CalendarRow key={a.id} a={a} onApply={applyToAppt} onAgenda={() => void nav({ to: "/agenda" })} />)}
        </div>
      </div>
      {creating && <AppointmentModal onSave={save} onClose={() => setCreating(false)} />}
    </ScreenModal>
  );
}
