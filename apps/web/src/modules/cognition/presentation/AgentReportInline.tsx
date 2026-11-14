import { Loader2, FileDown } from "lucide-react";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { agentMeta } from "@cognition/domain/agent-meta";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import type { ReportJob } from "@cognition/domain/agent-report.types";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Estado del informe en el hilo del COO: "trabajando…" + timer en vivo + progreso por agente, luego el
// informe consolidado con botón Descargar PDF (documento nativo @react-pdf, import dinámico).
export function AgentReportInline({ job, running, elapsed }: { job: ReportJob | null; running: boolean; elapsed: number }) {
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  if (!job) return null;
  const done = job.items.filter((i) => i.status === "done").length;
  const md = job.consolidatedMd;
  const downloadPdf = () => { if (!md) return; void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={job.title} md={md} brand={brand} />;
  }); };
  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      {(running || !md) && (
        <div className="flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <span className="font-bold text-foreground">COO trabajando, espera un momento…</span>
          <span className="ml-auto tabular-nums text-muted-foreground">{fmt(elapsed)}</span>
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {job.items.map((i) => <span key={i.agentCode} className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${i.status === "done" ? "bg-green-500/15 text-green-600" : "bg-amber-500/15 text-amber-600"}`}>{agentMeta(i.agentCode).label} {i.status === "done" ? "✓" : "…"}</span>)}
      </div>
      {!md && <p className="text-xs text-muted-foreground">{job.status === "consolidating" ? `Consolidando informe McKinsey… (${done}/${job.items.length} agentes)` : `Consultando agentes… (${done}/${job.items.length})`}</p>}
      {md && (
        <>
          <div className="flex items-center justify-between border-t border-border pt-2">
            <span className="text-xs font-bold text-muted-foreground">Informe consolidado</span>
            <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? "Generando…" : "Descargar PDF"}</button>
          </div>
          <AgentReportRender md={md} />
        </>
      )}
    </div>
  );
}
