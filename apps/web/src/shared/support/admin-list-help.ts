import { supabase } from "@shared/lib/supabase";

// Consola superadmin: todos los tickets del Centro de Ayuda con el nombre del tenant (vía RPC definer).
export type AdminTicketRow = {
  id: string; tenant_id: string; tenant_name: string | null;
  kind: string; subject: string | null; status: string; created_at: string;
};

export async function listHelpAdmin(): Promise<AdminTicketRow[]> {
  const { data, error } = await supabase.rpc("help_request_admin_list");
  if (error || !data) return [];
  return data as AdminTicketRow[];
}
