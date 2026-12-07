import { useEffect, useState } from "react";

// Resuelve los tokens del tema a strings hsl() CON COMAS, válidas como atributo SVG de recharts. La sintaxis
// con espacios (hsl(38 85% 55%)) NO se parsea como atributo → las gráficas salían en NEGRO. Además expone una
// paleta categórica validada (colorblind-safe, script dataviz) para series múltiples (dona) + verde de aciertos.
export type ChartColors = { primary: string; grid: string; axis: string; card: string; success: string; series: string[] };
const SERIES = ["hsl(36, 79%, 57%)", "hsl(220, 84%, 56%)", "hsl(135, 47%, 46%)", "hsl(258, 90%, 66%)", "hsl(348, 72%, 59%)", "hsl(171, 77%, 35%)"];
const FALLBACK: ChartColors = {
  primary: "hsl(38, 85%, 55%)", grid: "hsl(225, 13%, 88%)", axis: "hsl(225, 10%, 40%)",
  card: "hsl(0, 0%, 100%)", success: "hsl(135, 47%, 46%)", series: SERIES,
};

export function useChartColors(): ChartColors {
  const [c, setC] = useState<ChartColors>(FALLBACK);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const s = getComputedStyle(document.documentElement);
    const v = (name: string, fb: string) => { const x = s.getPropertyValue(name).trim(); return x ? `hsl(${x.replace(/\s+/g, ", ")})` : fb; };
    setC({
      primary: v("--primary", FALLBACK.primary), grid: v("--border", FALLBACK.grid),
      axis: v("--muted-foreground", FALLBACK.axis), card: v("--card", FALLBACK.card),
      success: FALLBACK.success, series: SERIES,
    });
  }, []);
  return c;
}
