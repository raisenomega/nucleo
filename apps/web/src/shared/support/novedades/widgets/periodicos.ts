export type Periodico = { id: string; name: string };

// Los 4 principales periódicos por país (dato público, no marca de cliente). El id apunta al feed RSS
// legal que vive en el Edge news-feed (PAPERS). Default PR. Ampliable por país (clave = countryCode ISO-2).
export const PERIODICOS: Record<string, Periodico[]> = {
  PR: [
    { id: "elnuevodia", name: "El Nuevo Día" },
    { id: "primerahora", name: "Primera Hora" },
    { id: "elvocero", name: "El Vocero" },
    { id: "metropr", name: "Metro PR" },
  ],
  MX: [
    { id: "eluniversal", name: "El Universal" },
    { id: "reforma", name: "Reforma" },
    { id: "milenio", name: "Milenio" },
    { id: "excelsior", name: "Excélsior" },
  ],
};

export function periodicosFor(cc: string): Periodico[] {
  return PERIODICOS[cc.toUpperCase()] ?? PERIODICOS.PR ?? [];
}

export const periodicoNombre = (id: string): string =>
  Object.values(PERIODICOS).flat().find((p) => p.id === id)?.name ?? id;
