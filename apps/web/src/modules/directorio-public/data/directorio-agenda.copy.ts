import type { DirLang } from "@directorio-public/data/copy";

// DIR-R37a · Copy de la config de agenda del pro: Disponibilidad (horario semanal) + Bloqueos.
export const DIR_AGENDA_COPY = {
  es: {
    tabAvailability: "Disponibilidad", tabBlocks: "Bloqueos", tabServices: "Servicios",
    schedIntro: "Define tu horario semanal. Los clientes podrán reservar en tus huecos libres.",
    tz: "Zona horaria", buffer: "Buffer entre citas (min)", addRange: "Agregar horario",
    save: "Guardar", saved: "Guardado", savedErr: "No se pudo guardar", empty: "Sin horario",
    blocksIntro: "Bloquea fechas u horas sin disponibilidad (vacaciones, feriados, etc.).",
    blkStart: "Desde", blkEnd: "Hasta", blkReason: "Motivo (opcional)", blkFullDay: "Día completo",
    blkAdd: "Agregar bloqueo", blkEmpty: "Sin bloqueos.", blkErr: "No se pudo agregar.", blkDelete: "Eliminar",
    svcIntro: "Define los servicios que los clientes pueden reservar, con su duración y tipo de reserva.",
    svcName: "Nombre del servicio", svcNamePh: "Ej. Consulta inicial", svcDuration: "Duración (min)",
    svcType: "Tipo de reserva", svcPrice: "Precio depósito", svcAdd: "Agregar servicio",
    svcEmpty: "Sin servicios reservables.", svcErr: "No se pudo guardar.",
    reserve: { none: "Sin reserva", free: "Reserva gratis", deposit: "Depósito", full: "Pago completo" },
    days: { mon: "Lunes", tue: "Martes", wed: "Miércoles", thu: "Jueves", fri: "Viernes", sat: "Sábado", sun: "Domingo" },
  },
  en: {
    tabAvailability: "Availability", tabBlocks: "Blocks", tabServices: "Services",
    schedIntro: "Set your weekly hours. Clients can book your open slots.",
    tz: "Time zone", buffer: "Buffer between appointments (min)", addRange: "Add time range",
    save: "Save", saved: "Saved", savedErr: "Could not save", empty: "No hours",
    blocksIntro: "Block dates or hours when you're unavailable (vacation, holidays, etc.).",
    blkStart: "From", blkEnd: "To", blkReason: "Reason (optional)", blkFullDay: "Full day",
    blkAdd: "Add block", blkEmpty: "No blocks.", blkErr: "Could not add.", blkDelete: "Delete",
    svcIntro: "Define the services clients can book, with their duration and reservation type.",
    svcName: "Service name", svcNamePh: "e.g. Initial consultation", svcDuration: "Duration (min)",
    svcType: "Reservation type", svcPrice: "Deposit price", svcAdd: "Add service",
    svcEmpty: "No bookable services.", svcErr: "Could not save.",
    reserve: { none: "No reservation", free: "Free booking", deposit: "Deposit", full: "Full payment" },
    days: { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" },
  },
} as const;
export type DirAgendaCopy = (typeof DIR_AGENDA_COPY)[DirLang];
