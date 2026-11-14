import { AgentMarkdown } from "@cognition/presentation/AgentMarkdown";
import { AgentChartView } from "@cognition/presentation/AgentChartView";
import type { ChartSpec } from "@cognition/domain/agent-artifacts";

// Renderiza el informe estilo chat (AgentMarkdown: negrita/emoji/tablas) con las gráficas ```chart
// intercaladas por mesa. Divide el markdown en bloques; par = texto, impar = JSON de gráfica.
export function AgentReportRender({ md }: { md: string }) {
  const parts = md.split(/```chart\s*([\s\S]*?)```/);
  return (
    <div className="space-y-3">
      {parts.map((part, i) => {
        if (i % 2 === 0) return part.trim() ? <AgentMarkdown key={i} text={part} /> : null;
        try {
          const spec = JSON.parse(part.trim()) as ChartSpec;
          return <div key={i} className="rounded-lg border border-border p-2"><p className="mb-1 text-xs font-bold text-foreground">{spec.title}</p><AgentChartView spec={spec} /></div>;
        } catch { return null; }
      })}
    </div>
  );
}
