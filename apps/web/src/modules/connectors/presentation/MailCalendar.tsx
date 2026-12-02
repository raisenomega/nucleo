import { AppointmentModal } from "@agenda/presentation/AppointmentModal";
import { useAgendaController } from "@agenda/presentation/useAgendaController.hook";
import type { AppointmentInput } from "@agenda/domain/appointment.types";

// Calendario desde Correo: reusa el MISMO modal "Nueva cita" de la agenda (y su guardado real).
export function MailCalendar({ onClose }: { onClose: () => void }) {
  const c = useAgendaController();
  return <AppointmentModal onSave={async (i: AppointmentInput) => { await c.saveApt(null, i); onClose(); }} onClose={onClose} />;
}
