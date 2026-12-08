// Modelo de la sesión fundacional Destino·CEO (clave 'destino' del mismo registro OPSP). Precede y gobierna la OPSP.
export type Mark = "si" | "no" | ""; // comprensión de la lectura: entendí / no entendí / sin marcar
export type BlockKey = "b1" | "b2" | "b3" | "b4" | "b5";
export const BLOCK_KEYS: BlockKey[] = ["b1", "b2", "b3", "b4", "b5"];
export const MAX_DESTINO = 3000;

export type DestinoData = {
  reads: Record<BlockKey, Mark>; // marca de comprensión por bloque; cualquiera ("si"/"no") desbloquea su llenado
  fields: Record<string, string>; // inputKey → texto del CEO (hasta 3000 chars)
};

export function emptyDestino(): DestinoData {
  return { reads: { b1: "", b2: "", b3: "", b4: "", b5: "" }, fields: {} };
}
