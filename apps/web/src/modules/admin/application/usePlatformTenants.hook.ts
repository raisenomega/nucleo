import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export interface TenantBillingRow {
  id: string; legalName: string; slug: string; isDemo: boolean;
  planBase: string | null; status: string | null; packCode: string | null; planAmount: number | null;
  forense: boolean; agentsCount: number; usersCount: number; createdAt: string | null;
  currentPeriodEnd: string | null; hasStripe: boolean;
}
export interface TenantAddon { code: string; name: string; amount: number; active: boolean }
export interface TenantBillingDetail {
  id: string; legalName: string; slug: string; isDemo: boolean; createdAt: string | null; usersCount: number;
  plan: { planBase: string | null; status: string | null; amount: number | null; currentPeriodEnd: string | null; graceUntil: string | null; stripeCustomerId: string | null; stripeSubscriptionId: string | null };
  agents: string[]; addons: TenantAddon[];
}

// Cockpit "Mis Ingresos" (superadmin). Lista de tenants + detalle de uno, vía RPCs definer.
export function usePlatformTenants() {
  const [rows, setRows] = useState<TenantBillingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.rpc("admin_tenant_billing_list");
    setRows((data ?? []) as TenantBillingRow[]);
    setLoading(false);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const loadDetail = useCallback(async (id: string): Promise<TenantBillingDetail | null> => {
    const { data } = await supabase.rpc("admin_tenant_billing_detail", { p_tenant_id: id });
    return (data ?? null) as TenantBillingDetail | null;
  }, []);

  const setLifecycle = useCallback(async (id: string, action: "reactivate" | "extend_grace" | "suspend") => {
    await supabase.rpc("admin_set_billing_lifecycle", { p_tenant_id: id, p_action: action });
    await refresh();
  }, [refresh]);

  return { rows, loading, refresh, loadDetail, setLifecycle };
}
