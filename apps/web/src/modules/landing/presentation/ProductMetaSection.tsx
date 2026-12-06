import { BilingualField } from "@shared/components/BilingualField";
import { useI18n } from "@shared/i18n";
import type { SectionProps } from "@landing/presentation/product-modal.hooks";

export function ProductMetaSection({ form, set }: SectionProps) {
  const { t } = useI18n();
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "mb-1 block text-sm font-medium text-foreground";
  return (
    <div className="space-y-3">
      <BilingualField label={t("metaTitle")} es={form.metaTitle} en={form.metaTitleEn} onEs={(v) => set("metaTitle", v)} onEn={(v) => set("metaTitleEn", v)} />
      <BilingualField label={t("metaDescription")} es={form.metaDescription} en={form.metaDescriptionEn} onEs={(v) => set("metaDescription", v)} onEn={(v) => set("metaDescriptionEn", v)} multiline rows={2} />
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex items-center gap-2 pb-2 text-sm text-foreground"><input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} /> {t("featured")}</label>
        <label className="block"><span className={lbl}>{t("displayOrder")}</span>
          <input type="number" value={form.displayOrder} onChange={(e) => set("displayOrder", Number(e.target.value))} className={`w-24 ${fld}`} /></label>
      </div>
    </div>
  );
}
