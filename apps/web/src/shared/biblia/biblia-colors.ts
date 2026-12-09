// Colores del resaltador (marca de solo-color → usar bg-*, no border, por el gotcha de border-color global).
// `bg` = fondo del versículo resaltado; `dot` = puntito del swatch en el toolbar. 3 colores, claro/oscuro.
export type Hilite = { id: string; bg: string; dot: string };

export const HILITES: Hilite[] = [
  { id: "amber", bg: "bg-amber-200/70 dark:bg-amber-500/25", dot: "bg-amber-400" },
  { id: "emerald", bg: "bg-emerald-200/70 dark:bg-emerald-500/25", dot: "bg-emerald-400" },
  { id: "sky", bg: "bg-sky-200/70 dark:bg-sky-500/25", dot: "bg-sky-400" },
];

export function hiliteBg(color?: string): string {
  return HILITES.find((h) => h.id === color)?.bg ?? "";
}
