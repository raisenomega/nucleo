import { supabase } from "@shared/lib/supabase";
import type { MyProfessional, ProOnboardingInput } from "@shared/directorio/professional.types";

// DIR-1d · Onboarding del profesional. registerProfessional crea la ficha (status 'pending') vía RPC definer
// (auth.uid()). getMyProfessional lee la propia ficha para saber si ya se postuló.
export async function registerProfessional(i: ProOnboardingInput): Promise<string | null> {
  const { error } = await supabase.rpc("register_professional", {
    _display_name: i.displayName, _category: i.category, _specialty: i.specialty,
    _services: i.services, _license_number: i.licenseNumber || null,
    _license_board: i.licenseBoard || null,
    _years_experience: i.yearsExperience == null ? null : i.yearsExperience,
    _rate_display: i.rateDisplay || null, _coverage_zone: i.coverageZone || null, _bio: i.bio || null,
  });
  return error ? error.message : null;
}

export async function getMyProfessional(): Promise<MyProfessional | null> {
  const { data } = await supabase.rpc("get_my_professional");
  const r = Array.isArray(data) ? (data[0] as Record<string, unknown> | undefined) : null;
  if (!r) return null;
  return {
    slug: String(r.slug ?? ""), displayName: String(r.display_name ?? ""),
    category: String(r.category ?? ""), specialty: String(r.specialty ?? ""),
    status: String(r.status ?? ""), licenseVerified: r.license_verified === true,
    tier: String(r.tier ?? "") || "basico",
  };
}
