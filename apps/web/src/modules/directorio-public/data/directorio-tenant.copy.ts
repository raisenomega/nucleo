// DIR-4a · Copy del lado tenant (Mis solicitudes). copy.ts está en el tope de 75 líneas.
export type DirTenantLang = "es" | "en";
export const DIR_TENANT_COPY = {
  es: {
    myRequests: "Mis solicitudes", myAnalytics: "Analytics", backToGrid: "Volver al directorio",
    reqEmpty: "Aún no has enviado solicitudes. Encuentra un profesional en el directorio y contáctalo.",
    proposals: "propuestas", viewProposals: "Ver propuestas", hideProposals: "Ocultar propuestas",
    noProposals: "Sin propuestas todavía.", accept: "Aceptar propuesta", accepted: "Aceptada",
    awarded: "Adjudicada", days: "días", loading: "Cargando…", close: "Cerrar", chat: "Responder",
    decline: "Rechazar propuesta", declined: "Rechazada", msgOne: "Mensaje", msgMany: "Mensajes",
    myBookings: "Mis citas", bookingsEmpty: "Aún no has agendado citas con profesionales.", unirse: "Unirse", dealRoom: "Deal Room", bookingDetail: "Detalle de la cita",
    cancelBooking: "Cancelar cita", cancelConfirm: "¿Seguro que quieres cancelar esta cita?", cancelling: "Cancelando…", keep: "No, mantener",
    reschedule: "Re-agendar", rescheduling: "Re-agendando…", proNote: "Nota del profesional",
    pay: "Pagar", paySoon: "Pago en línea — Próximamente.",
    quoteTitle: "Cotización", quoteView: "Ver cotización (PDF)", quoteAccept: "Aceptar cotización", quoteReject: "Rechazar", quoteAccepted: "Cotización aceptada", quoteRejected: "Cotización rechazada",
    myOpportunities: "Mis oportunidades", oppEmpty: "Aún no has publicado oportunidades. Publica una necesidad abierta y recibe postulaciones.",
    publishTitle: "Publicar una oportunidad", oppCategory: "Categoría", oppType: "¿Qué necesitas? (ej. Cierre fiscal 2025)", oppDetail: "Describe la necesidad (10+ caracteres)", oppUrgency: "Urgencia", oppPublish: "Publicar oportunidad",
    urg: { baja: "Urgencia baja", normal: "Urgencia normal", alta: "Urgencia alta" } as Record<string, string>,
  },
  en: {
    myRequests: "My requests", myAnalytics: "Analytics", backToGrid: "Back to directory",
    reqEmpty: "You haven't sent any requests yet. Find a professional in the directory and reach out.",
    proposals: "proposals", viewProposals: "View proposals", hideProposals: "Hide proposals",
    noProposals: "No proposals yet.", accept: "Accept proposal", accepted: "Accepted",
    awarded: "Awarded", days: "days", loading: "Loading…", close: "Close", chat: "Reply",
    decline: "Decline proposal", declined: "Declined", msgOne: "Message", msgMany: "Messages",
    myBookings: "My appointments", bookingsEmpty: "You haven't booked any appointments with professionals yet.", unirse: "Join", dealRoom: "Deal Room", bookingDetail: "Appointment detail",
    cancelBooking: "Cancel appointment", cancelConfirm: "Are you sure you want to cancel this appointment?", cancelling: "Cancelling…", keep: "No, keep it",
    reschedule: "Reschedule", rescheduling: "Rescheduling…", proNote: "Professional's note",
    pay: "Pay", paySoon: "Online payment — Coming soon.",
    quoteTitle: "Quote", quoteView: "View quote (PDF)", quoteAccept: "Accept quote", quoteReject: "Reject", quoteAccepted: "Quote accepted", quoteRejected: "Quote rejected",
    myOpportunities: "My opportunities", oppEmpty: "You haven't posted any opportunities yet. Post an open need and receive applications.",
    publishTitle: "Post an opportunity", oppCategory: "Category", oppType: "What do you need? (e.g. 2025 tax closing)", oppDetail: "Describe the need (10+ characters)", oppUrgency: "Urgency", oppPublish: "Post opportunity",
    urg: { baja: "Low urgency", normal: "Normal urgency", alta: "High urgency" } as Record<string, string>,
  },
} as const;
export type DirTenantCopy = (typeof DIR_TENANT_COPY)[DirTenantLang];
