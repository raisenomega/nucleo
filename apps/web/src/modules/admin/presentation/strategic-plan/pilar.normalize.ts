import { emptyPilar, ESTADOS, PILAR_KEYS, type PilarData, type Est } from "./pilar.types";

const est = (v: unknown): Est => (ESTADOS.includes(v as Est) ? (v as Est) : "sin");

// Tolera registros viejos/ausentes: estado desconocido → "sin"; texto ausente → "".
export function normalizePilar(raw: unknown): PilarData {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const b = emptyPilar();
  for (const k of PILAR_KEYS) {
    const p = (o[k] && typeof o[k] === "object" ? o[k] : {}) as Record<string, unknown>;
    b[k] = { text: String(p.text ?? ""), est: est(p.est) };
  }
  return b;
}
