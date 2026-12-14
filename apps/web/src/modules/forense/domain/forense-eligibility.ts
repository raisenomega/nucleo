export interface BizProfile {
  entity_type?: string | null;
  business_type?: string | null;
}
export interface Eligibility {
  entity_types?: string[];
  excluded_industries?: string[];
  min_revenue?: number;
  max_revenue?: number;
}

// Mapea el entity_type del perfil (núcleo/español) a los tokens de eligibility_criteria del catálogo.
const ENTITY_MAP: Record<string, string[]> = {
  llc: ["llc", "llc_taxed_as_corp"],
  corporation: ["c_corp", "s_corp", "llc_taxed_as_corp"],
  individuo: ["sole_prop", "individual"],
  sociedad: ["partnership"],
  sin_fines: [],
};

// Match DETERMINISTA: una deducción aplica si el tipo de entidad calza (o es 'any'/sin restricción), la
// industria del negocio no está excluida y los ingresos reales del GL (si se conocen) caen dentro del
// rango min/max del criterio. Sin IA. Fail-open: ingreso desconocido no excluye. La cifra de ahorro
// sigue siendo del paquete pago. requires_specific_asset_type y el perfil rico quedan diferidos (feature).
export function qualifies(elig: Eligibility | null | undefined, profile: BizProfile, revenue?: number | null): boolean {
  const ents = elig?.entity_types;
  const mapped = ENTITY_MAP[profile.entity_type ?? ""] ?? [];
  const entOk = !ents || ents.length === 0 || ents.includes("any") || ents.some((e) => mapped.includes(e));
  const indOk = !(elig?.excluded_industries ?? []).includes(profile.business_type ?? "");
  const rev = typeof revenue === "number" && revenue > 0 ? revenue : null;
  const minOk = rev === null || elig?.min_revenue == null || rev >= elig.min_revenue;
  const maxOk = rev === null || elig?.max_revenue == null || rev <= elig.max_revenue;
  return entOk && indOk && minOk && maxOk;
}
