import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { PmData } from "@forense/domain/policy-manual";

export type PmState = { state: "none" | "locked" | "ok"; data: PmData };
const EMPTY: PmData = { basis: "cash", costing: "weighted_avg", weekly: 40, ot: 1.5, framework: "us_gaap" };

// FF-11f.2 · Manual de Políticas: solo lectura. El manual se DERIVA de los ajustes reales del tenant
// (get_forense_policy_manual: método contable, inventario, nómina). No hay estado nuevo que guardar.
export function useForensePolicyManual() {
  const [res, setRes] = useState<PmState>({ state: "none", data: EMPTY });
  const load = useCallback(async () => {
    const { data } = await supabase.rpc("get_forense_policy_manual");
    const r = data as { state: string; accounting_basis?: string; costing_method?: string; weekly_hours_limit?: number; overtime_multiplier?: number; framework?: string } | null;
    if (!r || r.state === "none") return setRes({ state: "none", data: EMPTY });
    if (r.state === "locked") return setRes({ state: "locked", data: EMPTY });
    setRes({
      state: "ok",
      data: {
        basis: r.accounting_basis ?? "cash", costing: r.costing_method ?? "weighted_avg",
        weekly: Number(r.weekly_hours_limit ?? 40), ot: Number(r.overtime_multiplier ?? 1.5),
        framework: r.framework ?? "us_gaap",
      },
    });
  }, []);
  useEffect(() => { void load(); }, [load]);
  return res;
}
