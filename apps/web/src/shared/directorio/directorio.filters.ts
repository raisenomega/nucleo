import type { PublicProfessional } from "./professional.types";

// DIR-2 · Estado de filtros del grid (cadena vacía = "todos").
export interface DirectorioFilterState {
  readonly q: string;
  readonly category: string;
  readonly location: string;
  readonly tier: string;
}
export const EMPTY_FILTERS: DirectorioFilterState = { q: "", category: "", location: "", tier: "" };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Ubicaciones distintas presentes (para el dropdown), ordenadas alfabéticamente.
export function locationOptions(pros: readonly PublicProfessional[]): string[] {
  const set = new Set<string>();
  for (const p of pros) if (p.coverageZone) set.add(p.coverageZone);
  return [...set].sort((a, b) => a.localeCompare(b));
}

// Filtrado puro client-side (dataset pequeño v1): buscador + especialidad + ubicación + tier.
export function filterProfessionals(
  pros: readonly PublicProfessional[],
  f: DirectorioFilterState,
): PublicProfessional[] {
  const q = norm(f.q.trim());
  return pros.filter((p) => {
    if (f.category && p.category !== f.category) return false;
    if (f.location && p.coverageZone !== f.location) return false;
    if (f.tier && p.tier !== f.tier) return false;
    if (!q) return true;
    return norm([p.displayName, p.specialty, p.services.join(" ")].join(" ")).includes(q);
  });
}
