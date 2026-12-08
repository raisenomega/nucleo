import { BLOCK_KEYS, type BlockKey, type DestinoData } from "./destino.types";
import type { FieldDef } from "./destino.fields";

export type Fill = "completo" | "incompleto" | "vacio";

// Estado de llenado de un bloque: completo (todos sus inputs con texto), incompleto (algunos), vacío (ninguno
// o aún sin inputs definidos). Alimenta la línea de tiempo con el semáforo verde/amarillo/rojo.
export function blockFill(block: BlockKey, fields: FieldDef[], data: DestinoData): Fill {
  const defs = fields.filter((f) => f.block === block);
  if (defs.length === 0) return "vacio";
  const filled = defs.filter((f) => (data.fields[f.key] ?? "").trim().length > 0).length;
  if (filled === 0) return "vacio";
  return filled === defs.length ? "completo" : "incompleto";
}

export function allFills(fields: FieldDef[], data: DestinoData): Fill[] {
  return BLOCK_KEYS.map((k) => blockFill(k, fields, data));
}
