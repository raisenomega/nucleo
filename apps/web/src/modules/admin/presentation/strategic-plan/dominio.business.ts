import type { DominioData } from "./dominio.types";
import { VARIABLES } from "./dominio.types";
import { BIZ_ES, BIZ_EN } from "./dominio.business.data";

// Clasifica SIEMPRE un tipo de negocio (15 arquetipos) según la votación. Cada elección tiene consecuencia: no hay
// resultado neutro. keyOf es puro y determinista; el contenido (nombre, ejemplos reales, consecuencia) vive en .data.
export type Tone = "good" | "warn" | "bad";
export type Archetype = { name: string; examples: string; result: string; tone: Tone };
export type BizKey =
  | "sinDefinir" | "generalista" | "precioCalidad" | "precioServicio" | "precioPuro"
  | "calidadServicio" | "calidadPrecio" | "calidadPura" | "servicioCalidad" | "servicioPrecio"
  | "servicioPura" | "dobleValor" | "dobleLujo" | "dobleConveniencia" | "atrapado";

export function keyOf(d: DominioData): BizKey {
  const doms = VARIABLES.filter((k) => d[k] === "dominar");
  if (doms.length === 3) return "atrapado";
  if (doms.length === 0) return VARIABLES.some((k) => d[k] === "mantener") ? "generalista" : "sinDefinir";
  if (doms.length === 2) {
    const s = new Set(doms);
    if (s.has("precio") && s.has("calidad")) return "dobleValor";
    if (s.has("calidad") && s.has("servicio")) return "dobleLujo";
    return "dobleConveniencia";
  }
  const dom = doms[0];
  if (dom === "precio") return d.calidad === "mantener" ? "precioCalidad" : d.servicio === "mantener" ? "precioServicio" : "precioPuro";
  if (dom === "calidad") return d.servicio === "mantener" ? "calidadServicio" : d.precio === "mantener" ? "calidadPrecio" : "calidadPura";
  return d.calidad === "mantener" ? "servicioCalidad" : d.precio === "mantener" ? "servicioPrecio" : "servicioPura";
}

export const businessOf = (d: DominioData, en: boolean): Archetype => (en ? BIZ_EN : BIZ_ES)[keyOf(d)];
