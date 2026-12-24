import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { BilingualField } from "@shared/components/BilingualField";
import { ImageUploadWithCrop } from "@shared/components/ImageUploadWithCrop";
import { VideoUpload } from "@landing/presentation/VideoUpload";
import type { StyleHeroOverride, StyleOverride } from "@landing/domain/landing-style-overrides.types";

// Editor de la CAPA VISUAL de UN estilo (R-C1 = hero). Cada campo vacío cae a "Ajustes del sitio" (global) vía el
// resolver del front. Preserva backgroundImageUrl/sections del override (los cablean R-C2 por estilo).
const EMPTY: StyleHeroOverride = { title: "", subtitle: "", ctaLabel: "", ctaType: "", ctaHref: "", imageUrl: "", videoUrl: "", titleEn: "", subtitleEn: "", ctaLabelEn: "" };
const s = (v?: string) => v ?? "";

export function StyleOverrideEditor({ value, saving, onSave }: { value: StyleOverride; saving: boolean; onSave: (o: StyleOverride) => void }) {
  const { t } = useI18n();
  const [h, setH] = useState<StyleHeroOverride>({ ...EMPTY, ...value.hero });
  useEffect(() => { setH({ ...EMPTY, ...value.hero }); }, [value.hero]);
  const set = (p: Partial<StyleHeroOverride>) => setH((d) => ({ ...d, ...p }));
  const f = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  return (
    <div className="max-w-3xl space-y-3 rounded-lg border border-border p-4">
      <p className="text-xs text-muted-foreground">{t("swHeroGlobalHint")}</p>
      <BilingualField label={t("heroTitle")} es={s(h.title)} en={s(h.titleEn)} onEs={(v) => set({ title: v })} onEn={(v) => set({ titleEn: v })} />
      <BilingualField label={t("heroSubtitle")} multiline rows={2} es={s(h.subtitle)} en={s(h.subtitleEn)} onEs={(v) => set({ subtitle: v })} onEn={(v) => set({ subtitleEn: v })} />
      <BilingualField label={t("heroCtaLabel")} es={s(h.ctaLabel)} en={s(h.ctaLabelEn)} onEs={(v) => set({ ctaLabel: v })} onEn={(v) => set({ ctaLabelEn: v })} />
      <select value={s(h.ctaType)} onChange={(e) => set({ ctaType: e.target.value })} className={f}>
        <option value="">{t("swInherit")}</option>
        <option value="quote">{t("ctaQuote")}</option><option value="order">{t("ctaOrder")}</option>
        <option value="contact">{t("ctaContact")}</option><option value="custom">{t("ctaCustom")}</option>
      </select>
      {h.ctaType === "custom" && <input value={s(h.ctaHref)} onChange={(e) => set({ ctaHref: e.target.value })} placeholder={t("heroCtaHref")} className={f} />}
      <label className="text-xs font-bold text-muted-foreground">{t("heroImage")}</label>
      <ImageUploadWithCrop entityType="hero" aspectRatio={16 / 9} value={s(h.imageUrl) || null} onUploaded={(u) => set({ imageUrl: u ?? "" })} />
      <label className="text-xs font-bold text-muted-foreground">{t("heroVideoLabel")}</label>
      <VideoUpload value={s(h.videoUrl) || null} onChange={(u) => set({ videoUrl: u ?? "" })} />
      <button type="button" disabled={saving} onClick={() => onSave({ ...value, hero: h })}
        className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">{saving ? t("sending") : t("save")}</button>
    </div>
  );
}
