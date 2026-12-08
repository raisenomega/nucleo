import { BLOCK_KEYS, emptyDestino, type DestinoData, type Mark } from "./destino.types";

const MARKS: Mark[] = ["si", "no", ""];

// Tolera datos viejos/ausentes. Solo acepta marcas válidas y valores string en fields.
export function normalizeDestino(raw: unknown): DestinoData {
  const e = emptyDestino();
  if (!raw || typeof raw !== "object") return e;
  const r = raw as { reads?: unknown; fields?: unknown };
  if (r.reads && typeof r.reads === "object") {
    const src = r.reads as Record<string, unknown>;
    for (const k of BLOCK_KEYS) {
      const v = src[k];
      if (typeof v === "string" && MARKS.includes(v as Mark)) e.reads[k] = v as Mark;
    }
  }
  if (r.fields && typeof r.fields === "object") {
    for (const [k, v] of Object.entries(r.fields as Record<string, unknown>)) {
      if (typeof v === "string") e.fields[k] = v;
    }
  }
  return e;
}
