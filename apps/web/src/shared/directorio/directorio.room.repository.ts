// DIR-4b · Lectura de la sala de trabajo (deals). RPCs definer gateadas a las dos partes del deal.
import { supabase } from "@shared/lib/supabase";
import type { DealSummary, DealDetail } from "./professional.types";

interface SumRow { id: string; stage: string; agreed_price: number | null; awarded_at: string; service_type: string; professional_name: string; professional_slug: string; tenant_name: string; }
interface DetRow extends SumRow { completed_at: string | null; grants_gl_access: boolean; detail: string; category: string; scope: string; price_note: string | null; estimated_days: number | null; }

const toSummary = (r: SumRow): DealSummary => ({
  id: r.id, stage: r.stage, agreedPrice: r.agreed_price, awardedAt: r.awarded_at,
  serviceType: r.service_type, professionalName: r.professional_name, professionalSlug: r.professional_slug, tenantName: r.tenant_name,
});

export async function listMyDeals(): Promise<DealSummary[]> {
  const { data, error } = await supabase.rpc("list_my_deals");
  if (error) throw new Error(error.message);
  return ((data as SumRow[] | null) ?? []).map(toSummary);
}

export async function getDeal(dealId: string): Promise<DealDetail | null> {
  const { data, error } = await supabase.rpc("get_deal", { _deal_id: dealId });
  if (error) throw new Error(error.message);
  const r = (data as DetRow[] | null)?.[0];
  if (!r) return null;
  return { ...toSummary(r), completedAt: r.completed_at, grantsGlAccess: r.grants_gl_access,
    detail: r.detail, category: r.category, scope: r.scope, priceNote: r.price_note ?? "", estimatedDays: r.estimated_days };
}
