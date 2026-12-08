import { REGION_LABELS, type BusinessProfile } from "@admin/domain/business-context.constants";

const IND_ES: Record<string, string> = { retail: "retail", restaurante: "restaurante", servicios: "servicios", salud: "salud", educacion: "educación", tecnologia: "tecnología", inmobiliaria: "inmobiliaria" };
const IND_EN: Record<string, string> = { retail: "retail", restaurante: "restaurant", servicios: "services", salud: "health", educacion: "education", tecnologia: "technology", inmobiliaria: "real estate" };

// Encabezado personalizado del ejemplo según la identidad del tenant (useBusinessContext → get_tenant_profile):
// industria + región + nicho. null si no hay datos → se muestra el ejemplo genérico. Así el CEO se identifica.
export function exampleLead(p: BusinessProfile, en: boolean): string | null {
  const ind = p.industry && p.industry !== "otros" ? ((en ? IND_EN : IND_ES)[p.industry] ?? null) : null;
  const r0 = p.regions && p.regions[0] ? p.regions[0] : null;
  const region = r0 ? (REGION_LABELS[r0] ?? r0) : (p.municipio ?? null);
  if (!ind && !region && !p.niche) return null;
  const niche = p.niche ? ` · ${en ? "niche" : "nicho"}: ${p.niche}` : "";
  const where = region ? (en ? ` in ${region}` : ` en ${region}`) : "";
  const what = ind ? (en ? `your ${ind} business` : `tu negocio de ${ind}`) : (en ? "your business" : "tu negocio");
  return en ? `For ${what}${where}${niche}:` : `Para ${what}${where}${niche}:`;
}
