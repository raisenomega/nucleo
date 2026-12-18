import { FileDown, ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import { useForenseDefense } from "@forense/presentation/forense-defense";
import { forenseDefenseMd } from "@forense/presentation/forense-defense-md";

// Expediente de defensa: arma (de las recomendaciones aprobadas) + render + Descargar PDF (registro en Documentos).
export function ForenseDefense({ month, canAct }: { month: string; canAct: boolean }) {
  const { t } = useI18n();
  const { data, busy, build } = useForenseDefense(month);
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  if (data.state === "locked" || data.state === "none") return null;
  const items = data.content?.items ?? [];
  const title = `${t("forenseDefTitle")} — ${data.period ?? ""}`;
  const md = forenseDefenseMd(title, items, data.content?.total_savings ?? 0,
    { basis: t("forenseDefBasis"), provenance: t("forenseDefProvenance"), total: t("forenseDefTotal") }, t("forensePkgDisclaimer"));
  const file = `${title}.pdf`.replace(/[\\/:*?"<>|]+/g, "");
  const downloadPdf = () => void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={title} md={md} brand={brand} />;
  }, file, (blob) => {
    if (session?.tenantId) void supabaseAgentDocRepository.save(session.tenantId, blob, { title, fileName: file, docType: "report", mesa: null, agentCode: null });
  });
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-bold text-foreground"><ShieldCheck className="h-4 w-4" /> {t("forenseDefTitle")}</span>
        <div className="flex items-center gap-2">
          {canAct && <button type="button" disabled={busy} onClick={() => void build()} className="rounded-full border border-border px-3 py-1 text-xs font-bold text-foreground disabled:opacity-40">{t("forenseDefBuild")}</button>}
          {items.length > 0 && <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}</button>}
        </div>
      </div>
      {items.length === 0
        ? <p className="mt-3 text-sm text-muted-foreground">{t("forenseDefEmpty")}</p>
        : <div className="mt-3"><AgentReportRender md={md} /></div>}
    </div>
  );
}
