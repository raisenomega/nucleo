import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { suggestThresholds, type IcThresholds } from "@forense/domain/internal-control";

export type IcData = { state: "none" | "locked" | "ok"; canAct: boolean; hasRow: boolean; dualAuth: number; pettyCash: number; suggested: IcThresholds };
const EMPTY: IcData = { state: "none", canAct: false, hasRow: false, dualAuth: 0, pettyCash: 0, suggested: suggestThresholds(0) };

// FF-11e.2 · Política de control interno del tenant + sugerencia derivada de los ingresos anuales del año
// corriente (get_income_statement 1..12; si no hay acceso/GL → nivel conservador). El contenido COSO es dominio.
export function useForenseInternalControl() {
  const [data, setData] = useState<IcData>(EMPTY);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const year = new Date().getFullYear();
    const [{ data: icp }, { data: is }] = await Promise.all([
      supabase.rpc("get_forense_icp"),
      supabase.rpc("get_income_statement", { p_year: year, p_month_from: 1, p_month_to: 12 }),
    ]);
    const r = icp as { state: string; can_act?: boolean; has_row?: boolean; dual_auth_threshold?: number; petty_cash_limit?: number } | null;
    if (!r || r.state === "none") return setData(EMPTY);
    if (r.state === "locked") return setData({ ...EMPTY, state: "locked" });
    const rev = (is as { totalRevenue?: number } | null)?.totalRevenue ?? 0;
    const suggested = suggestThresholds(rev);
    const hasRow = !!r.has_row;
    setData({
      state: "ok", canAct: !!r.can_act, hasRow,
      dualAuth: hasRow ? Number(r.dual_auth_threshold ?? 0) : suggested.dualAuth,
      pettyCash: hasRow ? Number(r.petty_cash_limit ?? 0) : suggested.pettyCash,
      suggested,
    });
  }, []);
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (dualAuth: number, pettyCash: number) => {
    setBusy(true);
    await supabase.rpc("forense_icp_set", { p_dual_auth: dualAuth, p_petty_cash: pettyCash });
    setBusy(false);
    void load();
  }, [load]);
  return { data, busy, save };
}
