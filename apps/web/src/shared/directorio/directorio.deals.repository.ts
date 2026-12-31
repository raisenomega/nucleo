// DIR-4a · Adjudicación (lado tenant): listar solicitudes propias, sus propuestas, y aceptar una.
import { supabase } from "@shared/lib/supabase";
import type { TenantRequest, TenantProposal } from "./professional.types";

interface ReqRow { id: string; category: string; service_type: string; detail: string; urgency: string; status: string; created_at: string; proposals_count: number | null; }
interface PropRow { id: string; professional_slug: string; professional_name: string; avatar_url: string | null; scope: string; price_amount: number | null; price_note: string | null; estimated_days: number | null; status: string; created_at: string; }

export async function listTenantRequests(): Promise<TenantRequest[]> {
  const { data, error } = await supabase.rpc("tenant_list_requests");
  if (error) throw new Error(error.message);
  return ((data as ReqRow[] | null) ?? []).map((r) => ({
    id: r.id, category: r.category, serviceType: r.service_type, detail: r.detail,
    urgency: r.urgency, status: r.status, createdAt: r.created_at, proposalsCount: Number(r.proposals_count ?? 0),
  }));
}

export async function listTenantProposals(requestId: string): Promise<TenantProposal[]> {
  const { data, error } = await supabase.rpc("tenant_list_proposals", { _request_id: requestId });
  if (error) throw new Error(error.message);
  return ((data as PropRow[] | null) ?? []).map((p) => ({
    id: p.id, professionalSlug: p.professional_slug, professionalName: p.professional_name,
    avatarUrl: p.avatar_url ?? "",
    scope: p.scope, priceAmount: p.price_amount, priceNote: p.price_note ?? "",
    estimatedDays: p.estimated_days, status: p.status, createdAt: p.created_at,
  }));
}

export async function acceptProposal(proposalId: string): Promise<string | null> {
  const { error } = await supabase.rpc("accept_proposal", { _proposal_id: proposalId });
  return error ? error.message : null;
}

// DIR-4e·R1 · El pro empuja una propuesta enviada al Deal Room: crea el deal manualmente (pro-initiated)
// desde esa propuesta. Idempotente server-side (si ya hay deal, lo devuelve). null = ok · string = error.
export async function sendToDealRoom(proposalId: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_send_to_deal_room", { _proposal_id: proposalId });
  return error ? error.message : null;
}

// DIR-R14 · El tenant rechaza una propuesta (gate: dueño de la solicitud). No adjudica.
export async function declineProposal(proposalId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("decline_proposal", { _proposal_id: proposalId });
  if (error) return error.message;
  return data === "ok" ? null : (data as string);
}
