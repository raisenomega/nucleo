import type { Perm } from "@admin/domain/module-access";
import type { ValuesView } from "./ValuesChips";

// Mapa sesión (chip) → módulo de acceso. El CEO otorga por empleado/rol qué sesiones ve cada quien.
export const CV_MOD: Record<ValuesView, string> = {
  destino: "cv_destino", pilares: "cv_pilares", equipo: "cv_equipo", proceso: "cv_proceso", dominio: "cv_dominio",
};

const ORDER: ValuesView[] = ["destino", "pilares", "equipo", "proceso", "dominio"];

// Sesiones que el usuario actual puede VER (según can(mod,"view")). Preserva el orden de los chips.
export function allowedValuesViews(can: (mod: string, perm?: Perm) => boolean): ValuesView[] {
  return ORDER.filter((v) => can(CV_MOD[v], "view"));
}
