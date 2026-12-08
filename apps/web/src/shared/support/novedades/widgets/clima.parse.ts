export type ClimaDay = { date: string; max: number; min: number; code: number; pop: number };
export type ClimaHour = { time: string; temp: number; feels: number; pop: number; wind: number; humidity: number; code: number; isDay: boolean };
export type ClimaMetrics = { feels: number; wind: number; humidity: number; uv: number; sunrise: string; sunset: string };
export type Clima = { temp: number; humidity: number; code: number; isDay: boolean; days: ClimaDay[]; hours: ClimaHour[]; metrics: ClimaMetrics };

type Daily = { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; weather_code: number[]; precipitation_probability_max: number[]; uv_index_max: number[]; sunrise: string[]; sunset: string[] };
type Hourly = { time: string[]; temperature_2m: number[]; apparent_temperature: number[]; precipitation_probability: number[]; wind_speed_10m: number[]; relative_humidity_2m: number[]; weather_code: number[]; is_day: number[] };
type Current = { time: string; temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number };
export type OMResp = { current: Current; daily: Daily; hourly: Hourly };

// Normaliza Open-Meteo: actual + 7 días + 24 h desde la hora actual (índice por "YYYY-MM-DDTHH") + métricas de hoy.
export function parseOM(j: OMResp): Clima {
  const d = j.daily, h = j.hourly, c = j.current;
  const days = d.time.map((date, i) => ({ date, max: Math.round(d.temperature_2m_max[i] ?? 0), min: Math.round(d.temperature_2m_min[i] ?? 0), code: d.weather_code[i] ?? 0, pop: d.precipitation_probability_max[i] ?? 0 }));
  let s = h.time.findIndex((tt) => tt.slice(0, 13) >= c.time.slice(0, 13));
  if (s < 0) s = 0;
  const hours = h.time.slice(s, s + 24).map((time, k) => { const i = s + k; return { time, temp: Math.round(h.temperature_2m[i] ?? 0), feels: Math.round(h.apparent_temperature[i] ?? 0), pop: h.precipitation_probability[i] ?? 0, wind: Math.round(h.wind_speed_10m[i] ?? 0), humidity: h.relative_humidity_2m[i] ?? 0, code: h.weather_code[i] ?? 0, isDay: (h.is_day[i] ?? 1) === 1 }; });
  const metrics = { feels: Math.round(c.apparent_temperature), wind: Math.round(c.wind_speed_10m), humidity: Math.round(c.relative_humidity_2m), uv: Math.round(d.uv_index_max[0] ?? 0), sunrise: d.sunrise[0] ?? "", sunset: d.sunset[0] ?? "" };
  return { temp: Math.round(c.temperature_2m), humidity: Math.round(c.relative_humidity_2m), code: c.weather_code, isDay: c.is_day === 1, days, hours, metrics };
}
