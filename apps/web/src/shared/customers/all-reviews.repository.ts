import { supabase } from "@shared/lib/supabase";
import type { DossierReview } from "@shared/customers/customer-dossier";

// Reseña enriquecida para la vista staff: suma foto/nombre del reseñador e is_public. El portal del
// cliente NO cambia (usa customer-dossier). Lee customer_reviews con la policy SELECT por tenant existente.
export interface StaffReview extends DossierReview { isPublic: boolean; customerName: string; customerPhoto: string }

export async function fetchAllReviews(tenantId: string): Promise<StaffReview[]> {
  const { data } = await supabase
    .from("customer_reviews")
    .select("id, rating, comment, reply, created_at, is_public, customer_profiles(full_name, display_name, photo_url)")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });
  return ((data as Record<string, unknown>[] | null) ?? []).map((r) => {
    const raw = r.customer_profiles;
    const cp = (Array.isArray(raw) ? raw[0] : raw) as Record<string, unknown> | null;
    return {
      id: r.id as string,
      rating: Number(r.rating ?? 0),
      comment: (r.comment as string | null) ?? "",
      reply: (r.reply as string | null) ?? "",
      createdAt: (r.created_at as string | null) ?? "",
      isPublic: r.is_public === true,
      customerName: ((cp?.display_name as string) || (cp?.full_name as string) || "").trim(),
      customerPhoto: (cp?.photo_url as string | null) ?? "",
    };
  });
}

// Publica la reseña como testimonio del landing (RPC DEFINER, atómico, procedencia). Idempotente.
export async function publishReview(reviewId: string): Promise<{ ok: boolean; code?: string }> {
  const { data, error } = await supabase.rpc("publish_review_as_testimonial", { p_review_id: reviewId });
  if (error) return { ok: false, code: error.message };
  return (data as { ok: boolean; code?: string } | null) ?? { ok: false };
}
