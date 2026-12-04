import { supabase } from "@shared/lib/supabase";

// Perfil 360 del tenant para la consola super-admin (RPC definer, solo lectura).
export type TenantIdentity = {
  legal_name: string | null; display_name: string | null; status: string; created_at: string;
  contact_phone: string | null; business_type: string | null; entity_type: string | null;
  ein: string | null; merchant_number: string | null; incorporation_number: string | null;
  fiscal_address: string | null; fiscal_city: string | null; fiscal_state: string | null;
  fiscal_zip: string | null; insurance_policy: string | null;
};
export type TenantContact = {
  role: string; name: string; title: string | null; email: string | null; phone: string | null; ownership: number | null;
};
export type TenantProfile = { tenant: TenantIdentity; agents: string[]; connectors: string[]; people: TenantContact[] };

export async function getTenantProfile(id: string): Promise<TenantProfile | null> {
  const { data, error } = await supabase.rpc("help_admin_tenant_profile", { p_tenant_id: id });
  if (error || !data) return null;
  return data as TenantProfile;
}
