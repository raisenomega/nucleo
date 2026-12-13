import { supabase } from "@shared/lib/supabase";
import type { DossierReview } from "@shared/customers/customer-dossier";

// Reseñas de TODO el tenant (vista staff). Lee customer_reviews con la policy de SELECT por tenant ya existente.
// Reutiliza el tipo del dossier para que CustomerReviewsAdmin funcione igual aquí y en Maestro cliente.
export async function fetchAllReviews(tenantId: string): Promise<DossierReview[]> {
  const { data } = await supabase
    .from("customer_reviews")
    .select("id, rating, comment, reply, created_at")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });
  return ((data as Record<string, unknown>[] | null) ?? []).map((r) => ({
    id: r.id as string,
    rating: Number(r.rating ?? 0),
    comment: (r.comment as string | null) ?? "",
    reply: (r.reply as string | null) ?? "",
    createdAt: (r.created_at as string | null) ?? "",
  }));
}
