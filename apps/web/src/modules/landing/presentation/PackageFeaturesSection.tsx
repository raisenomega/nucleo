import { useI18n } from "@shared/i18n";
import type { PkgSectionProps } from "@landing/presentation/package-modal.hooks";

export function PackageFeaturesSection({ form, set }: PkgSectionProps) {
  const { t } = useI18n();
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "mb-1 block text-sm font-medium text-foreground";
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block"><span className={lbl}>{t("features")}</span>
          <textarea value={form.featuresList.join("\n")} onChange={(e) => set("featuresList", e.target.value.split("\n"))} rows={4} placeholder={t("featuresHelp")} className={fld} /></label>
        <label className="block"><span className={lbl}>{t("features")} · {t("i18nFieldEn")}</span>
          <textarea value={form.featuresListEn.join("\n")} onChange={(e) => set("featuresListEn", e.target.value.split("\n"))} rows={4} placeholder={t("featuresHelp")} className={fld} /></label>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{t("featuresHelp")}</p>
    </div>
  );
}
