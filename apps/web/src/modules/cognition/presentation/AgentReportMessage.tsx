import { FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";

// Informe consolidado renderizado por mesa + botón Descargar PDF. Reusado por la vista EN VIVO
// (AgentReportInline) y por el mensaje PERSISTIDO en el hilo del COO (AgentChat, model='junta-report').
// Al descargar, además REGISTRA el PDF en Documentos→Agentes (doc_type 'report', mesa null = cross-agente).
export function AgentReportMessage({ title, md, agentCode, mesa }: { title: string; md: string; agentCode?: string | null; mesa?: string | null }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  const file = `${title || "Informe"}.pdf`.replace(/[\\/:*?"<>|]+/g, "");
  const downloadPdf = () => void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={title} md={md} brand={brand} />;
  }, file, (blob) => {
    if (session?.tenantId) void supabaseAgentDocRepository.save(session.tenantId, blob, { title, fileName: file, docType: "report", mesa: mesa ?? null, agentCode: agentCode ?? null });
  });
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between border-t border-border pt-2">
        <span className="text-xs font-bold text-muted-foreground">{en ? "Consolidated report" : "Informe consolidado"}</span>
        <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? (en ? "Generating…" : "Generando…") : (en ? "Download PDF" : "Descargar PDF")}</button>
      </div>
      <AgentReportRender md={md} />
    </div>
  );
}
