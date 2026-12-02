import { useRef } from "react";
import { X, Maximize2, Minimize2, FileDown } from "lucide-react";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import type { Artifact } from "@cognition/domain/agent-artifacts";
import { capturePngs } from "@cognition/presentation/agent-capture";
import { AgentArtifactBody } from "@cognition/presentation/AgentArtifactBody";

// Panel derecho del artifact: expandible + Descargar PDF (captura el canvas 3D; 2D se redibuja nativo).
// Además REGISTRA el PDF en Documentos→Agentes (doc_type 'artifact'/'metrics', con su agente+mesa).
export function AgentArtifactPanel({ artifact, expanded, onExpand, onClose, agentCode, mesa }: {
  artifact: Artifact; expanded: boolean; onExpand: () => void; onClose: () => void; agentCode?: string; mesa?: string;
}) {
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  const ref = useRef<HTMLDivElement>(null);
  const a = artifact;
  const file = `${a.spec.title || "Artefacto"}.pdf`.replace(/[\\/:*?"<>|]+/g, "");
  const download = () => void exportPdf(async () => {
    const charts = ref.current ? await capturePngs(ref.current) : [];
    const { AgentReportPdf } = await import("@cognition/presentation/AgentReportPdf");
    return <AgentReportPdf artifact={a} brand={brand} charts={charts} />;
  }, undefined, (blob) => {
    if (session?.tenantId) void supabaseAgentDocRepository.save(session.tenantId, blob, { title: a.spec.title, fileName: file, docType: a.kind === "metrics" ? "metrics" : "artifact", mesa: mesa ?? null, agentCode: agentCode ?? null });
  });
  return (
    <aside className={`flex h-full shrink-0 flex-col border-l border-border bg-background ${expanded ? "w-full" : "w-[44%] min-w-[22rem]"}`}>
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <p className="flex-1 truncate font-display text-sm font-bold text-foreground">{a.spec.title}</p>
        <button type="button" onClick={download} disabled={generating} title="Descargar PDF" className="rounded p-1 text-muted-foreground hover:bg-secondary disabled:opacity-50"><FileDown className="h-4 w-4" /></button>
        <button type="button" onClick={onExpand} title="Expandir" className="rounded p-1 text-muted-foreground hover:bg-secondary">{expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        <button type="button" onClick={onClose} title="Cerrar" className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
      </div>
      <div ref={ref} className="min-h-0 flex-1 overflow-y-auto p-4"><AgentArtifactBody a={a} /></div>
    </aside>
  );
}
