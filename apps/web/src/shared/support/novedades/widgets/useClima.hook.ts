import { useCallback, useEffect, useState } from "react";

export type Clima = { temp: number; humidity: number; code: number; isDay: boolean };
type OMResp = { current: { temperature_2m: number; relative_humidity_2m: number; weather_code: number; is_day: number } };

// Ubicación por defecto (San Juan); la config por tenant/usuario llega en una rebanada futura.
const LAT = 18.47, LON = -66.12;

// Clima en vivo vía Open-Meteo (sin API key, CORS habilitado → client-side). Carga + error + reload.
export function useClima() {
  const [data, setData] = useState<Clima | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,weather_code,is_day`);
      if (!r.ok) throw new Error("http");
      const c = ((await r.json()) as OMResp).current;
      setData({ temp: Math.round(c.temperature_2m), humidity: Math.round(c.relative_humidity_2m), code: c.weather_code, isDay: c.is_day === 1 });
    } catch { setError(true); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return { data, loading, error, reload: load };
}
