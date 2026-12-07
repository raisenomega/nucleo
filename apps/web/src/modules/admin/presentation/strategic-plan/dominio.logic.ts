import type { DominioData, Rol, Variable } from "./dominio.types";
import { VARIABLES } from "./dominio.types";

// Puntaje por rol (0..100) → alimenta el triángulo y el puntaje visible. Veredicto = cuántas variables se "dominan".
export const SCORE: Record<Rol, number> = { dominar: 100, mantener: 55, sacrificar: 20, sin: 0 };

export type Verdict = "sin" | "foco" | "doble" | "medio";

export function domCount(d: DominioData): number {
  return VARIABLES.filter((k) => d[k] === "dominar").length;
}

export function verdictOf(d: DominioData): Verdict {
  const n = domCount(d);
  if (n === 0) return "sin";
  if (n === 1) return "foco";
  if (n === 2) return "doble";
  return "medio";
}

// Variable dominante única → define el "tipo de negocio" (disciplina de valor). Null si hay 0 o >1.
export function dominantVar(d: DominioData): Variable | null {
  const v = VARIABLES.filter((k) => d[k] === "dominar");
  return v.length === 1 ? (v[0] ?? null) : null;
}
