import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type PbcData = { state: "none" | "locked" | "ok"; canAct: boolean; map: Record<string, string> };
type StatusRow = { item_code: string; status: string; note: string | null };

const EMPTY: PbcData = { state: "none", canAct: false, map: {} };

// FF-11c.2 · Estado de la lista PBC del periodo. period = "YYYY-MM" (input mes) -> p_period_month el dia 1.
// La plantilla de 34 items la pinta el dominio; aqui solo el estado guardado por item (upsert via RPC).
export function useForensePbc(period: string) {
  const [data, setData] = useState<PbcData>(EMPTY);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!period) return setData(EMPTY);
    const { data: d } = await supabase.rpc("get_forense_pbc_status", { p_period_month: `${period}-01` });
    const r = d as { state: string; can_act?: boolean; items?: StatusRow[] } | null;
    if (!r || r.state === "none") return setData(EMPTY);
    if (r.state === "locked") return setData({ ...EMPTY, state: "locked" });
    const map: Record<string, string> = {};
    for (const it of r.items ?? []) map[it.item_code] = it.status;
    setData({ state: "ok", canAct: !!r.can_act, map });
  }, [period]);
  useEffect(() => { void load(); }, [load]);
  const setStatus = useCallback(async (itemCode: string, status: string) => {
    if (!period) return;
    setBusy(true);
    await supabase.rpc("forense_pbc_item_set", { p_period_month: `${period}-01`, p_item_code: itemCode, p_status: status });
    setBusy(false);
    void load();
  }, [period, load]);
  return { data, busy, setStatus };
}
