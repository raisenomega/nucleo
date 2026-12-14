import { FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import { forensePackageMd } from "@forense/presentation/forense-package-md";

export interface PkgSections {
  auditor: string;
  contralor: string;
  oficial: string;
}
export interface PkgProvenance {
  source_badges?: string[];
}
export interface PkgFull {
  period: string;
  package: { sections: PkgSections; mode?: string; country?: string };
  provenance: PkgProvenance | null;
  generated_at: string;
}

// Render read-only del paquete DESBLOQUEADO: idéntico al informe de los agentes (AgentReportRender:
// negrita/headings/tablas) + chip "Descargar PDF" con portada/logo/brand (AgentReportJuntaPdf), y registro
// del PDF en Documentos. La procedencia y el disclaimer UPL van dentro del markdown consolidado.
export function ForensePackageView({ data }: { data: PkgFull }) {
  const { t } = useI18n();
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  const title = `${t("navForense")} — ${data.period}`;
  const md = forensePackageMd(
    data, title,
    { auditor: t("forensePkgSectionAuditor"), contralor: t("forensePkgSectionContralor"), oficial: t("forensePkgSectionOficial") },
    t("forensePkgProvenance"), t("forensePkgDisclaimer"),
  );
  const file = `${title}.pdf`.replace(/[\\/:*?"<>|]+/g, "");
  const downloadPdf = () => void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={title} md={md} brand={brand} />;
  }, file, (blob) => {
    if (session?.tenantId) void supabaseAgentDocRepository.save(session.tenantId, blob, { title, fileName: file, docType: "report", mesa: null, agentCode: null });
  });
  return (
    <div className="space-y-3 px-5 pb-5">
      <div className="flex items-center justify-end">
        <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50">
          <FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}
        </button>
      </div>
      <AgentReportRender md={md} />
    </div>
  );
}
