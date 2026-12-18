import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { buildReconciliation, type BsAccount, type OpenItem, type ReconLine } from "@forense/domain/bs-reconciliation";

type BsResp = {
  error?: string; assetsCurrent?: BsAccount[]; assetsNonCurrent?: BsAccount[];
  liabCurrent?: BsAccount[]; liabLongTerm?: BsAccount[]; equity?: BsAccount[];
  summary?: { isBalanced: boolean };
};
type OiResp = { state: string; can_act?: boolean; items?: OpenItem[]; open_total?: number };
export type ReconData = {
  state: "none" | "locked" | "no_gl" | "ok"; canAct: boolean;
  lines: ReconLine[]; openTotal: number; isBalanced: boolean;
};
export type NewItem = { account_code: string; account_name: string; item_description: string; amount: number; expected: string };

const EMPTY: ReconData = { state: "none", canAct: false, lines: [], openTotal: 0, isBalanced: false };

// FF-11a.2 · Conciliacion BS: une get_balance_sheet(asOf) + get_forense_open_items() via dominio, y gestiona
// las partidas abiertas (upsert/act, is_ceo_or_above en la RPC). asOf = fecha de corte del balance.
export function useForenseReconciliation(asOf: string) {
  const [data, setData] = useState<ReconData>(EMPTY);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const [{ data: bsD }, { data: oiD }] = await Promise.all([
      supabase.rpc("get_balance_sheet", { p_as_of_date: asOf }),
      supabase.rpc("get_forense_open_items"),
    ]);
    const oi = oiD as OiResp | null;
    if (!oi || oi.state === "none") return setData(EMPTY);
    if (oi.state === "locked") return setData({ ...EMPTY, state: "locked" });
    const bs = bsD as BsResp | null;
    if (!bs || bs.error) return setData({ ...EMPTY, state: "no_gl", canAct: !!oi.can_act });
    const lines = buildReconciliation(bs, oi.items ?? []);
    setData({ state: "ok", canAct: !!oi.can_act, lines, openTotal: oi.open_total ?? 0, isBalanced: !!bs.summary?.isBalanced });
  }, [asOf]);
  useEffect(() => { void load(); }, [load]);
  const upsert = useCallback(async (n: NewItem) => {
    if (!n.account_code || !n.item_description) return;
    setBusy(true);
    await supabase.rpc("forense_open_item_upsert", {
      p_account_code: n.account_code, p_item_description: n.item_description, p_amount: n.amount,
      p_expected_resolution_date: n.expected || null, p_account_name: n.account_name || null,
    });
    setBusy(false);
    void load();
  }, [load]);
  const act = useCallback(async (id: string, status: string) => {
    setBusy(true);
    await supabase.rpc("forense_open_item_act", { p_id: id, p_status: status });
    setBusy(false);
    void load();
  }, [load]);
  return { data, busy, upsert, act };
}
