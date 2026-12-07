// Plan Estratégico en Una Página (OPSP) · hoja EQUIPO (Factores para la Reputación).
// Forma fiel al PDF de referencia. Persistido en jsonb bajo la clave 'equipo' del plan del tenant.

export type Semaforo = { verde: string; ambar: string; rojo: string };

export type EquipoData = {
  empleados: string[]; // 3
  clientes: string[]; // 3
  accionistas: string[]; // 3
  valores: string; // Debo / no Debo
  proposito: string; // Para qué
  objetivos: string; // 3-5 años · Dónde
  metas: string; // 1 año · Qué
  territorio: string;
  acciones: string[]; // 5 · para vivir Valores, Propósito y BHAG
  impulsos: string[]; // 5 · capacidades
  iniciativas: string[]; // 5
  utilidadPorX: string;
  bhag: string; // meta 10-25 años
  promesaIndicador: string; // indicador de la promesa de marca
  promesas: string; // promesas de marca
  criticoEquipo: Semaforo;
  criticoProcesos: Semaforo;
  fortalezas: string[]; // 3
  debilidades: string[]; // 3
};

const triad = (): string[] => ["", "", ""];
const five = (): string[] => ["", "", "", "", ""];
const sem = (): Semaforo => ({ verde: "", ambar: "", rojo: "" });

export function emptyEquipo(): EquipoData {
  return {
    empleados: triad(), clientes: triad(), accionistas: triad(),
    valores: "", proposito: "", objetivos: "", metas: "", territorio: "",
    acciones: five(), impulsos: five(), iniciativas: five(),
    utilidadPorX: "", bhag: "", promesaIndicador: "", promesas: "",
    criticoEquipo: sem(), criticoProcesos: sem(),
    fortalezas: triad(), debilidades: triad(),
  };
}
