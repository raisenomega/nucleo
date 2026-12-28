import { useEffect, useState } from "react";
import { listDirectorioCategories, listActiveProfessionals } from "@shared/directorio/directorio.repository";
import type { DirectorioCategory, PublicProfessional } from "@shared/directorio/professional.types";

// Carga los datos públicos del Directorio (categorías + profesionales activos) vía las RPCs _public_* de DIR-0.
export function useDirectorioHome() {
  const [categories, setCategories] = useState<DirectorioCategory[]>([]);
  const [professionals, setProfessionals] = useState<PublicProfessional[]>([]);
  useEffect(() => {
    void listDirectorioCategories().then(setCategories);
    void listActiveProfessionals().then(setProfessionals);
  }, []);
  return { categories, professionals };
}
