// DIR-6a · Oportunidades (bolsa inversa), lado tenant: publicar + listar las propias. RPCs definer (tenant por JWT).
// Reusa el tipo TenantRequest: una oportunidad es un service_request abierto con las mismas propuestas.
import { supabase } from "@shared/lib/supabase";
import type { OpportunityInput } from "./opportunity";
import type { TenantRequest } from "./professional.types";

interface Row { id: string; category: string; service_type: string; detail: string; urgency: string; status: string; created_at: string; proposals_count: number | null; }

export async function createOpportunity(i: OpportunityInput): Promise<string | null> {
  const { data, error } = await supabase.rpc("create_opportunity", {
    _category: i.category, _service_type: i.serviceType, _detail: i.detail, _urgency: i.urgency,
  });
  return error ? error.message : data === "ok" ? null : String(data);
}

export async function listTenantOpportunities(): Promise<TenantRequest[]> {
  const { data, error } = await supabase.rpc("tenant_list_opportunities");
  if (error) throw new Error(error.message);
  return ((data as Row[] | null) ?? []).map((r) => ({
    id: r.id, category: r.category, serviceType: r.service_type, detail: r.detail,
    urgency: r.urgency, status: r.status, createdAt: r.created_at, proposalsCount: Number(r.proposals_count ?? 0),
  }));
}
