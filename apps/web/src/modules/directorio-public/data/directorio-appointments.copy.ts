import type { DirLang } from "@directorio-public/data/copy";
import type { AppointmentStatus } from "@shared/directorio/directorio-appointments";

// DIR-R37c · Copy de las citas del pro (grid + modal Nueva Cita + errores de conflicto/bloqueo).
export const DIR_APPT_COPY = {
  es: {
    title: "Mis citas", newAppt: "Nueva cita", config: "Configuración", back: "Volver a citas",
    empty: "Aún no tienes citas.", edit: "Editar cita", delete: "Eliminar",
    fTitle: "Título", fService: "Servicio", fServiceNone: "Sin servicio", fStart: "Inicio", fEnd: "Fin",
    fClient: "Cliente", fPhone: "Teléfono", fEmail: "Email", fStatus: "Estado", fNotes: "Notas",
    fLink: "Link de reunión", genLink: "Generar", startMeeting: "Iniciar reunión", regen: "Regenerar", noLink: "Sin link de reunión",
    sealedTitle: "Cita reservada por el cliente", sealedNote: "El cliente reservó esta cita. Acepta o rechaza con el Estado y deja una nota; el resto es solo lectura.",
    save: "Guardar cita", accept: "Guardar respuesta", saving: "Guardando…", charge: "A cobrar", durHint: "Fin calculado por la duración del servicio.",
    errConflict: "Ya tienes una cita en ese horario.", errBlocked: "Ese horario está bloqueado.",
    errBadRange: "El fin debe ser posterior al inicio.", errGeneric: "No se pudo guardar la cita.",
    status: { agendada: "Agendada", confirmada: "Confirmada", completada: "Completada", cancelada: "Cancelada", no_show: "No asistió" },
  },
  en: {
    title: "My appointments", newAppt: "New appointment", config: "Settings", back: "Back to appointments",
    empty: "You have no appointments yet.", edit: "Edit appointment", delete: "Delete",
    fTitle: "Title", fService: "Service", fServiceNone: "No service", fStart: "Start", fEnd: "End",
    fClient: "Client", fPhone: "Phone", fEmail: "Email", fStatus: "Status", fNotes: "Notes",
    fLink: "Meeting link", genLink: "Generate", startMeeting: "Start meeting", regen: "Regenerate", noLink: "No meeting link",
    sealedTitle: "Client-booked appointment", sealedNote: "The client booked this appointment. Accept or decline via Status and leave a note; the rest is read-only.",
    save: "Save appointment", accept: "Save response", saving: "Saving…", charge: "To charge", durHint: "End computed from the service duration.",
    errConflict: "You already have an appointment at that time.", errBlocked: "That time is blocked.",
    errBadRange: "End must be after start.", errGeneric: "Could not save the appointment.",
    status: { agendada: "Scheduled", confirmada: "Confirmed", completada: "Completed", cancelada: "Canceled", no_show: "No-show" },
  },
} as const;
export type DirApptCopy = (typeof DIR_APPT_COPY)[DirLang];
export const apptErr = (c: DirApptCopy, code: string): string =>
  code === "conflict" ? c.errConflict : code === "blocked" ? c.errBlocked : code === "bad_range" ? c.errBadRange : c.errGeneric;
export const statusLabel = (c: DirApptCopy, s: AppointmentStatus): string => c.status[s];
