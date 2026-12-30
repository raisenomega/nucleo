import { supabase } from "@shared/lib/supabase";
import type { DirectorioCategory, PublicProfessional } from "@shared/directorio/professional.types";
import type { ProfessionalReview } from "@shared/directorio/deal.types";

type Row = Record<string, unknown>;
const s = (v: unknown) => (v as string | null) ?? "";
const n = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);

const toCategory = (r: Row): DirectorioCategory => ({
  key: s(r.key), labelEs: s(r.label_es), labelEn: s(r.label_en),
  icon: s(r.icon), licenseBoard: s(r.license_board), sortOrder: n(r.sort_order),
});
const toProfessional = (r: Row): PublicProfessional => ({
  slug: s(r.slug), displayName: s(r.display_name), avatarUrl: s(r.avatar_url),
  category: s(r.category), specialty: s(r.specialty),
  services: Array.isArray(r.services) ? (r.services as string[]) : [],
  licenseNumber: s(r.license_number), licenseVerified: r.license_verified === true,
  yearsExperience: r.years_experience == null ? null : n(r.years_experience),
  rateDisplay: s(r.rate_display), availabilityStatus: s(r.availability_status),
  availabilityNote: s(r.availability_note), coverageZone: s(r.coverage_zone), bio: s(r.bio),
  availabilityHours: Array.isArray(r.availability_hours) ? (r.availability_hours as string[]) : [],
  ratingAvg: n(r.rating_avg), reviewsCount: n(r.reviews_count),
  tier: s(r.tier) || "basico", source: s(r.source) || "directorio",
});

// Lectura pública vía RPC _public_* (definer): no expone el schema directorio a PostgREST.
export async function listDirectorioCategories(): Promise<DirectorioCategory[]> {
  const { data } = await supabase.rpc("_public_list_directorio_categories");
  return Array.isArray(data) ? (data as Row[]).map(toCategory) : [];
}
export async function listActiveProfessionals(category?: string): Promise<PublicProfessional[]> {
  const { data } = await supabase.rpc("_public_list_professionals", { _category: category ?? null });
  return Array.isArray(data) ? (data as Row[]).map(toProfessional) : [];
}
// DIR-R12/R34 · Reseñas públicas del profesional (is_public) por slug + identidad del reseñador (logo/nombre).
export async function listProfessionalReviews(slug: string): Promise<ProfessionalReview[]> {
  const { data } = await supabase.rpc("_public_list_professional_reviews", { _slug: slug });
  return Array.isArray(data) ? (data as Row[]).map((r) => ({
    rating: n(r.rating), comment: s(r.comment), createdAt: s(r.created_at),
    reviewerName: s(r.reviewer_name), reviewerLogo: typeof r.reviewer_logo === "string" ? r.reviewer_logo : null,
  })) : [];
}
// DIR-R33 · Reseña directa del tenant (estilo Google Business), sin deal. RPC definer devuelve "ok" o motivo.
export async function submitProfessionalReview(slug: string, rating: number, comment: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("submit_professional_review", { _slug: slug, _rating: rating, _comment: comment });
  return error ? error.message : data === "ok" ? null : String(data);
}
