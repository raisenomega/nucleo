import { Trophy, LineChart, Cpu, Clapperboard, FlaskConical, HeartPulse, Palette, Plane, Church } from "lucide-react";
import type { TranslationKey } from "@shared/i18n";

export type Categoria = { id: string; key: TranslationKey; Icon: typeof Trophy; live: boolean };

// 9 categorías del Hub. `live` = con feed cableado en el Edge (foto+titular reales); el resto, esqueleto.
// El carrusel las pasa de 3 en 3, infinito. Las 3 primeras ya están en vivo.
export const CATEGORIAS: Categoria[] = [
  { id: "deportes", key: "nvCatDeportes", Icon: Trophy, live: true },
  { id: "finanzas", key: "nvCatFinanzas", Icon: LineChart, live: true },
  { id: "tecnologia", key: "nvCatTecnologia", Icon: Cpu, live: true },
  { id: "entretenimiento", key: "nvCatEntretenimiento", Icon: Clapperboard, live: true },
  { id: "ciencia", key: "nvCatCiencia", Icon: FlaskConical, live: true },
  { id: "salud", key: "nvCatSalud", Icon: HeartPulse, live: true },
  { id: "cultura", key: "nvCatCultura", Icon: Palette, live: true },
  { id: "viajes", key: "nvCatViajes", Icon: Plane, live: true },
  { id: "cristianismo", key: "nvCatCristianismo", Icon: Church, live: true },
];

export const categoriaKey = (id: string): TranslationKey =>
  CATEGORIAS.find((c) => c.id === id)?.key ?? "nvNews";
