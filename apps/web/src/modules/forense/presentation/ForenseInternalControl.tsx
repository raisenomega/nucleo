import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { useForenseInternalControl } from "@forense/presentation/forense-internal-control";
import { internalControlMd } from "@forense/presentation/internal-control-md";

// FF-11e.2 · Documento #4 (PDF-first): política COSO 2013 canónica + dos thresholds en $ (autorización dual +
// caja chica) auto-sugeridos del tamaño del tenant y editables (gate is_ceo_or_above en la RPC) + PDF a Documentos.
export function ForenseInternalControl({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const { data, busy, save } = useForenseInternalControl();
  const [dual, setDual] = useState(0);
  const [petty, setPetty] = useState(0);
  useEffect(() => { setDual(data.dualAuth); setPetty(data.pettyCash); }, [data.dualAuth, data.pettyCash]);
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  if (!active || data.state === "locked") return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{t("forenseIcLocked")}</p>
      <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
    </div>
  );
  const title = `${t("forenseIcTitle")} — ${new Date().toISOString().slice(0, 10)}`;
  const md = internalControlMd(title, locale, { dualAuth: dual, pettyCash: petty }, t("forensePkgDisclaimer"));
  const file = `${title}.pdf`.replace(/[\\/:*?"<>|]+/g, "");
  const downloadPdf = () => void exportPdf(async () => {
    const { AgentReportJuntaPdf } = await import("@cognition/presentation/AgentReportJuntaPdf");
    return <AgentReportJuntaPdf title={title} md={md} brand={brand} />;
  }, file, (blob) => {
    if (session?.tenantId) void supabaseAgentDocRepository.save(session.tenantId, blob, { title, fileName: file, docType: "report", mesa: null, agentCode: null });
  });
  const field = (label: string, val: number, set: (n: number) => void, suggested: number) => (
    <label className="flex flex-col gap-1 text-sm text-foreground">
      <span className="font-bold">{label}</span>
      <input type="number" min={0} value={val} disabled={!data.canAct || busy} onChange={(e) => set(Number(e.target.value))} className="rounded-lg border border-border bg-background px-2 py-1 disabled:opacity-60" />
      <span className="text-xs text-muted-foreground">{t("forenseIcSuggested")}: ${suggested.toLocaleString()}</span>
    </label>
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-bold text-foreground"><ShieldCheck className="h-4 w-4" /> {t("forenseIcTitle")}</span>
        <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}</button>
      </div>
      <p className="text-xs text-muted-foreground">{t("forenseIcHint")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {field(t("forenseIcDualAuth"), dual, setDual, data.suggested.dualAuth)}
        {field(t("forenseIcPettyCash"), petty, setPetty, data.suggested.pettyCash)}
      </div>
      {data.canAct && (
        <button type="button" onClick={() => void save(dual, petty)} disabled={busy} className="rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("forenseIcSave")}</button>
      )}
    </div>
  );
}
