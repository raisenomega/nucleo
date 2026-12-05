import { BilingualField } from "@shared/components/BilingualField";
import { useI18n } from "@shared/i18n";
import type { FSectionProps } from "@landing/presentation/faq-modal.hooks";

export function FaqMetaSection({ form, set }: FSectionProps) {
  const { t } = useI18n();
  const fld = "rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "mb-1 block text-sm font-medium text-foreground";
  return (
    <div className="space-y-3">
      <BilingualField label={t("category")} es={form.category} en={form.categoryEn} onEs={(v) => set("category", v)} onEn={(v) => set("categoryEn", v)} />
      <div className="flex flex-wrap items-end gap-4">
        <label className="block"><span className={lbl}>{t("displayOrder")}</span><input type="number" value={form.displayOrder} onChange={(e) => set("displayOrder", Number(e.target.value))} className={`w-24 ${fld}`} /></label>
        <label className="flex items-center gap-2 pb-2 text-sm text-foreground"><input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} /> {t("active")}</label>
      </div>
    </div>
  );
}
