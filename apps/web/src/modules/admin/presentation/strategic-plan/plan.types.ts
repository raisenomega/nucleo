// Plan Estratégico en Una Página (OPSP) · hoja EQUIPO (Factores para la Reputación).
// Listas de longitud dinámica (botón + en el modal). Semáforos = filas con color de severidad elegible.

export type Sev = "verde" | "ambar" | "rojo";
export type SemRow = { sev: Sev; text: string };
export const SEVS: Sev[] = ["verde", "ambar", "rojo"];
export const MAX_LEN = 10000; // capacidad por casilla / input

export type EquipoData = {
  empleados: string[]; clientes: string[]; accionistas: string[];
  valores: string; proposito: string; objetivos: string; metas: string; territorio: string;
  acciones: string[]; impulsos: string[]; iniciativas: string[];
  utilidadPorX: string; bhag: string; promesaIndicador: string; promesas: string;
  criticoEquipo: SemRow[]; criticoProcesos: SemRow[];
  fortalezas: string[]; debilidades: string[];
};

export const rep = (n: number): string[] => Array.from({ length: n }, () => "");
export const defSem = (): SemRow[] => [{ sev: "verde", text: "" }, { sev: "ambar", text: "" }, { sev: "rojo", text: "" }];

export function emptyEquipo(): EquipoData {
  return {
    empleados: rep(3), clientes: rep(3), accionistas: rep(3),
    valores: "", proposito: "", objetivos: "", metas: "", territorio: "",
    acciones: rep(5), impulsos: rep(5), iniciativas: rep(5),
    utilidadPorX: "", bhag: "", promesaIndicador: "", promesas: "",
    criticoEquipo: defSem(), criticoProcesos: defSem(),
    fortalezas: rep(3), debilidades: rep(3),
  };
}
