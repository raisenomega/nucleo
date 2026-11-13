import type { Artifact } from "@cognition/domain/agent-artifacts";
import { AgentChartView } from "@cognition/presentation/AgentChartView";
import { AgentReportView } from "@cognition/presentation/AgentReportView";
import { AgentMetricsView } from "@cognition/presentation/AgentMetricsView";
import { AgentTableView } from "@cognition/presentation/AgentTableView";
import { Agent3DChart } from "@cognition/presentation/Agent3DChart";
import { AgentGaugeView } from "@cognition/presentation/AgentGaugeView";
import { AgentTreemapView } from "@cognition/presentation/AgentTreemapView";
import { AgentFunnelView } from "@cognition/presentation/AgentFunnelView";
import { AgentHeatmapView } from "@cognition/presentation/AgentHeatmapView";
import { AgentTimelineView } from "@cognition/presentation/AgentTimelineView";
import { AgentMapView } from "@cognition/presentation/AgentMapView";

// Despacha el artifact a su vista según el tipo.
export function AgentArtifactBody({ a }: { a: Artifact }) {
  switch (a.kind) {
    case "chart": return <div className="rounded-lg border border-border p-3"><p className="mb-2 font-display text-sm font-bold text-foreground">{a.spec.title}</p><AgentChartView spec={a.spec} /></div>;
    case "chart3d": return <div><h2 className="mb-2 font-display text-xl font-bold text-foreground">{a.spec.title}</h2><Agent3DChart spec={a.spec} /></div>;
    case "metrics": return <AgentMetricsView spec={a.spec} />;
    case "table": return <AgentTableView spec={a.spec} />;
    case "gauge": return <AgentGaugeView spec={a.spec} />;
    case "treemap": return <AgentTreemapView spec={a.spec} />;
    case "funnel": return <AgentFunnelView spec={a.spec} />;
    case "heatmap": return <AgentHeatmapView spec={a.spec} />;
    case "timeline": return <AgentTimelineView spec={a.spec} />;
    case "map": return <AgentMapView spec={a.spec} />;
    case "report": return <AgentReportView spec={a.spec} />;
  }
}
