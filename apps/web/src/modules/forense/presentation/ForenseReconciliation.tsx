import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { FileDown, Scale } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { useForenseReconciliation } from "@forense/presentation/forense-reconciliation";
import { bsReconciliationMd } from "@forense/presentation/bs-reconciliation-md";
import { ForenseOpenItemForm } from "@forense/presentation/ForenseOpenItemForm";
import { ForenseOpenItemRow } from "@forense/presentation/ForenseOpenItemRow";

// FF-11a.2 · Conciliacion de Balance Sheet (doc #6, PDF-first). Corte (asOf) + estado cuadra/descuadra +
// partidas abiertas por cuenta (gestion is_ceo_or_above) + Descargar PDF (registro en Documentos).
export function ForenseReconciliation({ active }: { active: boolean }) {
  const { t } = useI18n();
  const [asOf, setAsOf] = useState(() => new Date().toISOString().slice(0, 10));
  const { data, busy, upsert, act } = useForenseReconciliation(asOf);
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  if (!active || data.state === "locked") return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{t("forenseBsrLocked")}</p>
      <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
    </div>
  );
  if (data.state === "no_gl") return <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">{t("forenseBsrNoGl")}</div>;
  const open = data.lines.filter((l) => !l.reconciled);
  const title = `${t("forenseBsrTitle")} — ${asOf}`;
  const md = bsReconciliationMd(title, asOf, data.lines, data.openTotal,
    { book: t("forenseBsrBook"), reconciling: t("forenseBsrReconciling"), adjusted: t("forenseBsrAdjusted"), openTotal: t("forenseBsrOpenTotal"), asOf: t("forenseBsrAsOf") }, t("forensePkgDisclaimer"));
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
        <span className="flex items-center gap-2 font-bold text-foreground"><Scale className="h-4 w-4" /> {t("forenseBsrTitle")}</span>
        <div className="flex items-center gap-2">
          <input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground" />
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${data.isBalanced ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{data.isBalanced ? t("forenseBsrBalanced") : t("forenseBsrUnbalanced")}</span>
          <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}</button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t("forenseBsrHint")} · {t("forenseBsrOpenTotal")}: {formatCurrency(data.openTotal)}</p>
      {data.canAct && <ForenseOpenItemForm busy={busy} onAdd={upsert} />}
      {open.length === 0
        ? <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">{t("forenseBsrEmpty")}</div>
        : open.map((l) => (
            <div key={l.code} className="space-y-2">
              <p className="text-sm font-bold text-foreground">{l.code} — {l.name} · {t("forenseBsrBook")} {formatCurrency(l.bookBalance)} · {t("forenseBsrAdjusted")} {formatCurrency(l.adjusted)}</p>
              {l.openItems.map((it) => (<ForenseOpenItemRow key={it.id} it={it} canAct={data.canAct} busy={busy} onAct={act} />))}
            </div>
          ))}
    </div>
  );
}
