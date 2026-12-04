import { supabase } from "@shared/lib/supabase";

// Solicitudes del Centro de Ayuda del propio usuario (vía RPC definer, sin screenshot: lista ligera).
export type HelpRequestRow = { id: string; kind: string; subject: string | null; status: string; created_at: string; unseen: boolean };

export async function listHelpRequests(): Promise<HelpRequestRow[]> {
  const { data, error } = await supabase.rpc("help_request_list");
  if (error || !data) return [];
  return data as HelpRequestRow[];
}
