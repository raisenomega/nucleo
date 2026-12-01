// Presentación del respaldo de Google Workspace. Hoy Calendar (eventos → Agenda); se extiende con Contactos/Sheets/Drive.
// Lo usa backup-ui.ts delegando cuando entity_type empieza con "calendar." (separado para no inflar el archivo QB).
type P = Record<string, unknown>;
const s = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const o = (v: unknown): P => (v && typeof v === "object" ? (v as P) : {});

// Fecha legible de un extremo (start/end) del evento: con hora (dateTime) o de día completo (date).
const when = (end: P): string => s(end.dateTime) || s(end.date);

export function googleLabel(_e: string, p: P): string {
  return s(p.summary) || "(Sin título)";
}

export function googleDesc(_e: string, p: P): string {
  return [when(o(p.start)), s(p.location)].filter(Boolean).join(" · ");
}

export function googleFields(_e: string, p: P, es: boolean): [string, string][] {
  const st = s(p.status);
  const estado = st === "cancelled" ? (es ? "Cancelado" : "Cancelled") : st === "tentative" ? (es ? "Tentativo" : "Tentative") : (es ? "Confirmado" : "Confirmed");
  return [
    [es ? "Título" : "Title", s(p.summary)],
    [es ? "Inicio" : "Start", when(o(p.start))],
    [es ? "Fin" : "End", when(o(p.end))],
    [es ? "Estado" : "Status", estado],
    [es ? "Ubicación" : "Location", s(p.location)],
    [es ? "Enlace" : "Link", s(p.hangoutLink)],
  ];
}
