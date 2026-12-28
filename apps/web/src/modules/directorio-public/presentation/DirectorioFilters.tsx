import { Search } from "lucide-react";
import type { DirectorioCategory } from "@shared/directorio/professional.types";
import type { DirectorioFilterState } from "@shared/directorio/directorio.filters";
import { DIR_COPY, type DirLang } from "@directorio-public/data/copy";

// DIR-2 · Buscador + 3 filtros (especialidad · ubicación · tier) del grid del directorio.
export function DirectorioFilters({ lang, categories, locations, filters, onChange }: {
  lang: DirLang; categories: DirectorioCategory[]; locations: string[];
  filters: DirectorioFilterState; onChange: (f: DirectorioFilterState) => void;
}) {
  const c = DIR_COPY[lang];
  const set = (patch: Partial<DirectorioFilterState>) => onChange({ ...filters, ...patch });
  const sel = "rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground";
  const tiers: [string, string][] = [["basico", c.tierBasico], ["elite", c.tierElite], ["premium", c.tierPremium]];
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input value={filters.q} onChange={(e) => set({ q: e.target.value })} placeholder={c.searchPh}
          className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground" />
      </div>
      <select value={filters.category} onChange={(e) => set({ category: e.target.value })} className={sel}>
        <option value="">{c.fAllSpecialties}</option>
        {categories.map((cat) => <option key={cat.key} value={cat.key}>{lang === "es" ? cat.labelEs : cat.labelEn}</option>)}
      </select>
      <select value={filters.location} onChange={(e) => set({ location: e.target.value })} className={sel}>
        <option value="">{c.fAllLocations}</option>
        {locations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
      </select>
      <select value={filters.tier} onChange={(e) => set({ tier: e.target.value })} className={sel}>
        <option value="">{c.fAllTiers}</option>
        {tiers.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
      </select>
    </div>
  );
}
