import { Lock } from "lucide-react";
import { Link } from "@tanstack/react-router";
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
// El cliente ve QUÉ es (gratis); la cifra de ahorro en SU caso va candada tras el Optimizer (motor FF-6).
export function ForenseDeductionRow({ d, active }: { d: Deduction; active: boolean }) {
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
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Lock className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-bold text-foreground">{t("forenseDedSavingsLabel")}</span>
        {active ? (
          <span className="text-xs text-muted-foreground">{t("forenseDedSavingsSoon")}</span>
        ) : (
          <Link to="/planes" className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
            {t("forenseDedUnlock")}
          </Link>
        )}
      </div>
      {!active && <p className="mt-1 text-xs text-muted-foreground">{t("forenseDedUnlockMsg")}</p>}
    </div>
  );
}
