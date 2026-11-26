import type { Result } from "@landing/domain/landing.types";

// Políticas legales site-wide del tenant (editables en Settings → Landing → Legal; visibles en el footer público).
export type { Result };
export type LegalKey = "terms" | "privacy" | "data" | "refund";

export interface LegalPolicies {
  termsEs: string; termsEn: string;
  privacyEs: string; privacyEn: string;
  dataEs: string; dataEn: string;
  refundEs: string; refundEn: string;
}

export interface ILegalRepository {
  get(): Promise<LegalPolicies | null>;
  save(tenantId: string, p: LegalPolicies): Promise<Result>;
}
