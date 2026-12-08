import { useEffect, useState } from "react";
import { reverseCity } from "@shared/support/novedades/widgets/reverse-city";

export type Geo = { lat: number; lon: number; city: string };
// Ubicación por defecto (San Juan) si el navegador niega/no soporta geolocalización.
const FALLBACK: Geo = { lat: 18.47, lon: -66.12, city: "San Juan" };

// Geolocalización del navegador → coords + ciudad (reverse geocode). El navegador cachea el permiso;
// maximumAge reutiliza una posición reciente para no re-prensar el GPS en cada montaje.
export function useGeo(locale: string) {
  const [geo, setGeo] = useState<Geo>(FALLBACK);
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (p) => {
      const lat = p.coords.latitude, lon = p.coords.longitude;
      const city = await reverseCity(lat, lon, locale);
      setGeo({ lat, lon, city });
    }, () => undefined, { maximumAge: 300000, timeout: 8000 });
  }, [locale]);
  return geo;
}
