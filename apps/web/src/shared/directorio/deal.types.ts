// DIR-4 · Tipos de la sala de trabajo (deals): resumen/detalle, mensajes, hitos. Separado de professional.types
// para respetar el tope de 75 líneas por archivo.

// DIR-4b · Resumen del deal (listas) + detalle (vista de la sala).
export interface DealSummary {
  readonly id: string; readonly stage: string; readonly agreedPrice: number | null; readonly awardedAt: string;
  readonly serviceType: string; readonly professionalName: string; readonly professionalSlug: string; readonly tenantName: string;
}
export interface DealDetail extends DealSummary {
  readonly completedAt: string | null; readonly grantsGlAccess: boolean;
  readonly detail: string; readonly category: string;
  readonly scope: string; readonly priceNote: string; readonly estimatedDays: number | null;
}

// DIR-4c · Mensaje in-house atado al deal (mine = lo envió el caller, resuelto en el servidor).
// DIR-4e·R2 · attachmentPath/Name = adjunto opcional (bucket privado deal-attachments); null si es solo texto.
export interface DealMessage {
  readonly id: string; readonly body: string; readonly createdAt: string; readonly mine: boolean;
  readonly attachmentPath: string | null; readonly attachmentName: string | null;
}

// DIR-4d · Hito/milestone de la sala (checklist de avance compartido por las partes).
export interface DealMilestone {
  readonly id: string; readonly name: string; readonly dueDate: string | null; readonly status: string; readonly completedAt: string | null;
}

// DIR-4f · Reseña del tenant al profesional tras completar el deal (alimenta su rating público).
export interface DealReview {
  readonly rating: number; readonly comment: string; readonly createdAt: string;
}

// DIR-R34 · Reseña pública con la identidad del reseñador (logo + nombre del tenant), estilo Google Business.
export interface ProfessionalReview extends DealReview {
  readonly reviewerName: string; readonly reviewerLogo: string | null;
}
