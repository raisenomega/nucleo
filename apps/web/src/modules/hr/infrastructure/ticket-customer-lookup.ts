import { supabase } from "@shared/lib/supabase";

// Opciones del buscador de cliente del ticket: clientes del tenant + los #orden de cada uno (para
// buscar por número de orden y resolver a su cliente). Staff lee por las policies de tenant existentes.
export interface CustomerOption { id: string; name: string; email: string; phone: string; orders: string[] }

export async function fetchCustomerOptions(tenantId: string): Promise<CustomerOption[]> {
  const [c, o] = await Promise.all([
    supabase.from("customer_profiles").select("id, full_name, display_name, email, phone").eq("tenant_id", tenantId),
    supabase.from("tenant_landing_orders").select("order_number, customer_id").eq("tenant_id", tenantId),
  ]);
  const byCustomer = new Map<string, string[]>();
  for (const r of (o.data as Record<string, unknown>[] | null) ?? []) {
    const cid = r.customer_id as string | null;
    if (!cid) continue;
    const arr = byCustomer.get(cid) ?? [];
    arr.push(String(r.order_number ?? ""));
    byCustomer.set(cid, arr);
  }
  return ((c.data as Record<string, unknown>[] | null) ?? []).map((r) => ({
    id: r.id as string,
    name: ((r.display_name as string) || (r.full_name as string) || "").trim(),
    email: (r.email as string | null) ?? "",
    phone: (r.phone as string | null) ?? "",
    orders: byCustomer.get(r.id as string) ?? [],
  }));
}
