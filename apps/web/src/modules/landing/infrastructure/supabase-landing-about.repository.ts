import { supabase } from "@shared/lib/supabase";
import type { ILandingAboutRepository, LandingAbout } from "@landing/domain/landing-about.types";
import { LANDING_ABOUT_EMPTY } from "@landing/domain/landing-about.types";
import type { Result } from "@landing/domain/landing.types";

const SEL = "about_title,about_title_en,about_text,about_text_en,about_image_url";
interface Row { [k: string]: unknown }
const toAbout = (r: Row): LandingAbout => ({
  titleEs: (r.about_title as string) ?? "", titleEn: (r.about_title_en as string) ?? "",
  textEs: (r.about_text as string) ?? "", textEn: (r.about_text_en as string) ?? "",
  imageUrl: (r.about_image_url as string) ?? null,
});

// Lee/escribe las columnas about_* directo (RLS por tenant, igual que config/style). get() cae a vacío si las
// columnas aún no existen (pre-migración) → el editor no rompe. UPSERT funciona porque toda NOT NULL tiene default.
export const supabaseLandingAboutRepository: ILandingAboutRepository = {
  async get(): Promise<LandingAbout> {
    const { data, error } = await supabase.from("tenant_landing_config").select(SEL).limit(1);
    if (error) return LANDING_ABOUT_EMPTY;
    const row = (data as Row[] | null)?.[0];
    return row ? toAbout(row) : LANDING_ABOUT_EMPTY;
  },
  async save(tenantId, a): Promise<Result> {
    const { error } = await supabase.from("tenant_landing_config").upsert({
      tenant_id: tenantId, about_title: a.titleEs || null, about_title_en: a.titleEn || null,
      about_text: a.textEs || null, about_text_en: a.textEn || null, about_image_url: a.imageUrl,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  },
};
