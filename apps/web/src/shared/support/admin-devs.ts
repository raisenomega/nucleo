import { supabase } from "@shared/lib/supabase";

// Equipo DEV asignable (usuarios superadmin), para los selectores de paso. RPC definer, solo super-admin.
export type Dev = { id: string; name: string };

export async function listDevs(): Promise<Dev[]> {
  const { data, error } = await supabase.rpc("help_admin_devs");
  if (error || !data) return [];
  return data as Dev[];
}
