import { emptyProceso, type ProcesoData, type DuoRow } from "./proceso.types";
import { defSem, SEVS, type Sev, type SemRow } from "./plan.types";

const normList = (v: unknown, fb: string[]): string[] => (Array.isArray(v) ? v.map((x) => String(x ?? "")) : fb);

function normDuo(v: unknown, fb: DuoRow[]): DuoRow[] {
  if (!Array.isArray(v)) return fb;
  return v.map((r) => {
    const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
    return { a: String(o.a ?? ""), b: String(o.b ?? "") };
  });
}

function normSem(v: unknown): SemRow[] {
  if (Array.isArray(v)) {
    return v.map((r) => {
      const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
      return { sev: SEVS.includes(o.sev as Sev) ? (o.sev as Sev) : "verde", text: String(o.text ?? "") };
    });
  }
  return defSem();
}

export function normalizeProceso(raw: unknown): ProcesoData {
  const b = emptyProceso();
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const s = (k: keyof ProcesoData): string => String(o[k] ?? "");
  return {
    producirComprar: normList(o.producirComprar, b.producirComprar), vender: normList(o.vender, b.vender), contabilidad: normList(o.contabilidad, b.contabilidad),
    rocas: normDuo(o.rocas, b.rocas),
    fechaLimite: s("fechaLimite"), objetivoMedible: s("objetivoMedible"), lema: s("lema"), disenoMarcador: s("disenoMarcador"),
    indicadores: normDuo(o.indicadores, b.indicadores), prioridadesTrim: normDuo(o.prioridadesTrim, b.prioridadesTrim),
    critico1: normSem(o.critico1), critico2: normSem(o.critico2), critico3: normSem(o.critico3), critico4: normSem(o.critico4),
    celebracion: s("celebracion"), recompensa: s("recompensa"),
    tendencias: normList(o.tendencias, b.tendencias), cuellos: normList(o.cuellos, b.cuellos),
  };
}
