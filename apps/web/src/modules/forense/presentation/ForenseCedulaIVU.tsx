import { useState } from "react";
import { FileDown, ChevronLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import { ForenseMonthSelect, type MonthOpt } from "@forense/presentation/ForenseMonthSelect";
import { useCedulaIVU } from "@forense/presentation/forense-ivu";
import { useIvuLabels } from "@forense/presentation/forense-ivu-labels";
import { forenseIvuMd } from "@forense/presentation/forense-ivu-md";

// FF-11c.2 · Panel de la cédula mensual del IVU (SC 2915), chip Borradores. Selector de MES + generar/regenerar
// → llenador determinista → guarda → render + Descargar PDF (brand white-label) + registro en Documentos.
export function ForenseCedulaIVU({ months, onBack }: { months: MonthOpt[]; onBack: () => void }) {
  const { t } = useI18n();
  const [sel, setSel] = useState(months[0]?.month ?? "");
  const { draft, loading, generating, generate } = useCedulaIVU(sel);
  const { generating: pdfBusy, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  const labels = useIvuLabels();
  const title = `${t("forenseIvuTitle")} — ${months.find((m) => m.month === sel)?.label ?? sel}`;
  const md = draft ? forenseIvuMd(draft, title, labels) : "";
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
          {months.length > 0 && <ForenseMonthSelect value={sel} options={months} onChange={setSel} />}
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
