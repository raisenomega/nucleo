import { useI18n } from "@shared/i18n";
import { ImageUploadWithCrop } from "@shared/components/ImageUploadWithCrop";
import { BilingualField } from "@shared/components/BilingualField";
import { VideoUpload } from "@landing/presentation/VideoUpload";
import type { LandingConfig, CtaType } from "@landing/domain/landing.types";

export function LandingConfigHeroSection({ c, set }: { c: LandingConfig; set: (p: Partial<LandingConfig>) => void }) {
  const { t } = useI18n();
  const f = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  return (
    <div className="space-y-3">
      <BilingualField label={t("heroTitle")} es={c.heroTitle} en={c.heroTitleEn} onEs={(v) => set({ heroTitle: v })} onEn={(v) => set({ heroTitleEn: v })} />
      <BilingualField label={t("heroSubtitle")} es={c.heroSubtitle} en={c.heroSubtitleEn} onEs={(v) => set({ heroSubtitle: v })} onEn={(v) => set({ heroSubtitleEn: v })} />
      <p className="text-xs text-muted-foreground">{t("heroSubtitleHint")}</p>
      <BilingualField label={t("heroCtaLabel")} es={c.heroCtaLabel} en={c.heroCtaLabelEn} onEs={(v) => set({ heroCtaLabel: v })} onEn={(v) => set({ heroCtaLabelEn: v })} />
      <p className="text-xs text-muted-foreground">{t("heroCtaEmptyHint")}</p>
      <select value={c.heroCtaType} onChange={(e) => set({ heroCtaType: e.target.value as CtaType })} className={f}>
        <option value="quote">{t("ctaQuote")}</option><option value="order">{t("ctaOrder")}</option>
        <option value="contact">{t("ctaContact")}</option><option value="custom">{t("ctaCustom")}</option>
      </select>
      {c.heroCtaType === "custom" && <input value={c.heroCtaHref} onChange={(e) => set({ heroCtaHref: e.target.value })} placeholder={t("heroCtaHref")} className={f} />}
      <label className="text-xs font-bold text-muted-foreground">{t("heroImage")}</label>
      <ImageUploadWithCrop entityType="hero" aspectRatio={16 / 9} value={c.heroImageUrl} onUploaded={(u) => set({ heroImageUrl: u })} />
      <label className="text-xs font-bold text-muted-foreground">{t("heroVideoLabel")}</label>
      <VideoUpload value={c.heroVideoUrl} onChange={(u) => set({ heroVideoUrl: u })} />
      <p className="text-xs text-muted-foreground">{t("heroVideoHelper")}</p>
    </div>
  );
}
