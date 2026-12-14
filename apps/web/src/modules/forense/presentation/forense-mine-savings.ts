import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { fmtMonth, type MonthOpt } from "@forense/presentation/ForenseMonthSelect";

type MonthRow = { month: string; status: string };

// FF-13d.2 · Datos del $ por deducción para "Tu Negocio": meses disponibles (selector) + by_code del mes elegido.
// Reusa get_optimizer_months (lista) + get_forense_deduction_savings(p_period_month) (cifras). Downstream puro.
export function useForenseMineSavings(loc: string) {
  const [months, setMonths] = useState<MonthOpt[]>([]);
  const [sel, setSel] = useState("");
  const [byCode, setByCode] = useState<Record<string, number>>({});
  useEffect(() => {
    void supabase.rpc("get_optimizer_months").then(({ data }) => {
      const r = (Array.isArray(data) ? (data as MonthRow[]) : []).filter((m) => m.status === "ready");
      setMonths(r.map((m) => ({ month: m.month, label: fmtMonth(m.month, loc) })));
      setSel((s) => s || r[0]?.month || "");
    });
  }, [loc]);
  useEffect(() => {
    void supabase.rpc("get_forense_deduction_savings", sel ? { p_period_month: sel } : {})
      .then(({ data }) => setByCode((data as { by_code?: Record<string, number> } | null)?.by_code ?? {}));
  }, [sel]);
  return { months, sel, setSel, byCode };
}
