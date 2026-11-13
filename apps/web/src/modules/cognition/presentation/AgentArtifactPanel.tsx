import { useRef } from "react";
import { X, Maximize2, Minimize2, FileDown } from "lucide-react";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import type { Artifact } from "@cognition/domain/agent-artifacts";
import { capturePngs } from "@cognition/presentation/agent-capture";
import { AgentChartView } from "@cognition/presentation/AgentChartView";
import { AgentReportView } from "@cognition/presentation/AgentReportView";
import { AgentMetricsView } from "@cognition/presentation/AgentMetricsView";
import { AgentTableView } from "@cognition/presentation/AgentTableView";
import { Agent3DChart } from "@cognition/presentation/Agent3DChart";

// Panel derecho del artifact: gráfica/3D/viñeta/tabla/reporte, expandible + Descargar PDF (captura la
// gráfica de pantalla a PNG para que el PDF se vea igual; @react-pdf por import dinámico).
export function AgentArtifactPanel({ artifact, expanded, onExpand, onClose }: {
  artifact: Artifact; expanded: boolean; onExpand: () => void; onClose: () => void;
}) {
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const ref = useRef<HTMLDivElement>(null);
  const a = artifact;
  const download = () => void exportPdf(async () => {
    const charts = ref.current ? await capturePngs(ref.current) : [];
    const { AgentReportPdf } = await import("@cognition/presentation/AgentReportPdf");
    return <AgentReportPdf artifact={a} brand={brand} charts={charts} />;
  });
  return (
    <aside className={`flex h-full shrink-0 flex-col border-l border-border bg-background ${expanded ? "w-full" : "w-[44%] min-w-[22rem]"}`}>
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <p className="flex-1 truncate font-display text-sm font-bold text-foreground">{a.spec.title}</p>
        <button type="button" onClick={download} disabled={generating} title="Descargar PDF" className="rounded p-1 text-muted-foreground hover:bg-secondary disabled:opacity-50"><FileDown className="h-4 w-4" /></button>
        <button type="button" onClick={onExpand} title="Expandir" className="rounded p-1 text-muted-foreground hover:bg-secondary">{expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        <button type="button" onClick={onClose} title="Cerrar" className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
      </div>
      <div ref={ref} className="min-h-0 flex-1 overflow-y-auto p-4">
        {a.kind === "chart" ? <div className="rounded-lg border border-border p-3"><p className="mb-2 font-display text-sm font-bold text-foreground">{a.spec.title}</p><AgentChartView spec={a.spec} /></div>
          : a.kind === "chart3d" ? <div><h2 className="mb-2 font-display text-xl font-bold text-foreground">{a.spec.title}</h2><Agent3DChart spec={a.spec} /></div>
          : a.kind === "metrics" ? <AgentMetricsView spec={a.spec} />
          : a.kind === "table" ? <AgentTableView spec={a.spec} />
          : <AgentReportView spec={a.spec} />}
      </div>
    </aside>
  );
}
