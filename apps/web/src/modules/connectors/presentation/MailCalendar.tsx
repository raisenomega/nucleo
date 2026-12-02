import { useState } from "react";
import { X, CalendarPlus } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";
import { AppointmentModal } from "@agenda/presentation/AppointmentModal";
import { useAgendaController } from "@agenda/presentation/useAgendaController.hook";
import type { AppointmentInput } from "@agenda/domain/appointment.types";

function apptText(i: AppointmentInput, es: boolean): string {
  return (es ? "Tu cita ha sido agendada." : "Your appointment is scheduled.") + `\n\n${i.title}\n${new Date(i.startsAt).toLocaleString()}`
    + (i.meetingLink ? `\n\n${es ? "Enlace de reunión" : "Meeting link"}: ${i.meetingLink}` : "") + (i.notes ? `\n\n${i.notes}` : "");
}

// Calendario desde Correo: lista de citas + "Nueva cita" (reusa AppointmentModal). Al guardar hace 3 cosas:
// agenda + aparece aquí + envía email de confirmación al contacto (si notifica y hay email), con mensaje de éxito.
export function MailCalendar({ send, onClose }: { send: (to: string, subject: string, body: string) => Promise<string>; onClose: () => void }) {
  const { locale } = useI18n(); const es = locale === "es"; const toast = useToast();
  const c = useAgendaController(); const [creating, setCreating] = useState(false);
  const save = async (input: AppointmentInput) => {
    const ok = await c.saveApt(null, input);
    let mailed = "";
    if (ok && input.leadId && input.notifyClient) {
      const { data } = await supabase.from("leads").select("email,contact_name").eq("id", input.leadId).single();
      const em = data as { email?: string; contact_name?: string } | null;
      if (em?.email) { const err = await send(em.email, `${es ? "Cita" : "Appointment"}: ${input.title}`, apptText(input, es)); if (!err) mailed = em.contact_name || em.email; }
    }
    toast.success(`✓ ${es ? "Agendada" : "Scheduled"} · ✓ ${es ? "En tu calendario" : "In calendar"}${mailed ? ` · ✓ ${es ? "Email a " : "Email to "}${mailed}` : ""}`);
    setCreating(false);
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
        <div className="max-h-96 space-y-1 overflow-y-auto">
          {c.appts.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">{es ? "Sin citas." : "No appointments."}</p>
            : c.appts.slice(0, 50).map((a) => (
              <div key={a.id} className="rounded-lg border border-border p-2 text-sm">
                <p className="font-bold text-foreground">{a.title}</p>
                <p className="text-xs text-muted-foreground">{new Date(a.startsAt).toLocaleString()}{a.leadName ? ` · ${a.leadName}` : ""}{a.meetingLink ? " · 🔗" : ""}</p>
              </div>
            ))}
        </div>
      </div>
      {creating && <AppointmentModal onSave={save} onClose={() => setCreating(false)} />}
    </ScreenModal>
  );
}
