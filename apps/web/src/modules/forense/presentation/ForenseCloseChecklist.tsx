import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { FileDown, ListChecks } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { CLOSE_PHASES, CLOSE_TASKS } from "@forense/domain/month-end-close";
import { useForenseClose } from "@forense/presentation/forense-close";
import { monthEndCloseMd } from "@forense/presentation/month-end-close-md";
import { ForenseCloseTaskRow } from "@forense/presentation/ForenseCloseTaskRow";

// FF-11b.2 · Documento #3 (PDF-first): plantilla canonica de 46 tareas/10 fases + estado por tarea del periodo
// + progreso + Descargar PDF a Documentos. Gestion is_ceo_or_above (gate en la RPC). Candado del add-on.
export function ForenseCloseChecklist({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const [period, setPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const { data, busy, setStatus } = useForenseClose(period);
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  if (!active || data.state === "locked") return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{t("forenseCloseLocked")}</p>
      <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
    </div>
  );
  const done = CLOSE_TASKS.filter((x) => data.map[x.code] === "done").length;
  const statusLabel = (s: string) => t(`forenseCloseStatus_${s}` as TranslationKey);
  const title = `${t("forenseCloseTitle")} — ${period}`;
  const md = monthEndCloseMd(title, period, data.map, locale, { progress: t("forenseCloseProgress"), statusLabel }, done, CLOSE_TASKS.length, t("forensePkgDisclaimer"));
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
        <span className="flex items-center gap-2 font-bold text-foreground"><ListChecks className="h-4 w-4" /> {t("forenseCloseTitle")}</span>
        <div className="flex items-center gap-2">
          <input type="month" value={period} onChange={(e) => setPeriod(e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground" />
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("forenseCloseProgress")} {done}/{CLOSE_TASKS.length}</span>
          <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}</button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t("forenseCloseHint")}</p>
      {CLOSE_PHASES.map((p) => (
        <div key={p.n} className="space-y-2">
          <p className="text-sm font-bold text-foreground">{p.n}. {locale === "en" ? p.en : p.es}</p>
          {CLOSE_TASKS.filter((x) => x.phase === p.n).map((task) => (
            <ForenseCloseTaskRow key={task.code} task={task} status={data.map[task.code] ?? "pending"} canAct={data.canAct} busy={busy} onSet={setStatus} />
          ))}
        </div>
      ))}
    </div>
  );
}
