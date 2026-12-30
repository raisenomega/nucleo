import type { DirLang } from "@directorio-public/data/copy";

// DIR-R21 · Copy de proyectos destacados (editor del pro + título de la sección pública).
export const DIR_PROJ_COPY = {
  es: { title: "Proyectos destacados", name: "Nombre del proyecto", year: "Año", rating: "Estrellas (1-5)", add: "Agregar proyecto", empty: "Aún no has agregado proyectos.", del: "Eliminar" },
  en: { title: "Featured projects", name: "Project name", year: "Year", rating: "Stars (1-5)", add: "Add project", empty: "No projects added yet.", del: "Remove" },
} as const;
export type DirProjCopy = (typeof DIR_PROJ_COPY)[DirLang];
