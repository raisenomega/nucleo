// Frecuencia de suscripción: el value del option es `Nw` (semanas) o `Nm` (meses) — el MISMO formato que el
// checkout mapea a Stripe (recurring[interval]=week/month, interval_count=N). El motor cobra con el `price` del tier.
export type FreqUnit = "w" | "m";

export const parseFreq = (value: string): { count: number; unit: FreqUnit } => {
  const m = /^(\d+)([wm])$/.exec(value ?? "");
  return m ? { count: Number(m[1]), unit: m[2] as FreqUnit } : { count: 4, unit: "w" };
};

export const freqValue = (count: number, unit: FreqUnit): string => `${Math.max(1, Math.floor(count) || 1)}${unit}`;

export const freqLabel = (count: number, unit: FreqUnit, en: boolean): string => {
  const n = Math.max(1, Math.floor(count) || 1);
  const w = en ? (n === 1 ? "week" : "weeks") : (n === 1 ? "semana" : "semanas");
  const mo = en ? (n === 1 ? "month" : "months") : (n === 1 ? "mes" : "meses");
  return `${en ? "Every" : "Cada"} ${n} ${unit === "m" ? mo : w}`;
};

// ¿Es un campo de frecuencia? Alguna opción con value `Nw`/`Nm`.
export const isFrequencyField = (values: string[]): boolean => values.some((v) => /^\d+[wm]$/.test(v ?? ""));
