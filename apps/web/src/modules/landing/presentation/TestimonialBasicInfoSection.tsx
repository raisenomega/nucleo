import { useI18n } from "@shared/i18n";
import { BilingualField } from "@shared/components/BilingualField";
import { StarRating } from "@landing/presentation/StarRating";
import type { TSectionProps } from "@landing/presentation/testimonial-modal.hooks";

export function TestimonialBasicInfoSection({ form, set }: TSectionProps) {
  const { t } = useI18n();
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "mb-1 block text-sm font-medium text-foreground";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <label className="block"><span className={lbl}>{t("clientName")}</span><input value={form.clientName} onChange={(e) => set("clientName", e.target.value)} className={fld} /></label>
        <label className="block"><span className={lbl}>{t("clientCompany")}</span><input value={form.clientCompany} onChange={(e) => set("clientCompany", e.target.value)} className={fld} /></label>
      </div>
      <BilingualField label={t("clientTitle")} es={form.clientTitle} en={form.clientTitleEn} onEs={(v) => set("clientTitle", v)} onEn={(v) => set("clientTitleEn", v)} />
      <BilingualField label={t("testimonialContent")} es={form.content} en={form.contentEn} onEs={(v) => set("content", v)} onEn={(v) => set("contentEn", v)} multiline />
      <div><span className={lbl}>{t("rating")}</span><StarRating value={form.rating} onChange={(v) => set("rating", v as 1 | 2 | 3 | 4 | 5)} /></div>
    </div>
  );
}
