import { useI18n, type TranslationKey } from "@shared/i18n";
import { BilingualField } from "@shared/components/BilingualField";
import type { LandingConfig } from "@landing/domain/landing.types";

// Títulos/subtítulos custom (home + página de catálogo), bilingües. Vacío → el frontend público cae al título por defecto (i18n).
type K = keyof LandingConfig;
type Row = [K, K, K, K, TranslationKey]; // [tituloEs, subtituloEs, tituloEn, subtituloEn, label]
export const HOME_SECTION_ROWS: Row[] = [
  ["sectionServicesTitle", "sectionServicesSubtitle", "sectionServicesTitleEn", "sectionServicesSubtitleEn", "sectionServices"],
  ["sectionProductsTitle", "sectionProductsSubtitle", "sectionProductsTitleEn", "sectionProductsSubtitleEn", "sectionProducts"],
  ["sectionPackagesTitle", "sectionPackagesSubtitle", "sectionPackagesTitleEn", "sectionPackagesSubtitleEn", "sectionPackages"],
];
export const CATALOG_ROWS: Row[] = [["catalogPageTitle", "catalogPageSubtitle", "catalogPageTitleEn", "catalogPageSubtitleEn", "catalogPageRow"]];

export function LandingConfigSectionsSection({ c, set, rows = HOME_SECTION_ROWS }: {
  c: LandingConfig; set: (p: Partial<LandingConfig>) => void; rows?: Row[];
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-4">
      {rows.map(([tk, sk, tke, ske, labelKey]) => (
        <div key={tk} className="space-y-2">
          <p className="text-sm font-bold text-foreground">{t(labelKey)}</p>
          <BilingualField label={t("sectionTitlePh")} es={c[tk] as string} en={c[tke] as string} onEs={(v) => set({ [tk]: v })} onEn={(v) => set({ [tke]: v })} />
          <BilingualField label={t("sectionSubtitlePh")} es={c[sk] as string} en={c[ske] as string} onEs={(v) => set({ [sk]: v })} onEn={(v) => set({ [ske]: v })} />
          <p className="text-xs text-muted-foreground">{t("sectionTitleHelp")}</p>
        </div>
      ))}
    </div>
  );
}
