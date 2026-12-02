// Presentación del respaldo de Google Workspace: Calendar (→ Agenda), Contactos (People → Clientes), Drive
// (archivos, metadata), Sheets (hojas) y Gmail (correos, metadata). Lo usa backup-ui.ts delegando cuando
// entity_type empieza con "calendar.", "people.", "drive.", "sheets." o "gmail." (separado para no inflar QB).
type P = Record<string, unknown>;
type Dept = { es: string; en: string; dept_es: string; dept_en: string };
const s = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const o = (v: unknown): P => (v && typeof v === "object" ? (v as P) : {});
const a0 = (v: unknown): P => (Array.isArray(v) && v.length ? o(v[0]) : {}); // primer elemento de un arreglo People
const when = (end: P): string => { const v = s(end.dateTime) || s(end.date); const d = new Date(v); return !v || isNaN(d.getTime()) ? v : d.toLocaleString(undefined, end.dateTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }); }; // ISO → fecha legible (con hora si dateTime)
const bytes = (v: unknown): string => { const n = Number(v); return n > 0 ? (n < 1e6 ? `${Math.round(n / 1024)} KB` : `${(n / 1e6).toFixed(1)} MB`) : ""; };
const isPeople = (e: string): boolean => e.startsWith("people.");
const isDrive = (e: string): boolean => e.startsWith("drive.");
const isSheet = (e: string): boolean => e.startsWith("sheets.");
const isMail = (e: string): boolean => e.startsWith("gmail.");
const rowsOf = (p: P): unknown[][] => (Array.isArray(p.values) ? (p.values as unknown[][]) : []); // grilla cruda de la hoja
const colsOf = (g: unknown[][]): number => g.reduce((m, r) => Math.max(m, Array.isArray(r) ? r.length : 0), 0);

// Departamento de cada entidad de Google (se funde en ENTITY_DEPT de backup-ui.ts).
export const GOOGLE_DEPT: Record<string, Dept> = {
  "calendar.events": { es: "Eventos", en: "Events", dept_es: "Agenda", dept_en: "Agenda" },
  "people.connections": { es: "Contactos", en: "Contacts", dept_es: "CRM / Clientes", dept_en: "CRM / Customers" },
  "drive.files": { es: "Archivos", en: "Files", dept_es: "Documentos / Archivo", dept_en: "Documents / Archive" },
  "sheets.values": { es: "Hojas", en: "Sheets", dept_es: "Documentos / Hojas", dept_en: "Documents / Sheets" },
  "gmail.messages": { es: "Correos", en: "Mail", dept_es: "Correo", dept_en: "Mail" },
};

export function googleLabel(e: string, p: P): string {
  if (isPeople(e)) return s(a0(p.names).displayName) || "(Sin nombre)";
  if (isDrive(e)) return s(p.name) || "(archivo)";
  if (isSheet(e)) return s(p.name) || "(hoja)";
  if (isMail(e)) return s(p.subject) || "(Sin asunto)";
  return s(p.summary) || "(Sin título)";
}

export function googleDesc(e: string, p: P): string {
  if (isPeople(e)) return [s(a0(p.emailAddresses).value), s(a0(p.organizations).name)].filter(Boolean).join(" · ");
  if (isDrive(e)) return [s(p.mimeType), bytes(p.size)].filter(Boolean).join(" · ");
  if (isSheet(e)) { const g = rowsOf(p); return `${g.length} × ${colsOf(g)}`; }
  if (isMail(e)) return [s(p.from), s(p.date)].filter(Boolean).join(" · ");
  return [when(o(p.start)), s(p.location)].filter(Boolean).join(" · ");
}

export function googleFields(e: string, p: P, es: boolean): [string, string][] {
  if (isPeople(e)) return [
    [es ? "Nombre" : "Name", s(a0(p.names).displayName)], [es ? "Correo" : "Email", s(a0(p.emailAddresses).value)],
    [es ? "Teléfono" : "Phone", s(a0(p.phoneNumbers).value)], [es ? "Empresa" : "Company", s(a0(p.organizations).name)], [es ? "Ciudad" : "City", s(a0(p.addresses).city)],
  ];
  if (isDrive(e)) return [
    [es ? "Nombre" : "Name", s(p.name)], [es ? "Tipo" : "Type", s(p.mimeType)], [es ? "Tamaño" : "Size", bytes(p.size)],
    [es ? "Modificado" : "Modified", s(p.modifiedTime)], [es ? "Dueño" : "Owner", s(a0(p.owners).displayName)], [es ? "Enlace" : "Link", s(p.webViewLink)],
  ];
  if (isSheet(e)) { const g = rowsOf(p); return [
    [es ? "Nombre" : "Name", s(p.name)], [es ? "Filas" : "Rows", String(g.length)], [es ? "Columnas" : "Cols", String(colsOf(g))],
    [es ? "Encabezados" : "Headers", Array.isArray(g[0]) ? g[0].map(s).join(", ") : ""],
  ]; }
  if (isMail(e)) return [
    [es ? "De" : "From", s(p.from)], [es ? "Para" : "To", s(p.to)], [es ? "Asunto" : "Subject", s(p.subject)],
    [es ? "Fecha" : "Date", s(p.date)], [es ? "Resumen" : "Snippet", s(p.snippet)],
  ];
  const st = s(p.status);
  const estado = st === "cancelled" ? (es ? "Cancelado" : "Cancelled") : st === "tentative" ? (es ? "Tentativo" : "Tentative") : (es ? "Confirmado" : "Confirmed");
  return [
    [es ? "Título" : "Title", s(p.summary)], [es ? "Inicio" : "Start", when(o(p.start))], [es ? "Fin" : "End", when(o(p.end))],
    [es ? "Estado" : "Status", estado], [es ? "Ubicación" : "Location", s(p.location)], [es ? "Enlace" : "Link", s(p.hangoutLink)],
  ];
}
