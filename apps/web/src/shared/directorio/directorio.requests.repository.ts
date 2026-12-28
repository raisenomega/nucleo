import { supabase } from "@shared/lib/supabase";
import type { ServiceRequestInput } from "./service-request";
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
