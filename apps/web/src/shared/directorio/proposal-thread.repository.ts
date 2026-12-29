// DIR-R11 · Hilo de mensajes por propuesta (negociación tenant↔pro ANTES de adjudicar).
// RPCs definer gateadas a las dos partes (tenant por current_tenant(), pro por auth.uid()).
import { supabase } from "@shared/lib/supabase";

export interface ProposalMessage { id: string; body: string; createdAt: string; mine: boolean; }
interface MsgRow { id: string; body: string; created_at: string; mine: boolean; }

export async function listProposalMessages(proposalId: string): Promise<ProposalMessage[]> {
  const { data, error } = await supabase.rpc("list_proposal_messages", { _proposal_id: proposalId });
  if (error) throw new Error(error.message);
  return ((data as MsgRow[] | null) ?? []).map((m) => ({ id: m.id, body: m.body, createdAt: m.created_at, mine: m.mine }));
}

export async function sendProposalMessage(proposalId: string, body: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("send_proposal_message", { _proposal_id: proposalId, _body: body });
  if (error) return error.message;
  return data === "ok" ? null : (data as string);
}

// Lado pro: su propia propuesta para una solicitud (UNIQUE request_id+professional_id) → id del hilo.
export async function getMyProposalId(requestId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("get_my_proposal_id", { _request_id: requestId });
  if (error) return null;
  return (data as string | null) ?? null;
}

// DIR-R14 · Mensajes de la contraparte posteriores a mi último mensaje = pendientes de responder (aviso en la fila).
export async function unreadProposalMessages(proposalId: string): Promise<number> {
  const { data, error } = await supabase.rpc("unread_proposal_messages", { _proposal_id: proposalId });
  if (error) return 0;
  return Number(data ?? 0);
}
