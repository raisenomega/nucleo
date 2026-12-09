import { useEffect, useState } from "react";

// País del tenant por geolocalización del navegador (BigDataCloud, sin key, CORS; coords redondeadas ~1km).
// Default PR. Lo usa la prensa local para elegir los periódicos del país. El permiso lo cachea el navegador.
export function useCountry(): string {
  const [cc, setCc] = useState("PR");
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (p) => {
      try {
        const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${p.coords.latitude.toFixed(2)}&longitude=${p.coords.longitude.toFixed(2)}&localityLanguage=en`);
        if (!r.ok) return;
        const j = (await r.json()) as { countryCode?: string };
        if (j.countryCode) setCc(j.countryCode);
      } catch { /* mantiene el default */ }
    }, () => undefined, { maximumAge: 300000, timeout: 8000 });
  }, []);
  return cc;
}
