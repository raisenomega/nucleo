import type { Result } from "@landing/domain/landing.types";

// Términos legales ADICIONALES (dinámicos) del tenant — aparte de las 4 fijas. Tabla tenant_legal_pages.
export type { Result };
export interface LegalPage { id: string; slug: string; titleEs: string; titleEn: string; contentEs: string; contentEn: string; order: number; active: boolean; }
export interface LegalPageInput { titleEs: string; titleEn: string; contentEs: string; contentEn: string; active: boolean; }

export interface ILegalPagesRepository {
  list(): Promise<LegalPage[]>;
  create(tenantId: string, p: LegalPageInput): Promise<Result>;
  update(id: string, p: LegalPageInput): Promise<Result>;
  remove(id: string): Promise<Result>;
}
