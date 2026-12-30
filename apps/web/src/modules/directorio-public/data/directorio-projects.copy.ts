import type { DirLang } from "@directorio-public/data/copy";

// DIR-R21 · Copy de proyectos destacados (editor del pro + título de la sección pública).
export const DIR_PROJ_COPY = {
  es: { title: "Proyectos destacados", name: "Nombre del proyecto", year: "Año", rating: "Estrellas (1-5)", add: "Agregar proyecto", empty: "Aún no has agregado proyectos.", del: "Eliminar", namePh: "ej. Auditoría anual 2024", yearPh: "ej. 2024", ratingPh: "1 a 5" },
  en: { title: "Featured projects", name: "Project name", year: "Year", rating: "Stars (1-5)", add: "Add project", empty: "No projects added yet.", del: "Remove", namePh: "e.g. Annual audit 2024", yearPh: "e.g. 2024", ratingPh: "1 to 5" },
} as const;
export type DirProjCopy = (typeof DIR_PROJ_COPY)[DirLang];
