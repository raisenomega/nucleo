import type { Rol } from "../dominio.types";

// Colores por rol. Señales de color via bg-*/fill-* (tokens y paleta estándar), nunca border (gotcha global border-color).
export const ROL_DOT: Record<Rol, string> = { dominar: "bg-emerald-500", mantener: "bg-amber-500", sacrificar: "bg-slate-400", sin: "bg-muted" };
export const ROL_FILL: Record<Rol, string> = { dominar: "fill-emerald-500", mantener: "fill-amber-500", sacrificar: "fill-slate-400", sin: "fill-muted" };
export const ROL_R: Record<Rol, number> = { dominar: 19, mantener: 14, sacrificar: 10, sin: 7 };
