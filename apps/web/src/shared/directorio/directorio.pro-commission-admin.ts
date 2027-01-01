// DIR-5·P0 · Config del % de comisión por plan del Directorio (super-admin, dev@nucleo.com).
// RPCs admin_* gateadas is_superadmin vía wrapper public (directorio NO expuesto al Data API).
// pct = porcentaje (ej. 10 = 10%); se cobra sobre el monto facturado por el pro.
import { supabase } from "@shared/lib/supabase";

export interface CommissionRate {
  readonly planKey: string;
  readonly label: string;
  readonly pct: number;
  readonly active: boolean;
  readonly updatedAt: string;
}
type Row = Record<string, unknown>;
const toRate = (r: Row): CommissionRate => ({
  planKey: String(r.plan_key ?? ""), label: String(r.label ?? ""),
  pct: Number(r.pct ?? 0), active: Boolean(r.active), updatedAt: String(r.updated_at ?? ""),
});

export async function listCommissionRates(): Promise<CommissionRate[]> {
  const { data, error } = await supabase.rpc("admin_list_commission_rates");
  if (error) throw new Error(error.message);
  return Array.isArray(data) ? (data as Row[]).map(toRate) : [];
}

// Upsert por plan_key. null = ok · string = error.
export async function setCommissionRate(planKey: string, label: string, pct: number, active: boolean): Promise<string | null> {
  const { error } = await supabase.rpc("admin_set_commission_rate", { _plan_key: planKey, _label: label, _pct: pct, _active: active });
  return error ? error.message : null;
}
