import { FileDown } from "lucide-react";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";

// Informe consolidado renderizado por mesa + botón Descargar PDF. Reusado por la vista EN VIVO
// (AgentReportInline) y por el mensaje PERSISTIDO en el hilo del COO (AgentChat, model='junta-report').
export function AgentReportMessage({ title, md }: { title: string; md: string }) {
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const downloadPdf = () => void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={title} md={md} brand={brand} />;
  }, "Informe-de-Junta.pdf");
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between border-t border-border pt-2">
        <span className="text-xs font-bold text-muted-foreground">Informe consolidado</span>
        <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? "Generando…" : "Descargar PDF"}</button>
      </div>
      <AgentReportRender md={md} />
    </div>
  );
}
