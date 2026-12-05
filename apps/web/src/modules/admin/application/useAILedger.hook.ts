import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type LedgerRow = { tenant_id: string; name: string; cost: number; tokens: number; calls: number; sessions: number };
export type LedgerBilling = { plan_name: string; plan_hub_monthly: number; plan_calls_monthly: number; has_calls_plan: boolean; income_monthly: number; cost_monthly: number; margin_monthly: number; margin_pct: number };
export type LedgerTaskRow = { task: string; cost: number; tokens: number; tin?: number; tout?: number; calls: number; failed: number; partial: number };
export type LedgerAgentRow = { agent: string; cost: number; tokens: number; calls: number; price: number; margin: number };
export type LedgerModelRow = { model: string; cost: number; tokens: number; tin?: number; tout?: number; calls: number };
export type LedgerDetail = {
  cost: number; tokens: number; tokens_in?: number; tokens_out?: number; calls: number; sessions: number;
  saved_usd: number; cost_original: number; saved_pct: number;
  rate_per_day: number; proj30: number; proj60: number; proj90: number;
  billing: LedgerBilling;
  daily: { date: string; cost: number }[];
  by_task: LedgerTaskRow[];
  by_agent: LedgerAgentRow[];
  by_model: LedgerModelRow[];
} | null;
export type AgentTask = { at: string; task: string; model: string; tokens_in: number; tokens_out: number; cost: number; status: string };
export type AgentModelRow = { agent: string; tier: string; recommended: string; rationale: string; override: string | null; effective: string };
export type ModelBoard = { tenant_model: string; agents: AgentModelRow[] };

// Libro Mayor de IA (superadmin, BYOK): costo/tokens por tenant del logging propio (ai_usage_log).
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
  const saveBilling = useCallback(async (tenantId: string, hub: number, calls: number, has: boolean, plan: string): Promise<boolean> => {
    const { error } = await supabase.rpc("set_tenant_ai_billing", { p_tenant_id: tenantId, p_hub: hub, p_calls: calls, p_has_calls: has, p_plan_name: plan });
    return !error;
  }, []);
  const agentTasks = useCallback(async (tenantId: string, agent: string): Promise<AgentTask[]> => {
    const { data } = await supabase.rpc("get_ai_agent_tasks", { p_tenant_id: tenantId, p_agent: agent, p_days: days, p_limit: 200 });
    return (data as AgentTask[] | null) ?? [];
  }, [days]);
  const saveAgentPrice = useCallback(async (agent: string, price: number): Promise<boolean> => {
    const { error } = await supabase.rpc("set_agent_price", { p_agent_code: agent, p_price: price });
    return !error;
  }, []);
  const modelBoard = useCallback(async (tenantId: string): Promise<ModelBoard | null> => {
    const { data } = await supabase.rpc("get_agent_model_board", { p_tenant_id: tenantId });
    return (data as ModelBoard) ?? null;
  }, []);
  const saveAgentModel = useCallback(async (tenantId: string, agent: string, model: string): Promise<boolean> => {
    const { error } = await supabase.rpc("set_tenant_agent_model", { p_tenant_id: tenantId, p_agent: agent, p_model: model });
    return !error;
  }, []);
  const applyPolicy = useCallback(async (tenantId: string): Promise<boolean> => {
    const { error } = await supabase.rpc("apply_agent_model_policy", { p_tenant_id: tenantId });
    return !error;
  }, []);
  const resetModels = useCallback(async (tenantId: string): Promise<boolean> => {
    const { error } = await supabase.rpc("reset_tenant_agent_models", { p_tenant_id: tenantId });
    return !error;
  }, []);
  return { rows, loading, detail, saveBilling, agentTasks, saveAgentPrice, modelBoard, saveAgentModel, applyPolicy, resetModels };
}
