import type { Est } from "../pilar.types";

// Colores por estado de coherencia. Señales via bg-*/fill-* (nunca border, gotcha global border-color).
export const EST_DOT: Record<Est, string> = { coherente: "bg-emerald-500", mejorar: "bg-amber-500", incoherente: "bg-rose-500", sin: "bg-muted" };
export const EST_FILL: Record<Est, string> = { coherente: "fill-emerald-500/25", mejorar: "fill-amber-500/25", incoherente: "fill-rose-500/25", sin: "fill-muted/40" };
export const EST_STROKE: Record<Est, string> = { coherente: "stroke-emerald-500", mejorar: "stroke-amber-500", incoherente: "stroke-rose-500", sin: "stroke-border" };
export const EST_TXT: Record<Est, string> = { coherente: "text-emerald-600", mejorar: "text-amber-600", incoherente: "text-rose-600", sin: "text-muted-foreground" };
