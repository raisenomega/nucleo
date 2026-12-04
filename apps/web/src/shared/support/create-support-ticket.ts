import { supabase } from "@shared/lib/supabase";

// Persiste un ticket de Soporte vía RPC definer (saneo autoritativo vive en el servidor, B3).
// La captura va como data-URL PNG o null. Devuelve ok + id; nunca lanza (el drawer decide el feedback).
export async function createSupportTicket(
  kind: string, subject: string, body: string, screenshot: string,
): Promise<{ ok: boolean; id?: string }> {
  const { data, error } = await supabase.rpc("support_ticket_create", {
    p_kind: kind, p_subject: subject, p_body: body, p_screenshot: screenshot || null,
  });
  if (error) return { ok: false };
  const r = (data ?? {}) as { ticket_id?: string };
  return { ok: Boolean(r.ticket_id), id: r.ticket_id };
}
