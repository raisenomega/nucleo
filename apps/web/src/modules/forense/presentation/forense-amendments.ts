import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type AmdItem = {
  id: string; description: string; amount: number; account: string | null;
  severity: string | null; status: string;
};
export type AmdData = { state: string; period?: string; can_act?: boolean; items?: AmdItem[] };

// FF-10b.2 · Borradores de enmiendas del mes: leer + generar (de findings[] del paquete) + accion
// (marcar presentada/descartada, is_ceo_or_above). month viene del selector de ForenseActions.
export function useForenseAmendments(month: string) {
  const [data, setData] = useState<AmdData>({ state: "none" });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    void supabase.rpc("get_forense_amendments", month ? { p_period_month: month } : {})
      .then(({ data: d }) => setData((d as AmdData) ?? { state: "none" }));
  }, [month]);
  useEffect(() => { load(); }, [load]);
  const build = useCallback(async () => {
    if (!month) return;
    setBusy(true);
    await supabase.rpc("forense_build_amendments", { p_period_month: month });
    setBusy(false);
    load();
  }, [month, load]);
  const act = useCallback(async (id: string, action: string) => {
    setBusy(true);
    await supabase.rpc("forense_amendment_act", { p_id: id, p_action: action });
    setBusy(false);
    load();
  }, [load]);
  return { data, busy, build, act };
}
