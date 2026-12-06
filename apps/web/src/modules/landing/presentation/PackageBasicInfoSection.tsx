import { SlugInput } from "@shared/components/SlugInput";
import { MarkdownEditor } from "@shared/components/MarkdownEditor";
import { BilingualField } from "@shared/components/BilingualField";
import { useI18n } from "@shared/i18n";
import type { PkgSectionProps } from "@landing/presentation/package-modal.hooks";

export function PackageBasicInfoSection({ form, set }: PkgSectionProps) {
  const { t } = useI18n();
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "mb-1 block text-sm font-medium text-foreground";
  return (
    <div className="space-y-3">
      <SlugInput name={form.name} slug={form.slug} onName={(v) => set("name", v)} onSlug={(v) => set("slug", v)} />
      <label className="block"><span className={lbl}>{t("nameLabel")} · {t("i18nFieldEn")}</span>
        <input value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} className={fld} /></label>
      <BilingualField label={t("badgeLabel")} es={form.badgeLabel} en={form.badgeLabelEn} onEs={(v) => set("badgeLabel", v)} onEn={(v) => set("badgeLabelEn", v)} />
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex items-center gap-2 pb-2 text-sm text-foreground"><input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} /> {t("active")}</label>
        <label className="flex items-center gap-2 pb-2 text-sm text-foreground"><input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} /> {t("featured")}</label>
      </div>
      <BilingualField label={t("shortDescription")} es={form.shortDescription} en={form.shortDescriptionEn} onEs={(v) => set("shortDescription", v)} onEn={(v) => set("shortDescriptionEn", v)} />
      <div className="grid gap-2 sm:grid-cols-2">
        <div><span className={lbl}>{t("longDescription")}</span><MarkdownEditor value={form.longDescription} onChange={(v) => set("longDescription", v)} /></div>
        <div><span className={lbl}>{t("longDescription")} · {t("i18nFieldEn")}</span><MarkdownEditor value={form.longDescriptionEn} onChange={(v) => set("longDescriptionEn", v)} /></div>
      </div>
    </div>
  );
}
