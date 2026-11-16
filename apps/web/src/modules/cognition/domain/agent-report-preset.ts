// Presets de período del Informe de Junta (un MISMO motor, distinta ventana/profundidad). Puro.
// Semanal = la semana pasada (WoW); Mensual = el mes en curso (MoM + YoY). Extensible a Trim/Anual.
export interface ReportPreset {
  readonly key: "semanal" | "mensual";
  readonly label: string;
  readonly count: number;        // piso de frentes por agente (profundidad)
  readonly period: string;       // instrucción de ventana + comparativas para cada agente
  readonly periodLabel: string;  // etiqueta legible para la portada
}

const d = (date: Date) => date.toISOString().slice(0, 10);
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function reportPresets(now: Date): ReportPreset[] {
  const today = d(now);
  const weekAgo = d(new Date(now.getTime() - 7 * 864e5));
  const month = MONTHS[now.getMonth()] ?? "";
  const year = now.getFullYear();
  return [
    { key: "semanal", label: "Informe Semanal", count: 3,
      period: `Informe SEMANAL. Enfocá tu diagnóstico en la ÚLTIMA SEMANA (del ${weekAgo} al ${today}) y traé el comparativo semana-vs-semana (WoW) donde tu herramienta dé histórico.`,
      periodLabel: `Semana del ${weekAgo} al ${today}` },
    { key: "mensual", label: "Informe Mensual", count: 6,
      period: `Informe MENSUAL. Enfocá tu diagnóstico en el MES EN CURSO (${month} ${year}) y traé los comparativos mes-vs-mes (MoM) y año-vs-año (YoY, mismo corte de ${year - 1}) donde tu herramienta dé histórico.`,
      periodLabel: `${month} ${year} (comparado con ${year - 1})` },
  ];
}

// Cap de frentes POR MESA dejando ~20% de reserva bajo el techo del Edge (~150s). Las mesas densas
// corren pegadas al muro a count=6 (benchmark cayó 3/3; cfo marginal) y ~1 cae por corrida; capearlas a
// ~80% de su tope seguro les da holgura SIN bajar la profundidad POR frente. Las livianas ya sobran a 6.
const COUNT_CAP: Record<string, number> = {
  benchmark: 4, cfo_virtual: 4, auditor_interno: 4,            // al/sobre el muro a 6 → 80% ≈ 4
  contralor: 5, collector: 5, ma_valuation: 5, customer_success: 5, geopolitica: 5, oficial_rentas: 5, // densas → 20% reserva
};
// Nunca sube el piso del período (min): en Semanal (base 3) no toca nada; en Mensual (base 6) aplica el cap.
export const effectiveCount = (code: string, base: number): number => Math.min(base, COUNT_CAP[code] ?? base);
