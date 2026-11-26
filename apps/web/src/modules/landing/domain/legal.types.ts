import type { Result } from "@landing/domain/landing.types";

// Políticas legales site-wide del tenant (editables en Settings → Landing → Legal; visibles en el footer público).
export type { Result };
export type LegalKey = "terms" | "privacy" | "data" | "refund";

export interface LegalPolicies {
  termsEs: string; termsEn: string; termsActive: boolean;
  privacyEs: string; privacyEn: string; privacyActive: boolean;
  dataEs: string; dataEn: string; dataActive: boolean;
  refundEs: string; refundEn: string; refundActive: boolean;
}

export interface ILegalRepository {
  get(): Promise<LegalPolicies | null>;
  save(tenantId: string, p: LegalPolicies): Promise<Result>;
}
