import { useState } from "react";
import { ChevronDown, Lock, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import type { Eligibility } from "@forense/domain/forense-eligibility";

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
  eligibility?: Eligibility | null;
}

const RISK: Record<string, string> = {
  conservative: "bg-emerald-50 text-emerald-700",
  moderate: "bg-amber-50 text-amber-700",
  aggressive: "bg-red-50 text-red-700",
  gray_zone: "bg-muted text-muted-foreground",
};

// Fila acordeón: colapsada = título + badges (+ chip $ si el paquete lo cuantificó); al desplegar, detalle +
// base legal (procedencia) + cifra real de ahorro (FF-13d.1) o candado si no hay dato/desbloqueo.
export function ForenseDeductionRow({ d, active, savings }: { d: Deduction; active: boolean; savings?: number }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const hasSavings = typeof savings === "number" && savings > 0;
  const riskKey = `forenseDedRisk_${d.risk}` as TranslationKey;
  const catKey = `forenseDedCat_${d.category}` as TranslationKey;
  return (
    <div className="rounded-2xl border border-border bg-card">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full flex-wrap items-center gap-2 p-5 text-left">
        <span className="text-sm font-bold text-foreground">{d.title}</span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{t(catKey)}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${RISK[d.risk] ?? "bg-muted text-muted-foreground"}`}>{t(riskKey)}</span>
        {d.cpaReview && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("forenseDedCpa")}</span>}
        <span className="ml-auto flex items-center gap-2">
          {hasSavings && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">{formatCurrency(savings)}</span>}
          <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && (
        <div className="space-y-2 px-5 pb-5">
          <p className="text-sm text-muted-foreground">{d.description}</p>
          {d.formula && <p className="text-xs text-muted-foreground">{d.formula}</p>}
          <div className="text-xs font-bold text-foreground">{t("forenseDedCite")}: {d.citation}{d.subSection ? ` · ${d.subSection}` : ""}</div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            {hasSavings ? <TrendingUp className="h-4 w-4 text-emerald-700" /> : <Lock className="h-4 w-4 text-muted-foreground" />}
            <span className="text-xs font-bold text-foreground">{t("forenseDedSavingsLabel")}</span>
            {hasSavings ? (
              <span className="text-sm font-bold text-emerald-700">{formatCurrency(savings)}</span>
            ) : active ? (
              <span className="text-xs text-muted-foreground">{t("forenseDedSavingsSoon")}</span>
            ) : (
              <Link to="/planes" className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                {t("forenseDedUnlock")}
              </Link>
            )}
          </div>
          {hasSavings && <p className="text-xs text-muted-foreground">{t("forenseDedSavingsDraft")}</p>}
          {!active && !hasSavings && <p className="text-xs text-muted-foreground">{t("forenseDedUnlockMsg")}</p>}
        </div>
      )}
    </div>
  );
}
