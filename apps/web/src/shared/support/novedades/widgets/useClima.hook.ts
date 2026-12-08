import { useCallback, useEffect, useState } from "react";

export type ClimaDay = { date: string; max: number; min: number; code: number };
export type Clima = { temp: number; humidity: number; code: number; isDay: boolean; days: ClimaDay[] };
type Daily = { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; weather_code: number[] };
type OMResp = { current: { temperature_2m: number; relative_humidity_2m: number; weather_code: number; is_day: number }; daily: Daily };

// Clima en vivo vía Open-Meteo (sin API key, CORS habilitado → client-side). Actual + pronóstico 7 días.
export function useClima(lat: number, lon: number) {
  const [data, setData] = useState<Clima | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=fahrenheit&timezone=auto&forecast_days=7`);
      if (!r.ok) throw new Error("http");
      const j = (await r.json()) as OMResp;
      const d = j.daily;
      const days = d.time.map((date, i) => ({ date, max: Math.round(d.temperature_2m_max[i] ?? 0), min: Math.round(d.temperature_2m_min[i] ?? 0), code: d.weather_code[i] ?? 0 }));
      const c = j.current;
      setData({ temp: Math.round(c.temperature_2m), humidity: Math.round(c.relative_humidity_2m), code: c.weather_code, isDay: c.is_day === 1, days });
    } catch { setError(true); } finally { setLoading(false); }
  }, [lat, lon]);
  useEffect(() => { void load(); }, [load]);
  return { data, loading, error, reload: load };
}
