// DIR-3b · Copy ES/EN del portal del profesional del Directorio (chrome del ProShell + inbox de solicitudes).
// Separado de copy.ts (que ya está en su tope de 75 líneas). Patrón: tipo union para evitar TS2719 al pasar la copy.
export type ProPortalLang = "es" | "en";
export const PRO_PORTAL_COPY = {
  es: {
    brand: "Directorio", menu: "Menú", signOut: "Cerrar sesión",
    navCard: "Mi tarjeta", navRequests: "Solicitudes", navProfile: "Mi perfil", loading: "Cargando…",
    dashHi: "Hola,", dashWelcome: "Bienvenido,", dashActive: "Tu perfil está activo en el directorio.", dashNew: "Solicitudes nuevas",
    dashProposed: "Propuestas enviadas", dashActiveTag: "Activo", dashProfile: "Perfil",
    dashAwarded: "Adjudicados", dashRejected: "Rechazados", dashBalance: "Balance",
    dashGoRequests: "Ver solicitudes", dashGoProfile: "Ver mi perfil",
    navAgenda: "Agenda", navOportunidades: "Oportunidades", navFacturacion: "Facturación", navAnalytics: "Analytics", soon: "Próximamente",
    dashCardSub: "Cómo apareces en el directorio", close: "Cerrar",
    noProfile: "Tu ficha aún no está visible en el directorio.",
    inboxTitle: "Solicitudes entrantes",
    inboxSub: "Las solicitudes de servicio que te envían los negocios aparecen aquí.",
    inboxEmpty: "Aún no tienes solicitudes. Cuando un negocio te contacte, la verás aquí.",
    propRespond: "Responder", propSend: "Enviar propuesta", propPhone: "Teléfono",
    propScope: "Alcance del trabajo (qué harás)", propScopeShort: "Describe el alcance (10+ caracteres).",
    propPrice: "Tarifa (ej. 850)", propNote: "Nota de tarifa (fija / por hora)", propDays: "Días estimados",
    urg: { baja: "Urgencia baja", normal: "Urgencia normal", alta: "Urgencia alta" } as Record<string, string>,
    status: { new: "Nueva", viewed: "Vista", proposed: "Propuesta enviada", awarded: "Adjudicada", declined: "Declinada", expired: "Expirada", completed: "Completada" } as Record<string, string>,
  },
  en: {
    brand: "Directory", menu: "Menu", signOut: "Sign out",
    navCard: "My card", navRequests: "Requests", navProfile: "My profile", loading: "Loading…",
    dashHi: "Hi,", dashWelcome: "Welcome,", dashActive: "Your profile is active in the directory.", dashNew: "New requests",
    dashProposed: "Proposals sent", dashActiveTag: "Active", dashProfile: "Profile",
    dashAwarded: "Awarded", dashRejected: "Rejected", dashBalance: "Balance",
    dashGoRequests: "View requests", dashGoProfile: "View my profile",
    navAgenda: "Calendar", navOportunidades: "Opportunities", navFacturacion: "Billing", navAnalytics: "Analytics", soon: "Coming soon",
    dashCardSub: "How you appear in the directory", close: "Close",
    noProfile: "Your card isn't visible in the directory yet.",
    inboxTitle: "Incoming requests",
    inboxSub: "The service requests businesses send you appear here.",
    inboxEmpty: "No requests yet. When a business contacts you, it will show up here.",
    propRespond: "Respond", propSend: "Send proposal", propPhone: "Phone",
    propScope: "Scope of work (what you'll do)", propScopeShort: "Describe the scope (10+ characters).",
    propPrice: "Rate (e.g. 850)", propNote: "Rate note (fixed / hourly)", propDays: "Estimated days",
    urg: { baja: "Low urgency", normal: "Normal urgency", alta: "High urgency" } as Record<string, string>,
    status: { new: "New", viewed: "Viewed", proposed: "Proposal sent", awarded: "Awarded", declined: "Declined", expired: "Expired", completed: "Completed" } as Record<string, string>,
  },
} as const;
export type ProPortalCopy = (typeof PRO_PORTAL_COPY)[ProPortalLang];
