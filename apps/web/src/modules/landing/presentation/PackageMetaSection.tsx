import { BilingualField } from "@shared/components/BilingualField";
import { useI18n } from "@shared/i18n";
import type { PkgSectionProps } from "@landing/presentation/package-modal.hooks";

export function PackageMetaSection({ form, set }: PkgSectionProps) {
  const { t } = useI18n();
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "mb-1 block text-sm font-medium text-foreground";
  return (
    <div className="space-y-3">
      <BilingualField label={t("metaTitle")} es={form.metaTitle} en={form.metaTitleEn} onEs={(v) => set("metaTitle", v)} onEn={(v) => set("metaTitleEn", v)} />
      <BilingualField label={t("metaDescription")} es={form.metaDescription} en={form.metaDescriptionEn} onEs={(v) => set("metaDescription", v)} onEn={(v) => set("metaDescriptionEn", v)} multiline rows={2} />
      <label className="block"><span className={lbl}>{t("displayOrder")}</span>
        <input type="number" value={form.displayOrder} onChange={(e) => set("displayOrder", Number(e.target.value))} className={`w-24 ${fld}`} /></label>
    </div>
  );
}
