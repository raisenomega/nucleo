import { useLandingLegal } from "@landing/application/useLandingLegal.hook";
import { supabaseLandingLegalRepository } from "@landing/infrastructure/supabase-landing-legal.repository";
import { useLegalPages } from "@landing/application/useLegalPages.hook";
import { supabaseLegalPagesRepository } from "@landing/infrastructure/supabase-legal-pages.repository";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Legal del tenant por SESION para el preview autenticado. Misma regla que el RPC público (migr R-Legal-fix):
// cada política nace visible por su flag activo (no exige texto); legal_extra = términos a medida visibles (active).
export function usePreviewLegal(): { legal: PublicBrand["legal"]; legalExtra: PublicBrand["legalExtra"] } {
  const { policies } = useLandingLegal(supabaseLandingLegalRepository);
  const { pages } = useLegalPages(supabaseLegalPagesRepository);
  const legal = {
    terms: policies?.termsActive ?? true, privacy: policies?.privacyActive ?? true,
    data: policies?.dataActive ?? true, refund: policies?.refundActive ?? true,
  };
  const legalExtra = (pages ?? []).filter((p) => p.active).map((p) => ({ slug: p.slug, titleEs: p.titleEs, titleEn: p.titleEn }));
  return { legal, legalExtra };
}
