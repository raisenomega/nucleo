import { supabase } from "@shared/lib/supabase";
import type { ILegalRepository, LegalPolicies, Result } from "@landing/domain/legal.types";

const ok = (e: { message: string } | null): Result => (e ? { ok: false, error: e.message } : { ok: true });
const SEL = "legal_terms_es,legal_terms_en,legal_privacy_es,legal_privacy_en,legal_data_es,legal_data_en,legal_refund_es,legal_refund_en";
interface Row { [k: string]: unknown }
const g = (r: Row, k: string) => (r[k] as string) ?? "";
const toP = (r: Row): LegalPolicies => ({
  termsEs: g(r, "legal_terms_es"), termsEn: g(r, "legal_terms_en"),
  privacyEs: g(r, "legal_privacy_es"), privacyEn: g(r, "legal_privacy_en"),
  dataEs: g(r, "legal_data_es"), dataEn: g(r, "legal_data_en"),
  refundEs: g(r, "legal_refund_es"), refundEn: g(r, "legal_refund_en"),
});
const n = (s: string) => (s.trim() ? s.trim() : null);
const fromP = (p: LegalPolicies) => ({
  legal_terms_es: n(p.termsEs), legal_terms_en: n(p.termsEn),
  legal_privacy_es: n(p.privacyEs), legal_privacy_en: n(p.privacyEn),
  legal_data_es: n(p.dataEs), legal_data_en: n(p.dataEn),
  legal_refund_es: n(p.refundEs), legal_refund_en: n(p.refundEn),
  legal_updated_at: new Date().toISOString(),
});

// Lee/escribe las columnas legal_* de tenant_landing_config (la fila siempre existe por seed → UPDATE directo).
export const supabaseLandingLegalRepository: ILegalRepository = {
  async get(): Promise<LegalPolicies | null> {
    const { data } = await supabase.from("tenant_landing_config").select(SEL).limit(1);
    const row = (data as Row[] | null)?.[0];
    return row ? toP(row) : null;
  },
  async save(tenantId, p): Promise<Result> {
    return ok((await supabase.from("tenant_landing_config").update(fromP(p)).eq("tenant_id", tenantId)).error);
  },
};
