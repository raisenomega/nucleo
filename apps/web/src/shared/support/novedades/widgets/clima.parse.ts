export type ClimaDay = { date: string; max: number; min: number; code: number; pop: number };
export type ClimaHour = { time: string; temp: number; pop: number; code: number; isDay: boolean };
export type Clima = { temp: number; humidity: number; code: number; isDay: boolean; days: ClimaDay[]; hours: ClimaHour[] };

type Daily = { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; weather_code: number[]; precipitation_probability_max: number[] };
type Hourly = { time: string[]; temperature_2m: number[]; precipitation_probability: number[]; weather_code: number[]; is_day: number[] };
export type OMResp = { current: { time: string; temperature_2m: number; relative_humidity_2m: number; weather_code: number; is_day: number }; daily: Daily; hourly: Hourly };

// Normaliza la respuesta de Open-Meteo: actual + 7 días + 24 h desde la hora actual (índice por "YYYY-MM-DDTHH").
export function parseOM(j: OMResp): Clima {
  const d = j.daily, h = j.hourly, c = j.current;
  const days = d.time.map((date, i) => ({ date, max: Math.round(d.temperature_2m_max[i] ?? 0), min: Math.round(d.temperature_2m_min[i] ?? 0), code: d.weather_code[i] ?? 0, pop: d.precipitation_probability_max[i] ?? 0 }));
  const cur = c.time.slice(0, 13);
  let s = h.time.findIndex((tt) => tt.slice(0, 13) >= cur);
  if (s < 0) s = 0;
  const hours = h.time.slice(s, s + 24).map((time, k) => { const i = s + k; return { time, temp: Math.round(h.temperature_2m[i] ?? 0), pop: h.precipitation_probability[i] ?? 0, code: h.weather_code[i] ?? 0, isDay: (h.is_day[i] ?? 1) === 1 }; });
  return { temp: Math.round(c.temperature_2m), humidity: Math.round(c.relative_humidity_2m), code: c.weather_code, isDay: c.is_day === 1, days, hours };
}
