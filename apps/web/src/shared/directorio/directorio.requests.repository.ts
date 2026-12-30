import { supabase } from "@shared/lib/supabase";
import type { ServiceRequestInput } from "./service-request";
import type { ProposalInput } from "./proposal";
import type { ProRequest } from "./professional.types";

// DIR-3a · Crea una solicitud de servicio vía RPC definer `create_service_request` (resuelve tenant por JWT y
// profesional por slug en el servidor). Devuelve el mensaje de error o null si todo bien.
export async function createServiceRequest(i: ServiceRequestInput): Promise<string | null> {
  const { error } = await supabase.rpc("create_service_request", {
    _slug: i.slug, _service_type: i.serviceType, _detail: i.detail,
    _contact_phone: i.contactPhone, _urgency: i.urgency,
  });
  return error ? error.message : null;
}

interface RpcRow {
  id: string; category: string; service_type: string; detail: string;
  contact_phone: string | null; urgency: string; status: string; created_at: string;
}

// DIR-3b · Inbox del profesional: lista las solicitudes dirigidas a él vía RPC definer `pro_list_requests`
// (scoped a professional_id = auth.uid() en el servidor). Lanza si la RPC falla; mapea snake_case → camelCase.
export async function listProRequests(): Promise<ProRequest[]> {
  const { data, error } = await supabase.rpc("pro_list_requests");
  if (error) throw new Error(error.message);
  return ((data as RpcRow[] | null) ?? []).map((r) => ({
    id: r.id, category: r.category, serviceType: r.service_type, detail: r.detail,
    contactPhone: r.contact_phone ?? "", urgency: r.urgency, status: r.status, createdAt: r.created_at,
  }));
}

// DIR-3c · El profesional responde una solicitud con una propuesta vía RPC definer `create_proposal`
// (valida en el servidor que la solicitud sea suya y esté abierta; marca la solicitud 'proposed').
export async function createProposal(i: ProposalInput): Promise<string | null> {
  const { error } = await supabase.rpc("create_proposal", {
    _request_id: i.requestId, _scope: i.scope, _price_amount: i.priceAmount,
    _price_note: i.priceNote, _estimated_days: i.estimatedDays,
  });
  return error ? error.message : null;
}

// DIR-3c · Marca una solicitud como vista (new → viewed) cuando el profesional la abre. Fire-and-forget.
export async function markRequestViewed(requestId: string): Promise<void> {
  await supabase.rpc("pro_mark_request_viewed", { _request_id: requestId });
}

// DIR-R16/R24 · Nombre + logo del negocio (tenant) de una solicitud dirigida al pro, vía RPC definer
// `pro_request_client` (scoped a professional_id = auth.uid()). Devuelve null si no aplica.
export interface ProClient { readonly name: string; readonly logoUrl: string | null; }
export async function getProClient(requestId: string): Promise<ProClient | null> {
  const { data } = await supabase.rpc("pro_request_client", { _request_id: requestId });
  const r = Array.isArray(data) ? (data[0] as { name?: unknown; logo_url?: unknown } | undefined) : null;
  if (!r || typeof r.name !== "string") return null;
  return { name: r.name, logoUrl: typeof r.logo_url === "string" ? r.logo_url : null };
}
