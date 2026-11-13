import type { HeatmapSpec } from "@cognition/domain/agent-artifacts";

// Heatmap: grilla de celdas coloreadas por intensidad del valor (alpha HSL, no hex).
export function AgentHeatmapView({ spec }: { spec: HeatmapSpec }) {
  const max = Math.max(1, ...spec.days.map((d) => d.value));
  return (
    <div>
      <h2 className="mb-3 font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <div className="flex flex-wrap gap-1">
        {spec.days.map((d, i) => (
          <div key={i} title={`${d.date}: ${d.value}`} className="h-5 w-5 rounded-sm border border-border"
            style={{ backgroundColor: `hsl(217 91% 55% / ${0.1 + 0.9 * (d.value / max)})` }} />
        ))}
      </div>
    </div>
  );
}
