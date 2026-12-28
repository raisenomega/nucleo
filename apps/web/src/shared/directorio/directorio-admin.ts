import { supabase } from "@shared/lib/supabase";
import type { AdminProfessional } from "@shared/directorio/professional.types";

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
