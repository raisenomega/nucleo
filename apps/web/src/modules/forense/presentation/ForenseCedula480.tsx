import { useState } from "react";
import { FileDown, ChevronLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import { useCedula480 } from "@forense/presentation/forense-cedula";
import { forenseCedulaMd } from "@forense/presentation/forense-cedula-md";

// Panel de la cédula 480.2 (chip Borradores). Selector de año + generar/regenerar → llenador determinista
// → guarda → render (AgentReportRender) + Descargar PDF (AgentReportJuntaPdf, brand white-label) + registro
// en Documentos. Reusa el patrón del paquete. El 480.2 es anual.
export function ForenseCedula480({ years, onBack }: { years: number[]; onBack: () => void }) {
  const { t } = useI18n();
  const [year, setYear] = useState(years[0] ?? 0);
  const { draft, loading, generating, generate } = useCedula480(year);
  const { generating: pdfBusy, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  const title = `${t("forenseCedulaTitle")} — ${year}`;
  const md = draft ? forenseCedulaMd(draft, title, {
    line: t("forenseCedulaLine"), amount: t("forenseCedulaAmount"), cite: t("forenseCedulaCitation"),
    accounts: t("forenseCedulaAccounts"), aup: t("forenseCedulaAup"), inf: t("forenseCedulaInf"), totals: t("forenseCedulaTotals"),
  }) : "";
  const file = `${title}.pdf`.replace(/[\\/:*?"<>|]+/g, "");
  const downloadPdf = () => void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={title} md={md} brand={brand} />;
  }, file, (blob) => {
    if (session?.tenantId) void supabaseAgentDocRepository.save(session.tenantId, blob, { title, fileName: file, docType: "report", mesa: null, agentCode: null });
  });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> {t("forenseCedulaBack")}
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground">{t("forenseCedulaYear")}</span>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border border-border bg-card px-2 py-1 text-sm font-bold text-foreground">
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <button type="button" onClick={() => void generate()} disabled={generating} className="rounded-lg bg-primary px-3 py-1 text-xs font-bold text-primary-foreground disabled:opacity-50">
            {generating ? t("forenseCedulaGenerating") : draft ? t("forenseCedulaRegenerate") : t("forenseCedulaGenerate")}
          </button>
        </div>
      </div>
      {!loading && !draft && <p className="text-sm text-muted-foreground">{t("forenseCedulaEmpty")}</p>}
      {draft && (
        <>
          <div className="flex justify-end">
            <button type="button" onClick={downloadPdf} disabled={pdfBusy} className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50">
              <FileDown className="h-3.5 w-3.5" /> {pdfBusy ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}
            </button>
          </div>
          <AgentReportRender md={md} />
        </>
      )}
    </div>
  );
}
