// Presentación del respaldo de Google Workspace: Calendar (eventos → Agenda) y Contactos (People API → Clientes).
// Lo usa backup-ui.ts delegando cuando entity_type empieza con "calendar." o "people." (separado para no inflar QB).
type P = Record<string, unknown>;
const s = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const o = (v: unknown): P => (v && typeof v === "object" ? (v as P) : {});
const a0 = (v: unknown): P => (Array.isArray(v) && v.length ? o(v[0]) : {}); // primer elemento de un arreglo People

// Fecha legible de un extremo (start/end) del evento: con hora (dateTime) o de día completo (date).
const when = (end: P): string => s(end.dateTime) || s(end.date);
const isPeople = (e: string): boolean => e.startsWith("people.");

export function googleLabel(e: string, p: P): string {
  if (isPeople(e)) return s(a0(p.names).displayName) || "(Sin nombre)";
  return s(p.summary) || "(Sin título)";
}

export function googleDesc(e: string, p: P): string {
  if (isPeople(e)) return [s(a0(p.emailAddresses).value), s(a0(p.organizations).name)].filter(Boolean).join(" · ");
  return [when(o(p.start)), s(p.location)].filter(Boolean).join(" · ");
}

export function googleFields(e: string, p: P, es: boolean): [string, string][] {
  if (isPeople(e)) return [
    [es ? "Nombre" : "Name", s(a0(p.names).displayName)],
    [es ? "Correo" : "Email", s(a0(p.emailAddresses).value)],
    [es ? "Teléfono" : "Phone", s(a0(p.phoneNumbers).value)],
    [es ? "Empresa" : "Company", s(a0(p.organizations).name)],
    [es ? "Ciudad" : "City", s(a0(p.addresses).city)],
  ];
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
