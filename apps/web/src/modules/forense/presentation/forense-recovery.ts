import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type RecoveryItem = {
  id: string; period_month: string | null; source_code: string | null;
  recovered_amount: number; fee_amount: number; status: string;
  confirmed_at: string; note: string | null;
};
export type RecoveryData = {
  state: string; can_act?: boolean; items?: RecoveryItem[];
  fees_pending?: number; fees_charged?: number;
};

// FF-10c.2 · Fee de performance 15%: ledger de recuperaciones del tenant. Confirmar reintegro (congela fee),
// cobrar el fee via Checkout de plataforma (Stripe-desde-Postgres), anular lo aun no cobrado. is_ceo_or_above.
export function useForenseRecovery() {
  const [data, setData] = useState<RecoveryData>({ state: "none" });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    void supabase.rpc("get_forense_recovery").then(({ data: d }) => setData((d as RecoveryData) ?? { state: "none" }));
  }, []);
  useEffect(() => { load(); }, [load]);
  const confirm = useCallback(async (amount: number, note: string) => {
    if (!(amount > 0)) return;
    setBusy(true);
    await supabase.rpc("forense_confirm_recovery", { p_recovered_amount: amount, p_note: note || null });
    setBusy(false);
    load();
  }, [load]);
  const voidItem = useCallback(async (id: string) => {
    setBusy(true);
    await supabase.rpc("forense_recovery_act", { p_id: id, p_action: "void" });
    setBusy(false);
    load();
  }, [load]);
  const payFee = useCallback(async (id: string) => {
    setBusy(true);
    const { data: d } = await supabase.rpc("platform_recovery_fee_checkout",
      { p_recovery_id: id, p_return_origin: window.location.origin });
    setBusy(false);
    const url = (d as { checkout_url?: string } | null)?.checkout_url;
    if (url) window.location.href = url; else load();
  }, [load]);
  return { data, busy, confirm, voidItem, payFee };
}
