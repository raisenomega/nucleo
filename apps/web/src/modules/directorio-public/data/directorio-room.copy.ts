// DIR-4b · Copy ES/EN de la sala de trabajo (deals), compartida por los dos lados (pro + tenant).
export type RoomLang = "es" | "en";
export const DIR_ROOM_COPY = {
  es: {
    roomTitle: "Sala de trabajo", back: "Volver", deals: "Trabajos adjudicados",
    dealsEmpty: "No tienes trabajos adjudicados todavía.", loading: "Cargando…", notFound: "Sala no encontrada.",
    counterpartPro: "Negocio", counterpartTenant: "Profesional", service: "Servicio", scope: "Alcance",
    agreedPrice: "Precio acordado", estDays: "Días estimados", days: "días", open: "Abrir sala",
    messages: "Mensajes", msgEmpty: "Aún no hay mensajes. Escribe el primero.", msgPlaceholder: "Escribe un mensaje…", msgSend: "Enviar", me: "Tú",
    attach: "Adjuntar", attaching: "Subiendo…", attachTooLarge: "Archivo muy grande (máx 10 MB)", download: "Descargar", attachFailed: "No se pudo adjuntar el archivo",
    emitTitle: "Facturación", emit: "Emitir cotización", emitBusy: "Emitiendo…", emitDone: "Cotización emitida. La ves en tu panel de Facturación.", emitErr: "No se pudo emitir la cotización",
    milestones: "Hitos", msAdd: "Agregar", msName: "Nombre del hito", msDue: "Fecha (opcional)", msEmpty: "Sin hitos todavía. Agrega el primero.", msDone: "Hecho", msPending: "Pendiente",
    close: { title: "Entrega y cierre", markDelivered: "Marcar entregado", confirmClose: "Confirmar y cerrar",
      waitingClient: "Esperando que el cliente confirme la entrega.", waitingPro: "El profesional aún no marca la entrega.",
      reviewTitle: "Reseña", reviewPrompt: "¿Cómo fue tu experiencia?", reviewComment: "Comentario (opcional)", reviewSubmit: "Enviar reseña", reviewWaitTenant: "El cliente aún no dejó reseña." },
    stage: { awarded: "Adjudicado", in_progress: "En progreso", delivered: "Entregado", completed: "Completado", cancelled: "Cancelado" } as Record<string, string>,
  },
  en: {
    roomTitle: "Work room", back: "Back", deals: "Awarded work",
    dealsEmpty: "You have no awarded work yet.", loading: "Loading…", notFound: "Room not found.",
    counterpartPro: "Business", counterpartTenant: "Professional", service: "Service", scope: "Scope",
    agreedPrice: "Agreed price", estDays: "Estimated days", days: "days", open: "Open room",
    messages: "Messages", msgEmpty: "No messages yet. Write the first one.", msgPlaceholder: "Write a message…", msgSend: "Send", me: "You",
    attach: "Attach", attaching: "Uploading…", attachTooLarge: "File too large (max 10 MB)", download: "Download", attachFailed: "Couldn't attach the file",
    emitTitle: "Billing", emit: "Issue quote", emitBusy: "Issuing…", emitDone: "Quote issued. You can see it in your Billing panel.", emitErr: "Couldn't issue the quote",
    milestones: "Milestones", msAdd: "Add", msName: "Milestone name", msDue: "Date (optional)", msEmpty: "No milestones yet. Add the first one.", msDone: "Done", msPending: "Pending",
    close: { title: "Delivery & closing", markDelivered: "Mark delivered", confirmClose: "Confirm & close",
      waitingClient: "Waiting for the client to confirm delivery.", waitingPro: "The professional hasn't marked delivery yet.",
      reviewTitle: "Review", reviewPrompt: "How was your experience?", reviewComment: "Comment (optional)", reviewSubmit: "Submit review", reviewWaitTenant: "The client hasn't left a review yet." },
    stage: { awarded: "Awarded", in_progress: "In progress", delivered: "Delivered", completed: "Completed", cancelled: "Cancelled" } as Record<string, string>,
  },
} as const;
export type DirRoomCopy = (typeof DIR_ROOM_COPY)[RoomLang];
