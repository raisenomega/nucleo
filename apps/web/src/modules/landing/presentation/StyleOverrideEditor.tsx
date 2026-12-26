import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { BilingualField } from "@shared/components/BilingualField";
import { ImageUploadWithCrop } from "@shared/components/ImageUploadWithCrop";
import { VideoUpload } from "@landing/presentation/VideoUpload";
import { StyleSectionManager } from "@landing/presentation/StyleSectionManager";
import { HeroMediaField } from "@landing/presentation/HeroMediaField";
import type { StyleHeroOverride, StyleOverride, SectionToggle, HeroMediaItem } from "@landing/domain/landing-style-overrides.types";
import { DEFAULT_SECTIONS, mergeSections } from "@landing/domain/landing-style-overrides.types";
import type { LandingStyle } from "@landing/domain/landing-style.types";

// Editor de la CAPA VISUAL de UN estilo: hero (campo vacío cae a "Ajustes del sitio" global vía el resolver) +
// secciones (on/off + orden; DEFAULT = composición actual del estilo, byte-equivalente). Preserva backgroundImageUrl.
const EMPTY: StyleHeroOverride = { title: "", subtitle: "", ctaLabel: "", ctaType: "", ctaHref: "", imageUrl: "", videoUrl: "", titleEn: "", subtitleEn: "", ctaLabelEn: "" };
const s = (v?: string) => v ?? "";
// Campos de hero que cada estilo renderiza (verificado vs el hero vivo): ocultamos los inputs que el estilo ignora; el valor guardado de un campo oculto se preserva en onSave.
const CAPS: Record<LandingStyle, { text: boolean; cta: boolean; image: boolean; video: boolean }> = {
  clasico: { text: true, cta: true, image: true, video: true }, moderno: { text: true, cta: true, image: false, video: false }, minimal: { text: true, cta: false, image: false, video: false },
  boutique: { text: false, cta: false, image: false, video: false }, corporativo: { text: true, cta: false, image: true, video: false },
};

export function StyleOverrideEditor({ style, value, saving, onSave }: { style: LandingStyle; value: StyleOverride; saving: boolean; onSave: (o: StyleOverride) => void }) {
  const { t } = useI18n();
  const [h, setH] = useState<StyleHeroOverride>({ ...EMPTY, ...value.hero });
  const [secs, setSecs] = useState<SectionToggle[]>(value.sections ? mergeSections(value.sections, DEFAULT_SECTIONS[style] ?? []) : (DEFAULT_SECTIONS[style] ?? []));
  const [media, setMedia] = useState<HeroMediaItem[]>(value.heroMedia ?? []);
  const [bg, setBg] = useState<string>(value.backgroundImageUrl ?? "");
  useEffect(() => { setH({ ...EMPTY, ...value.hero }); setSecs(value.sections ? mergeSections(value.sections, DEFAULT_SECTIONS[style] ?? []) : (DEFAULT_SECTIONS[style] ?? [])); setMedia(value.heroMedia ?? []); setBg(value.backgroundImageUrl ?? ""); }, [value.hero, value.sections, value.heroMedia, value.backgroundImageUrl, style]);
  const set = (p: Partial<StyleHeroOverride>) => setH((d) => ({ ...d, ...p }));
  const f = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const caps = CAPS[style];
  return (
    <div className="max-w-3xl space-y-3 rounded-lg border border-border p-4">
      {(caps.text || caps.cta || caps.image || caps.video) && <p className="text-xs text-muted-foreground">{t("swHeroGlobalHint")}</p>}
      {caps.text && <>
        <BilingualField label={t("heroTitle")} es={s(h.title)} en={s(h.titleEn)} onEs={(v) => set({ title: v })} onEn={(v) => set({ titleEn: v })} />
        <BilingualField label={t("heroSubtitle")} multiline rows={2} es={s(h.subtitle)} en={s(h.subtitleEn)} onEs={(v) => set({ subtitle: v })} onEn={(v) => set({ subtitleEn: v })} />
      </>}
      {caps.cta && <>
        <BilingualField label={t("heroCtaLabel")} es={s(h.ctaLabel)} en={s(h.ctaLabelEn)} onEs={(v) => set({ ctaLabel: v })} onEn={(v) => set({ ctaLabelEn: v })} />
        <select value={s(h.ctaType)} onChange={(e) => set({ ctaType: e.target.value })} className={f}>
          <option value="">{t("swInherit")}</option>
          <option value="quote">{t("ctaQuote")}</option><option value="order">{t("ctaOrder")}</option>
          <option value="contact">{t("ctaContact")}</option><option value="custom">{t("ctaCustom")}</option>
        </select>
        {h.ctaType === "custom" && <input value={s(h.ctaHref)} onChange={(e) => set({ ctaHref: e.target.value })} placeholder={t("heroCtaHref")} className={f} />}
      </>}
      {caps.image && <>
        <label className="text-xs font-bold text-muted-foreground">{t("heroImage")}</label>
        <ImageUploadWithCrop entityType="hero" aspectRatio={16 / 9} value={s(h.imageUrl) || null} onUploaded={(u) => set({ imageUrl: u ?? "" })} />
      </>}
      {caps.video && <>
        <label className="text-xs font-bold text-muted-foreground">{t("heroVideoLabel")}</label>
        <VideoUpload value={s(h.videoUrl) || null} onChange={(u) => set({ videoUrl: u ?? "" })} />
      </>}
      {style === "moderno" && <>
        <label className="text-xs font-bold text-muted-foreground">{t("swHeroMedia")}</label>
        <p className="text-xs text-muted-foreground">{t("swHeroMediaHint")}</p>
        <HeroMediaField value={media} onChange={setMedia} />
      </>}
      {(style === "moderno" || style === "clasico") && <>
        <label className="text-xs font-bold text-muted-foreground">{t("swBackground")}</label>
        <p className="text-xs text-muted-foreground">{t("swBackgroundHint")}</p>
        <ImageUploadWithCrop entityType="landing-bg" aspectRatio={16 / 9} value={bg || null} onUploaded={(u) => setBg(u ?? "")} />
      </>}
      {secs.length > 0 && <>
        <label className="text-xs font-bold text-muted-foreground">{t("swSections")}</label>
        <p className="text-xs text-muted-foreground">{t("swSectionsHint")}</p>
        <StyleSectionManager value={secs} onChange={setSecs} />
      </>}
      <button type="button" disabled={saving} onClick={() => onSave({ ...value, hero: h, sections: secs, heroMedia: media, backgroundImageUrl: bg || null })}
        className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">{saving ? t("sending") : t("save")}</button>
    </div>
  );
}
