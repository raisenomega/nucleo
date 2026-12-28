// DIR-4a · Copy del lado tenant (Mis solicitudes). copy.ts está en el tope de 75 líneas.
export type DirTenantLang = "es" | "en";
export const DIR_TENANT_COPY = {
  es: {
    myRequests: "Mis solicitudes", backToGrid: "Volver al directorio",
    reqEmpty: "Aún no has enviado solicitudes. Encuentra un profesional en el directorio y contáctalo.",
    proposals: "propuestas", viewProposals: "Ver propuestas", hideProposals: "Ocultar propuestas",
    noProposals: "Sin propuestas todavía.", accept: "Aceptar propuesta", accepted: "Aceptada",
    awarded: "Adjudicada", days: "días", loading: "Cargando…",
  },
  en: {
    myRequests: "My requests", backToGrid: "Back to directory",
    reqEmpty: "You haven't sent any requests yet. Find a professional in the directory and reach out.",
    proposals: "proposals", viewProposals: "View proposals", hideProposals: "Hide proposals",
    noProposals: "No proposals yet.", accept: "Accept proposal", accepted: "Accepted",
    awarded: "Awarded", days: "days", loading: "Loading…",
  },
} as const;
export type DirTenantCopy = (typeof DIR_TENANT_COPY)[DirTenantLang];
