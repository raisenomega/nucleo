import { useEffect, useMemo, useState } from "react";
import { listDirectorioCategories, listActiveProfessionals } from "@shared/directorio/directorio.repository";
import type { DirectorioCategory, PublicProfessional } from "@shared/directorio/professional.types";
import { EMPTY_FILTERS, filterProfessionals, locationOptions, type DirectorioFilterState } from "@shared/directorio/directorio.filters";

// DIR-2 · Carga el directorio público + estado de filtros; devuelve el resultado ya filtrado (client-side, dataset v1).
export function useDirectorioGrid() {
  const [categories, setCategories] = useState<DirectorioCategory[]>([]);
  const [all, setAll] = useState<PublicProfessional[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<DirectorioFilterState>(EMPTY_FILTERS);
  useEffect(() => {
    void listDirectorioCategories().then(setCategories);
    void listActiveProfessionals().then((p) => { setAll(p); setLoading(false); });
  }, []);
  const locations = useMemo(() => locationOptions(all), [all]);
  const results = useMemo(() => filterProfessionals(all, filters), [all, filters]);
  return { categories, locations, results, filters, setFilters, loading };
}
