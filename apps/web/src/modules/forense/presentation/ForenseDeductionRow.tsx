import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";

export interface Deduction {
  code: string;
  jurisdiction: string;
  category: string;
  title: string;
  description: string;
  citation: string;
  subSection: string | null;
  risk: string;
  formula: string | null;
  cpaReview: boolean;
}

const RISK: Record<string, string> = {
  conservative: "bg-emerald-50 text-emerald-700",
  moderate: "bg-amber-50 text-amber-700",
  aggressive: "bg-red-50 text-red-700",
  gray_zone: "bg-muted text-muted-foreground",
};

// Tarjeta de una deducción del catálogo (referencia legal-first). La cita del estatuto ES la procedencia.
export function ForenseDeductionRow({ d }: { d: Deduction }) {
  const { t } = useI18n();
  const riskKey = `forenseDedRisk_${d.risk}` as TranslationKey;
  const catKey = `forenseDedCat_${d.category}` as TranslationKey;
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold text-foreground">{d.title}</span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{t(catKey)}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${RISK[d.risk] ?? "bg-muted text-muted-foreground"}`}>
          {t(riskKey)}
        </span>
        {d.cpaReview && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("forenseDedCpa")}</span>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{d.description}</p>
      {d.formula && <p className="mt-1 text-xs text-muted-foreground">{d.formula}</p>}
      <div className="mt-2 text-xs font-bold text-foreground">
        {t("forenseDedCite")}: {d.citation}
        {d.subSection ? ` · ${d.subSection}` : ""}
      </div>
    </div>
  );
}
