// Etiqueta de hora localizada a partir del ISO de Open-Meteo (ej. "2026-12-08T14:00" → "2 p. m." / "2 PM").
export function hourLabel(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale, { hour: "numeric" });
}

// Hora con minutos (amanecer/atardecer): "6:12 a. m." / "6:12 AM". Vacío si no hay ISO.
export function clockLabel(iso: string, locale: string): string {
  return iso ? new Date(iso).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" }) : "";
}
