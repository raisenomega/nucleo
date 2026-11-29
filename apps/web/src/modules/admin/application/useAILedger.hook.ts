import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type LedgerRow = { tenant_id: string; name: string; cost: number; tokens: number; calls: number; sessions: number };
export type LedgerBilling = { plan_hub_monthly: number; plan_calls_monthly: number; has_calls_plan: boolean; income_monthly: number; cost_monthly: number; margin_monthly: number; margin_pct: number };
export type LedgerDetail = {
  cost: number; tokens: number; calls: number; sessions: number;
  rate_per_day: number; proj30: number; proj60: number; proj90: number;
  billing: LedgerBilling;
  daily: { date: string; cost: number }[];
  by_agent: { agent: string; cost: number; tokens: number; calls: number }[];
  by_model: { model: string; cost: number; tokens: number; calls: number }[];
} | null;

// Libro Mayor de IA (superadmin, BYOK): lee el costo por tenant del logging propio (agent_messages).
export function useAILedger(days = 90) {
  const [rows, setRows] = useState<LedgerRow[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void supabase.rpc("get_ai_ledger_tenants", { p_days: days }).then(({ data }) => {
      setRows((data as LedgerRow[] | null) ?? []); setLoading(false);
    });
  }, [days]);
  const detail = useCallback(async (tenantId: string): Promise<LedgerDetail> => {
    const { data } = await supabase.rpc("get_ai_ledger_detail", { p_tenant_id: tenantId, p_days: days });
    return (data as LedgerDetail) ?? null;
  }, [days]);
  const saveBilling = useCallback(async (tenantId: string, hub: number, calls: number, has: boolean): Promise<boolean> => {
    const { error } = await supabase.rpc("set_tenant_ai_billing", { p_tenant_id: tenantId, p_hub: hub, p_calls: calls, p_has_calls: has });
    return !error;
  }, []);
  return { rows, loading, detail, saveBilling };
}
