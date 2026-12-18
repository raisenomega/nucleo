import { Link } from "@tanstack/react-router";
import { BookText, FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { useForensePolicyManual } from "@forense/presentation/forense-policy-manual";
import { policyManualMd } from "@forense/presentation/policy-manual-md";

// FF-11f.2 · Documento #1 (PDF-first): Manual de Políticas DERIVADO de los ajustes reales del tenant (método
// contable, inventario, nómina) + texto canónico. Solo lectura; el dueño edita las fuentes en Configuración.
export function ForensePolicyManual({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const { state, data } = useForensePolicyManual();
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  if (!active || state === "locked") return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{t("forensePmLocked")}</p>
      <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
    </div>
  );
  const now = new Date();
  const issued = now.toISOString().slice(0, 10);
  const nextReview = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString().slice(0, 10);
  const title = `${t("forensePmTitle")} — ${issued}`;
  const L = { issued: t("forensePmIssued"), nextReview: t("forensePmNextReview"), signature: t("forensePmSignature") };
  const md = policyManualMd(title, locale, data, L, issued, nextReview, t("forensePkgDisclaimer"));
  const file = `${title}.pdf`.replace(/[\\/:*?"<>|]+/g, "");
  const downloadPdf = () => void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={title} md={md} brand={brand} />;
  }, file, (blob) => {
    if (session?.tenantId) void supabaseAgentDocRepository.save(session.tenantId, blob, { title, fileName: file, docType: "report", mesa: null, agentCode: null });
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-bold text-foreground"><BookText className="h-4 w-4" /> {t("forensePmTitle")}</span>
        <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}</button>
      </div>
      <p className="text-xs text-muted-foreground">{t("forensePmHint")}</p>
      <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">{t("forensePmEditSources")}</p>
      <div className="rounded-2xl border border-border bg-card p-4"><AgentReportRender md={md} /></div>
    </div>
  );
}
