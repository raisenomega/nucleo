import type { DirLang } from "@directorio-public/data/copy";

// DIR-R37d · Copy de la reserva directa (Calendly) del tenant.
export const DIR_BOOKING_COPY = {
  es: {
    title: "Agendar cita", close: "Cerrar", service: "Servicio", date: "Fecha",
    pickService: "Elige un servicio", noServices: "Este profesional aún no tiene servicios reservables.",
    slots: "Horarios disponibles", noSlots: "No hay horarios libres ese día. Prueba con otra fecha.",
    name: "Tu nombre", phone: "Teléfono", email: "Email", notes: "Nota (opcional)",
    link: "Link de reunión (opcional)", gen: "Generar",
    confirm: "Confirmar reserva", booking: "Reservando…",
    done: "¡Reserva confirmada! El profesional la verá en su agenda.",
    errConflict: "Ese horario se acaba de ocupar. Elige otro.", errBlocked: "Ese horario quedó bloqueado.",
    errName: "Escribe tu nombre.", errGeneric: "No se pudo reservar. Intenta de nuevo.",
  },
  en: {
    title: "Book appointment", close: "Close", service: "Service", date: "Date",
    pickService: "Choose a service", noServices: "This professional has no bookable services yet.",
    slots: "Available times", noSlots: "No open times that day. Try another date.",
    name: "Your name", phone: "Phone", email: "Email", notes: "Note (optional)",
    link: "Meeting link (optional)", gen: "Generate",
    confirm: "Confirm booking", booking: "Booking…",
    done: "Booking confirmed! The professional will see it on their agenda.",
    errConflict: "That slot was just taken. Pick another.", errBlocked: "That time got blocked.",
    errName: "Enter your name.", errGeneric: "Could not book. Please try again.",
  },
} as const;
export type DirBookingCopy = (typeof DIR_BOOKING_COPY)[DirLang];
export const bookingErr = (c: DirBookingCopy, code: string): string =>
  code === "conflict" ? c.errConflict : code === "blocked" ? c.errBlocked : c.errGeneric;
