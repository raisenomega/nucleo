import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type DefItem = {
  code: string; title: string; risk: string; statute_citation: string | null;
  basis_amount: number | null; savings_estimate: number; status: string; provenance: string | null;
};
export type DefData = {
  state: string; period?: string;
  content?: { items: DefItem[]; total_savings: number; count: number }; built_at?: string;
};

// FF-10b.2 · Expediente de defensa del mes: leer (get_forense_defense) + armar (forense_build_defense, que
// ensambla de las recomendaciones aprobadas). month viene del selector de ForenseActions (uno solo).
export function useForenseDefense(month: string) {
  const [data, setData] = useState<DefData>({ state: "none" });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    void supabase.rpc("get_forense_defense", month ? { p_period_month: month } : {})
      .then(({ data: d }) => setData((d as DefData) ?? { state: "none" }));
  }, [month]);
  useEffect(() => { load(); }, [load]);
  const build = useCallback(async () => {
    if (!month) return;
    setBusy(true);
    await supabase.rpc("forense_build_defense", { p_period_month: month });
    setBusy(false);
    load();
  }, [month, load]);
  return { data, busy, build };
}
