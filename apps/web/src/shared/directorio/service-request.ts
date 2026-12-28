// DIR-3a · Solicitud de servicio (tenant → profesional). Tipos + validación pura (sin Supabase/React).
export interface ServiceRequestInput {
  readonly slug: string;
  readonly serviceType: string;
  readonly detail: string;
  readonly contactPhone: string;
  readonly urgency: string;
}
export const URGENCIES = ["baja", "normal", "alta"] as const;
export type Urgency = (typeof URGENCIES)[number];

// Válida si hay tipo de servicio y un detalle mínimo (10+ caracteres). Teléfono y urgencia son opcionales.
export function validateServiceRequest(i: { serviceType: string; detail: string }): boolean {
  return i.serviceType.trim().length > 0 && i.detail.trim().length >= 10;
}
