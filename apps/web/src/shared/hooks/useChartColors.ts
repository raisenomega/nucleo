import { useEffect, useState } from "react";

// Resuelve los tokens del tema a strings hsl() USABLES como atributo SVG de recharts (fill/stroke).
// Las variables CSS NO resuelven como atributo SVG → sin esto las gráficas salen en negro. Lee --primary y
// afines en runtime, así siguen la identidad núcleo (ámbar) sin hardcodear hex (cumple el guardrail).
export type ChartColors = { primary: string; grid: string; axis: string; card: string };
const FALLBACK: ChartColors = { primary: "hsl(38 85% 55%)", grid: "hsl(225 13% 88%)", axis: "hsl(225 10% 40%)", card: "hsl(0 0% 100%)" };

export function useChartColors(): ChartColors {
  const [c, setC] = useState<ChartColors>(FALLBACK);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const s = getComputedStyle(document.documentElement);
    const v = (name: string, fb: string) => { const x = s.getPropertyValue(name).trim(); return x ? `hsl(${x})` : fb; };
    setC({
      primary: v("--primary", FALLBACK.primary), grid: v("--border", FALLBACK.grid),
      axis: v("--muted-foreground", FALLBACK.axis), card: v("--card", FALLBACK.card),
    });
  }, []);
  return c;
}
