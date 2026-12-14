import { useEffect, useMemo, useState } from "react";
import { Lock, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForenseMonthSelect, fmtMonth, type MonthOpt } from "@forense/presentation/ForenseMonthSelect";
import { ForenseValueTile } from "@forense/presentation/ForenseValueTile";

type Summary =
  | { state: "none" }
  | { state: "locked"; period: string }
  | { state: "unlocked"; period: string; month_savings: number; ytd_savings: number; deductions_count: number };
type MonthRow = { month: string; status: string };

// FF-13d (alineado a maqueta A2) · Bloque 3: VALOR DEL MES — AHORRO ESTIMADO. 3 tiles (ahorro al someter /
// acumulado YTD / vías que cualificas) + selector de mes: el dueño elige y ve los datos reales de ESE mes.
// Downstream puro: get_forense_value_summary(p_period_month). No revela subsidia al tenant.
export function ForenseValueCard() {
  const { t, locale } = useI18n();
  const loc = locale === "en" ? "en-US" : "es-ES";
  const [months, setMonths] = useState<MonthOpt[]>([]);
  const [sel, setSel] = useState<string>("");
  const [sum, setSum] = useState<Summary | null>(null);
  useEffect(() => {
    void supabase.rpc("get_optimizer_months").then(({ data }) => {
      const ready = (Array.isArray(data) ? (data as MonthRow[]) : []).filter((m) => m.status === "ready");
      setMonths(ready.map((m) => ({ month: m.month, label: fmtMonth(m.month, loc) })));
      setSel((s) => s || ready[0]?.month || "");
    });
  }, [loc]);
  useEffect(() => {
    void supabase.rpc("get_forense_value_summary", sel ? { p_period_month: sel } : {})
      .then(({ data }) => setSum((data as Summary) ?? { state: "none" }));
  }, [sel]);
  const money = useMemo(() => (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n), []);
  if (!sum || sum.state === "none") return null;
  return (
    <div className="rounded-2xl border border-border bg-emerald-50 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-700" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">{t("forenseValueTitle")}</span>
        </div>
        <div className="flex items-center gap-2">
          {sum.state === "unlocked" && <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">{t("forenseValueUnlocked")}</span>}
          {months.length > 0 && <ForenseMonthSelect value={sel} options={months} onChange={setSel} />}
        </div>
      </div>
      {sum.state === "locked" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Lock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-bold text-foreground">{t("forenseValueLockedTitle")}</span>
          <Link to="/planes" className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{t("forenseValueUnlock")}</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <ForenseValueTile label={t("forenseValueMonth")} value={money(sum.month_savings)} />
            <ForenseValueTile label={t("forenseValueYtd")} value={money(sum.ytd_savings)} />
            <ForenseValueTile label={t("forenseValueDeductions")} value={String(sum.deductions_count)} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{t("forenseValueDraft")}</p>
        </>
      )}
    </div>
  );
}
