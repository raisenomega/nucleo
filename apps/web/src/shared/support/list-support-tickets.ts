import { supabase } from "@shared/lib/supabase";

// Tickets de Soporte del propio usuario (vía RPC definer, sin screenshot: lista ligera).
export type SupportTicketRow = { id: string; kind: string; subject: string | null; status: string; created_at: string };

export async function listSupportTickets(): Promise<SupportTicketRow[]> {
  const { data, error } = await supabase.rpc("support_ticket_list");
  if (error || !data) return [];
  return data as SupportTicketRow[];
}
