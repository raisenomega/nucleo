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

// DIR-R17 · Edición de la ficha propia: lee los valores completos para precargar el formulario.
export async function getMyProfessionalEdit(): Promise<ProOnboardingInput | null> {
  const { data } = await supabase.rpc("get_my_professional_edit");
  const r = Array.isArray(data) ? (data[0] as Record<string, unknown> | undefined) : null;
  if (!r) return null;
  return {
    displayName: String(r.display_name ?? ""), category: String(r.category ?? ""),
    specialty: String(r.specialty ?? ""), services: Array.isArray(r.services) ? (r.services as string[]) : [],
    licenseNumber: String(r.license_number ?? ""), licenseBoard: String(r.license_board ?? ""),
    yearsExperience: typeof r.years_experience === "number" ? r.years_experience : null,
    rateDisplay: String(r.rate_display ?? ""), coverageZone: String(r.coverage_zone ?? ""), bio: String(r.bio ?? ""),
    taxId: String(r.tax_id ?? ""), coverageZones: Array.isArray(r.coverage_zones) ? (r.coverage_zones as string[]) : [],
  };
}

// DIR-R17 · Actualiza la ficha propia (mismos campos del onboarding) vía RPC definer. null si todo bien.
export async function updateMyProfessional(i: ProOnboardingInput): Promise<string | null> {
  const { data, error } = await supabase.rpc("update_my_professional", {
    _display_name: i.displayName, _category: i.category, _specialty: i.specialty,
    _services: i.services, _license_number: i.licenseNumber || null, _license_board: i.licenseBoard || null,
    _years_experience: i.yearsExperience == null ? null : i.yearsExperience,
    _rate_display: i.rateDisplay || null, _coverage_zone: i.coverageZone || null, _bio: i.bio || null,
    _tax_id: i.taxId || null, _coverage_zones: i.coverageZones,
  });
  if (error) return error.message;
  return data === "ok" ? null : typeof data === "string" ? data : "error";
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
