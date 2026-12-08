// Reverse geocoding (BigDataCloud, sin API key, CORS, diseñado para cliente). Coords redondeadas a
// ~1 km (2 decimales) por privacidad. Devuelve "" si falla → la UI usa su etiqueta por defecto.
export async function reverseCity(lat: number, lon: number, locale: string): Promise<string> {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&localityLanguage=${locale}`);
    if (!r.ok) throw new Error("http");
    const j = (await r.json()) as { city?: string; locality?: string };
    return j.city || j.locality || "";
  } catch { return ""; }
}
