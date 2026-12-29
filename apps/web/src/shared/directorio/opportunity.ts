// DIR-6a · Oportunidad (bolsa inversa): el tenant publica una necesidad ABIERTA (service_requests.is_open=true,
// sin profesional). Tipos + validación pura (sin Supabase/React). El lado pro la verá por categoría en DIR-6b.
export interface OpportunityInput {
  readonly category: string;
  readonly serviceType: string;
  readonly detail: string;
  readonly urgency: string;
}

// Válida si hay categoría, tipo de servicio y un detalle mínimo (10+ caracteres).
export function validateOpportunity(i: { category: string; serviceType: string; detail: string }): boolean {
  return i.category.trim().length > 0 && i.serviceType.trim().length > 0 && i.detail.trim().length >= 10;
}
