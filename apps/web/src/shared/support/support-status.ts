import { supabase } from "@shared/lib/supabase";

// Estado de MIS tickets para el semaforo del boton de soporte + marcar visto al abrir el hilo.
export type MineSummary = { waiting: number; answered_unseen: number };

export async function getMineSummary(): Promise<MineSummary> {
  const { data, error } = await supabase.rpc("help_request_mine_summary");
  if (error || !data) return { waiting: 0, answered_unseen: 0 };
  return data as MineSummary;
}

export async function markSeen(id: string): Promise<void> {
  await supabase.rpc("help_request_mark_seen", { p_request_id: id });
}
