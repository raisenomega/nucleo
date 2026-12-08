// OPSP · hoja PROCESO (Factores de Productividad). Reusa los átomos de plan.types (Sev/SemRow/MAX_LEN/SEVS).
import { defSem, rep, type SemRow } from "./plan.types";

export type DuoRow = { a: string; b: string }; // a = texto · b = segundo campo (Quién / Meta / Plazo)

export type ProcesoData = {
  producirComprar: string[]; vender: string[]; contabilidad: string[];
  rocas: DuoRow[]; // Prioridades – Rocas (+ Quién)
  fechaLimite: string; objetivoMedible: string; lema: string; disenoMarcador: string;
  indicadores: DuoRow[]; // Indicadores Clave (+ Meta)
  prioridadesTrim: DuoRow[]; // Prioridades Trimestrales (+ Plazo)
  critico1: SemRow[]; critico2: SemRow[]; critico3: SemRow[]; critico4: SemRow[];
  celebracion: string; recompensa: string;
  tendencias: string[]; cuellos: string[];
};

export const duo = (n: number): DuoRow[] => Array.from({ length: n }, () => ({ a: "", b: "" }));

export function emptyProceso(): ProcesoData {
  return {
    producirComprar: rep(3), vender: rep(3), contabilidad: rep(3),
    rocas: duo(4),
    fechaLimite: "", objetivoMedible: "", lema: "", disenoMarcador: "",
    indicadores: duo(3), prioridadesTrim: duo(5),
    critico1: defSem(), critico2: defSem(), critico3: defSem(), critico4: defSem(),
    celebracion: "", recompensa: "",
    tendencias: rep(6), cuellos: rep(6),
  };
}
