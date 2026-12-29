// DIR-6b · Oportunidades (bolsa inversa), lado pro: ver las abiertas de mi categoría + postular. RPCs definer.
// Reusa ProRequest (una oportunidad es un service_request abierto) y ProposalInput (postular = propuesta).
import { supabase } from "@shared/lib/supabase";
import type { ProposalInput } from "./proposal";
import type { ProRequest } from "./professional.types";

interface Row { id: string; category: string; service_type: string; detail: string; contact_phone: string | null; urgency: string; status: string; created_at: string; }

export async function listProOpportunities(): Promise<ProRequest[]> {
  const { data, error } = await supabase.rpc("pro_list_opportunities");
  if (error) throw new Error(error.message);
  return ((data as Row[] | null) ?? []).map((r) => ({
    id: r.id, category: r.category, serviceType: r.service_type, detail: r.detail,
    contactPhone: r.contact_phone ?? "", urgency: r.urgency, status: r.status, createdAt: r.created_at,
  }));
}

export async function applyToOpportunity(i: ProposalInput): Promise<string | null> {
  const { data, error } = await supabase.rpc("apply_to_opportunity", {
    _request_id: i.requestId, _scope: i.scope, _price_amount: i.priceAmount, _price_note: i.priceNote, _estimated_days: i.estimatedDays,
  });
  return error ? error.message : data === "ok" ? null : String(data);
}
