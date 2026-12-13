export interface BizProfile {
  entity_type?: string | null;
  business_type?: string | null;
}
export interface Eligibility {
  entity_types?: string[];
  excluded_industries?: string[];
}

// Mapea el entity_type del perfil (núcleo/español) a los tokens de eligibility_criteria del catálogo.
const ENTITY_MAP: Record<string, string[]> = {
  llc: ["llc", "llc_taxed_as_corp"],
  corporation: ["c_corp", "s_corp", "llc_taxed_as_corp"],
  individuo: ["sole_prop", "individual"],
  sociedad: ["partnership"],
  sin_fines: [],
};

// Match DETERMINISTA: una deducción aplica si el tipo de entidad calza (o es 'any'/sin restricción) y la
// industria del negocio no está excluida. Sin IA. La cifra de ahorro sigue siendo del paquete pago.
export function qualifies(elig: Eligibility | null | undefined, profile: BizProfile): boolean {
  const ents = elig?.entity_types;
  const mapped = ENTITY_MAP[profile.entity_type ?? ""] ?? [];
  const entOk = !ents || ents.length === 0 || ents.includes("any") || ents.some((e) => mapped.includes(e));
  const indOk = !(elig?.excluded_industries ?? []).includes(profile.business_type ?? "");
  return entOk && indOk;
}
