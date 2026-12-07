import { emptyEquipo, defSem, SEVS, type EquipoData, type Sev, type SemRow } from "./plan.types";

// Normaliza el jsonb guardado a EquipoData. Tolera el formato viejo de semáforo ({verde,ambar,rojo})
// y listas ausentes/cortas — así datos previos siguen cargando tras pasar a listas dinámicas.
const normList = (v: unknown, fb: string[]): string[] => (Array.isArray(v) ? v.map((x) => String(x ?? "")) : fb);

function normSem(v: unknown): SemRow[] {
  if (Array.isArray(v)) {
    return v.map((r) => {
      const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
      return { sev: SEVS.includes(o.sev as Sev) ? (o.sev as Sev) : "verde", text: String(o.text ?? "") };
    });
  }
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    const rows = SEVS.filter((s) => s in o).map((s) => ({ sev: s, text: String(o[s] ?? "") }));
    return rows.length ? rows : defSem();
  }
  return defSem();
}

export function normalizeEquipo(raw: unknown): EquipoData {
  const b = emptyEquipo();
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const s = (k: keyof EquipoData): string => String(o[k] ?? "");
  return {
    ...b,
    empleados: normList(o.empleados, b.empleados), clientes: normList(o.clientes, b.clientes), accionistas: normList(o.accionistas, b.accionistas),
    valores: s("valores"), proposito: s("proposito"), objetivos: s("objetivos"), metas: s("metas"), territorio: s("territorio"),
    acciones: normList(o.acciones, b.acciones), impulsos: normList(o.impulsos, b.impulsos), iniciativas: normList(o.iniciativas, b.iniciativas),
    utilidadPorX: s("utilidadPorX"), bhag: s("bhag"), promesaIndicador: s("promesaIndicador"), promesas: s("promesas"),
    criticoEquipo: normSem(o.criticoEquipo), criticoProcesos: normSem(o.criticoProcesos),
    fortalezas: normList(o.fortalezas, b.fortalezas), debilidades: normList(o.debilidades, b.debilidades),
  };
}
