import { useCallback, useEffect, useState } from "react";
import { parseOM, type Clima, type OMResp } from "@shared/support/novedades/widgets/clima.parse";

const Q = "current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,uv_index_max,sunrise,sunset&hourly=temperature_2m,apparent_temperature,precipitation_probability,wind_speed_10m,relative_humidity_2m,weather_code,is_day&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=7";

// Clima en vivo vía Open-Meteo (sin API key, CORS → client-side). Actual + 7 días + 24 h por hora.
export function useClima(lat: number, lon: number) {
  const [data, setData] = useState<Clima | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(false);
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&${Q}`);
      if (!r.ok) throw new Error("http");
      setData(parseOM((await r.json()) as OMResp));
    } catch { setError(true); } finally { setLoading(false); }
  }, [lat, lon]);
  useEffect(() => { void load(); }, [load]);
  return { data, loading, error, reload: load };
}
