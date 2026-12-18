import type { MonthRow } from "./forense-activate";

// Estado de cada celda del calendario (regla dura §1-bis): 'available' = con paquete, bloqueado → casilla;
// 'aldia' = ya desbloqueado (sin casilla); 'none' = sin paquete / mes corriente / futuro (no comprable).
export type Cell = { month: string; state: "available" | "aldia" | "none" };

export const curMonthStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};

const mkey = (year: number, mi: number) => `${year}-${String(mi + 1).padStart(2, "0")}-01`;

// Años con al menos un mes con paquete, de más reciente a más antiguo.
export function yearsWithData(rows: MonthRow[]): number[] {
  const ys = new Set<number>();
  rows.forEach((r) => { if (r.hasRun) ys.add(Number(r.month.slice(0, 4))); });
  return [...ys].sort((a, b) => b - a);
}

// Los 12 meses (Ene→Dic) del año con su estado. El mes corriente y los futuros nunca son comprables.
export function yearCells(year: number, rows: MonthRow[], cur: string): Cell[] {
  const by = new Map(rows.map((r) => [r.month, r]));
  return Array.from({ length: 12 }, (_, mi) => {
    const month = mkey(year, mi);
    const r = by.get(month);
    if (month >= cur || !r || !r.hasRun) return { month, state: "none" };
    return { month, state: r.unlocked ? "aldia" : "available" };
  });
}
