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
    { key: "mensual", label: "Informe Mensual", count: 12,
      period: `Informe MENSUAL. Enfocá tu diagnóstico en el MES EN CURSO (${month} ${year}) y traé los comparativos mes-vs-mes (MoM) y año-vs-año (YoY, mismo corte de ${year - 1}) donde tu herramienta dé histórico.`,
      periodLabel: `${month} ${year} (comparado con ${year - 1})` },
  ];
}
