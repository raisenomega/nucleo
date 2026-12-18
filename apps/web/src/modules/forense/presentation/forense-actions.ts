import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { fmtMonth, type MonthOpt } from "@forense/presentation/ForenseMonthSelect";

export type RecItem = {
  id: string; code: string; title: string; risk: string; status: string;
  savings_estimate: number; statute_citation: string | null; requires_cpa: boolean;
};
export type RecData = { state: string; period?: string; mode?: string; can_act?: boolean; items?: RecItem[] };
type MonthRow = { month: string; status: string };

// FF-10a.2 · Recomendaciones ejecutables del mes: meses ready (selector) + generar (deriva del paquete
// sellado) + accion dura (aprobar/rechazar/ejecutar con consentimiento CPA). Candado identico al paquete.
export function useForenseActions(loc: string) {
  const [months, setMonths] = useState<MonthOpt[]>([]);
  const [sel, setSel] = useState("");
  const [data, setData] = useState<RecData>({ state: "none" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void supabase.rpc("get_optimizer_months").then(({ data: d }) => {
      const r = (Array.isArray(d) ? (d as MonthRow[]) : []).filter((m) => m.status === "ready");
      setMonths(r.map((m) => ({ month: m.month, label: fmtMonth(m.month, loc) })));
      setSel((s) => s || r[0]?.month || "");
    });
  }, [loc]);
  const load = useCallback(() => {
    void supabase.rpc("get_forense_recommendations", sel ? { p_period_month: sel } : {})
      .then(({ data: d }) => setData((d as RecData) ?? { state: "none" }));
  }, [sel]);
  useEffect(() => { load(); }, [load]);
  const generate = useCallback(async () => {
    if (!sel) return;
    setBusy(true);
    await supabase.rpc("forense_generate_recommendations", { p_period_month: sel });
    setBusy(false);
    load();
  }, [sel, load]);
  const act = useCallback(async (id: string, action: string, reason: string | null, cpaAck: boolean) => {
    setBusy(true);
    await supabase.rpc("forense_recommendation_act", { p_id: id, p_action: action, p_reason: reason, p_cpa_ack: cpaAck });
    setBusy(false);
    load();
  }, [load]);
  return { months, sel, setSel, data, busy, generate, act };
}
