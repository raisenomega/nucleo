import { Loader2 } from "lucide-react";
import { agentMeta } from "@cognition/domain/agent-meta";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import type { ReportJob } from "@cognition/domain/agent-report.types";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// Estado del informe en el hilo del COO: "trabajando…" + timer en vivo + progreso por agente, luego el informe.
export function AgentReportInline({ job, running, elapsed }: { job: ReportJob | null; running: boolean; elapsed: number }) {
  if (!job) return null;
  const done = job.items.filter((i) => i.status === "done").length;
  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      {(running || !job.consolidatedMd) && (
        <div className="flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <span className="font-bold text-foreground">COO trabajando, espera un momento…</span>
          <span className="ml-auto tabular-nums text-muted-foreground">{fmt(elapsed)}</span>
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {job.items.map((i) => <span key={i.agentCode} className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${i.status === "done" ? "bg-green-500/15 text-green-600" : "bg-amber-500/15 text-amber-600"}`}>{agentMeta(i.agentCode).label} {i.status === "done" ? "✓" : "…"}</span>)}
      </div>
      {!job.consolidatedMd && <p className="text-xs text-muted-foreground">{job.status === "consolidating" ? `Consolidando informe McKinsey… (${done}/${job.items.length} agentes)` : `Consultando agentes… (${done}/${job.items.length})`}</p>}
      {job.consolidatedMd && <AgentReportRender md={job.consolidatedMd} />}
    </div>
  );
}
