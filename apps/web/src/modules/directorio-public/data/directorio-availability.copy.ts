import type { DirLang } from "@directorio-public/data/copy";

// DIR-R19 · Copy de disponibilidad del pro (estado + franjas horarias). Separado para no inflar pro-portal.copy.
export const DIR_AVAIL_COPY = {
  es: {
    title: "Disponibilidad", note: "Nota de disponibilidad", save: "Guardar disponibilidad",
    agendaIntro: "Define cuándo estás disponible. Esto se muestra en tu ficha pública y ordena tu agenda.",
    saved: "Guardado", savedErr: "No se pudo guardar",
    status: { disponible: "Disponible", ocupado: "Ocupado", no_disponible: "No disponible" } as Record<string, string>,
    hours: { lun_vie: "Lunes-Viernes", fines_semana: "Fines de semana", noches: "Noches", "24_7": "24/7", emergencias: "Emergencias" } as Record<string, string>,
  },
  en: {
    title: "Availability", note: "Availability note", save: "Save availability",
    agendaIntro: "Set when you're available. This shows on your public profile and organizes your schedule.",
    saved: "Saved", savedErr: "Couldn't save",
    status: { disponible: "Available", ocupado: "Busy", no_disponible: "Unavailable" } as Record<string, string>,
    hours: { lun_vie: "Mon-Fri", fines_semana: "Weekends", noches: "Nights", "24_7": "24/7", emergencias: "Emergencies" } as Record<string, string>,
  },
} as const;
export type DirAvailCopy = (typeof DIR_AVAIL_COPY)[DirLang];
