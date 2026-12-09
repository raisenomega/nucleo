export type Periodico = { name: string; url: string };

// Los 4 principales periódicos por país (dato público, no marca de cliente). Esqueleto: el feed en vivo de
// cada uno se cablea después. Default PR. Ampliable por país (clave = countryCode ISO-2).
export const PERIODICOS: Record<string, Periodico[]> = {
  PR: [
    { name: "El Nuevo Día", url: "https://www.elnuevodia.com" },
    { name: "Primera Hora", url: "https://www.primerahora.com" },
    { name: "El Vocero", url: "https://www.elvocero.com" },
    { name: "Metro PR", url: "https://www.metro.pr" },
  ],
  MX: [
    { name: "El Universal", url: "https://www.eluniversal.com.mx" },
    { name: "Reforma", url: "https://www.reforma.com" },
    { name: "Milenio", url: "https://www.milenio.com" },
    { name: "Excélsior", url: "https://www.excelsior.com.mx" },
  ],
};

export function periodicosFor(cc: string): Periodico[] {
  return PERIODICOS[cc.toUpperCase()] ?? PERIODICOS.PR ?? [];
}
