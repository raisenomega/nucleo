import { supabase } from "@shared/lib/supabase";

// Montos AUTORITATIVOS del cobro (platform_plans, lo que Stripe realmente cobra), por plan_base.
// Vía RPC definer get_platform_plans (platform_plans tiene RLS sin policies → no legible directo).
export async function getPlatformPlanAmounts(): Promise<Record<string, number>> {
  const { data } = await supabase.rpc("get_platform_plans");
  const rows = (data as Array<Record<string, unknown>> | null) ?? [];
  return Object.fromEntries(rows.map((r) => [String(r.plan_base), Number(r.amount)]));
}
