import { useEffect, useState } from "react";
import { Lock, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";

type Summary =
  | { state: "none" }
  | { state: "locked"; period: string }
  | { state: "unlocked"; period: string; month_savings: number; ytd_savings: number; deductions_count: number };

// FF-13d · Bloque 3 del Resumen (maqueta A2): el VALOR/AHORRO cuantificado. Downstream puro — lee el reader
// agregado get_forense_value_summary (gate idéntico al paquete). Desbloqueado = cifra verde; bloqueado = CTA.
export function ForenseValueCard() {
  const { t, locale } = useI18n();
  const [sum, setSum] = useState<Summary | null>(null);
  useEffect(() => {
    void supabase.rpc("get_forense_value_summary").then(({ data }) => setSum((data as Summary) ?? { state: "none" }));
  }, []);
  if (!sum || sum.state === "none") return null;
  const loc = locale === "en" ? "en-US" : "es-ES";
  const money = (n: number) => new Intl.NumberFormat(loc, { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
  if (sum.state === "locked") {
    return (
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-2 flex items-center gap-2">
          <Lock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-bold text-foreground">{t("forenseValueLockedTitle")}</span>
        </div>
        <p className="mb-3 text-sm text-muted-foreground">{t("forenseValueLockedMsg")}</p>
        <Link to="/planes" className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
          {t("forenseValueUnlock")}
        </Link>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-border bg-emerald-50 p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-700" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">{t("forenseValueTitle")}</span>
        </div>
        <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">{t("forenseValueUnlocked")}</span>
      </div>
      <div className="text-3xl font-bold text-emerald-700">{money(sum.month_savings)}</div>
      <div className="mt-1 text-xs font-bold text-emerald-700">{t("forenseValueMonth")}</div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 border-t border-emerald-200 pt-3 text-sm">
        <span className="font-bold text-foreground">
          {money(sum.ytd_savings)} <span className="font-normal text-muted-foreground">{t("forenseValueYtd")}</span>
        </span>
        <span className="font-bold text-foreground">
          {sum.deductions_count} <span className="font-normal text-muted-foreground">{t("forenseValueDeductions")}</span>
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("forenseValueDraft")}</p>
    </div>
  );
}
