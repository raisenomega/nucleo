// DIR-3c · Propuesta del profesional a una solicitud. Tipos + validación pura (sin Supabase/React).
export interface ProposalInput {
  readonly requestId: string;
  readonly scope: string;
  readonly priceAmount: number | null;
  readonly priceNote: string;
  readonly estimatedDays: number | null;
}

// Válida si hay un alcance mínimo (10+ caracteres). Tarifa, nota y días son opcionales.
export function validateProposal(i: { scope: string }): boolean {
  return i.scope.trim().length >= 10;
}
