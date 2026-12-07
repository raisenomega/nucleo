// OPSP · hoja PILARES (Foro de Crecimiento). Pirámide en cascada de 7 pilares (base→cima). Cada pilar lleva su texto
// y una autoevaluación de coherencia: coherente (match) · mejorar (duda) · incoherente (sin coherencia) · sin (vacío).
export type Est = "coherente" | "mejorar" | "incoherente" | "sin";
export type PilarKey = "valores" | "proposito" | "objetivos" | "meta" | "pasos" | "itinerario" | "rendicion";
export type Pilar = { text: string; est: Est };
export type PilarData = Record<PilarKey, Pilar>;

export const PILAR_KEYS: PilarKey[] = ["valores", "proposito", "objetivos", "meta", "pasos", "itinerario", "rendicion"];
export const PILAR_TOP: PilarKey[] = ["rendicion", "itinerario", "pasos", "meta", "objetivos", "proposito", "valores"];
export const ESTADOS: Est[] = ["coherente", "mejorar", "incoherente"];
export const MAX_PILAR = 3000;

export function emptyPilar(): PilarData {
  return PILAR_KEYS.reduce((a, k) => { a[k] = { text: "", est: "sin" }; return a; }, {} as PilarData);
}
