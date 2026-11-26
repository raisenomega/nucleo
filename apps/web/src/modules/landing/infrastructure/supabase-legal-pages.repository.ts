import { supabase } from "@shared/lib/supabase";
import type { ILegalPagesRepository, LegalPage, LegalPageInput, Result } from "@landing/domain/legal-page.types";

const ok = (e: { message: string } | null): Result => (e ? { ok: false, error: e.message } : { ok: true });
const SEL = "id,slug,title_es,title_en,content_es,content_en,display_order,is_active";
interface Row { [k: string]: unknown }
const toPage = (r: Row): LegalPage => ({
  id: r.id as string, slug: r.slug as string,
  titleEs: (r.title_es as string) ?? "", titleEn: (r.title_en as string) ?? "",
  contentEs: (r.content_es as string) ?? "", contentEn: (r.content_en as string) ?? "",
  order: (r.display_order as number) ?? 0, active: (r.is_active as boolean) ?? true,
});
const slugify = (s: string) =>
  (s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "termino") + "-" + Math.random().toString(16).slice(2, 6);
const fields = (p: LegalPageInput) => ({ title_es: p.titleEs.trim() || null, title_en: p.titleEn.trim() || null, content_es: p.contentEs.trim() || null, content_en: p.contentEn.trim() || null, is_active: p.active });

export const supabaseLegalPagesRepository: ILegalPagesRepository = {
  async list(): Promise<LegalPage[]> {
    const { data } = await supabase.from("tenant_legal_pages").select(SEL).order("display_order");
    return ((data as Row[] | null) ?? []).map(toPage);
  },
  async create(tenantId, p): Promise<Result> {
    return ok((await supabase.from("tenant_legal_pages").insert({ tenant_id: tenantId, slug: slugify(p.titleEs || p.titleEn), ...fields(p) })).error);
  },
  async update(id, p): Promise<Result> {
    return ok((await supabase.from("tenant_legal_pages").update({ ...fields(p), updated_at: new Date().toISOString() }).eq("id", id)).error);
  },
  async remove(id): Promise<Result> {
    return ok((await supabase.from("tenant_legal_pages").delete().eq("id", id)).error);
  },
};
