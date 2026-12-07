import type { PilarData, Est } from "./pilar.types";
import { PILAR_KEYS } from "./pilar.types";

// Puntaje por estado de coherencia. El veredicto = salud de la pirámide (la cadena es tan fuerte como su eslabón débil).
export const EST_SCORE: Record<Est, number> = { coherente: 100, mejorar: 55, incoherente: 20, sin: 0 };

export type PVerdict = "sin" | "solida" | "ajustes" | "grietas" | "construccion";

export function counts(d: PilarData) {
  const v = PILAR_KEYS.map((k) => d[k].est);
  return {
    coh: v.filter((e) => e === "coherente").length,
    mej: v.filter((e) => e === "mejorar").length,
    inc: v.filter((e) => e === "incoherente").length,
    sin: v.filter((e) => e === "sin").length,
  };
}

export function pVerdict(d: PilarData): PVerdict {
  const c = counts(d);
  if (c.sin === PILAR_KEYS.length) return "sin";
  if (c.inc > 0) return "grietas";
  if (c.sin > 0) return "construccion";
  if (c.mej > 0) return "ajustes";
  return "solida";
}

export function pScore(d: PilarData): number {
  const total = PILAR_KEYS.reduce((s, k) => s + EST_SCORE[d[k].est], 0);
  return Math.round(total / PILAR_KEYS.length);
}
