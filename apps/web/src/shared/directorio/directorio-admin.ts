import { supabase } from "@shared/lib/supabase";
import type { AdminProfessional, AdminCategoryProposal } from "@shared/directorio/professional.types";

type Row = Record<string, unknown>;
const s = (v: unknown) => (v as string | null) ?? "";

const toAdmin = (r: Row): AdminProfessional => ({
  userId: s(r.user_id), slug: s(r.slug), displayName: s(r.display_name),
  category: s(r.category), specialty: s(r.specialty),
  services: Array.isArray(r.services) ? (r.services as string[]) : [],
  licenseNumber: s(r.license_number), licenseBoard: s(r.license_board),
  yearsExperience: r.years_experience == null ? null : Number(r.years_experience),
  rateDisplay: s(r.rate_display), coverageZone: s(r.coverage_zone), bio: s(r.bio),
  status: s(r.status), createdAt: s(r.created_at),
});

// DIR-1e · Moderación (super-admin). El gate real vive en los RPCs (is_superadmin); aquí solo se consume.
export async function listProfessionalsByStatus(status = "pending"): Promise<AdminProfessional[]> {
  const { data } = await supabase.rpc("admin_list_professionals", { _status: status });
  return Array.isArray(data) ? (data as Row[]).map(toAdmin) : [];
}
export async function setProfessionalStatus(userId: string, status: string): Promise<string | null> {
  const { error } = await supabase.rpc("admin_set_professional_status", { _user_id: userId, _status: status });
  return error ? error.message : null;
}

// DIR-R23b · Moderación de categorías propuestas por pros (aprobar crea la categoría activa).
const toProposal = (r: Row): AdminCategoryProposal => ({
  id: s(r.id), label: s(r.label), professionalName: s(r.professional_name), createdAt: s(r.created_at),
});
export async function listCategoryProposals(): Promise<AdminCategoryProposal[]> {
  const { data } = await supabase.rpc("admin_list_category_proposals");
  return Array.isArray(data) ? (data as Row[]).map(toProposal) : [];
}
export async function approveCategoryProposal(id: string): Promise<string | null> {
  const { error } = await supabase.rpc("admin_approve_category_proposal", { _id: id });
  return error ? error.message : null;
}
export async function rejectCategoryProposal(id: string): Promise<string | null> {
  const { error } = await supabase.rpc("admin_reject_category_proposal", { _id: id });
  return error ? error.message : null;
}
