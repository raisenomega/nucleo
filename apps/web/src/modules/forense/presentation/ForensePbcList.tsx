import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ClipboardList, FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { PBC_AREAS, PBC_ITEMS } from "@forense/domain/pbc-list";
import { useForensePbc } from "@forense/presentation/forense-pbc";
import { pbcListMd } from "@forense/presentation/pbc-list-md";
import { ForensePbcRow } from "@forense/presentation/ForensePbcRow";

// FF-11c.2 · Documento #2 (PDF-first): plantilla canonica de 34 items/12 areas + estado Listo/Pendiente por
// item del periodo + progreso + Descargar PDF a Documentos. Gestion is_ceo_or_above (gate en la RPC).
export function ForensePbcList({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const [period, setPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const { data, busy, setStatus } = useForensePbc(period);
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  if (!active || data.state === "locked") return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{t("forensePbcLocked")}</p>
      <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
    </div>
  );
  const ready = PBC_ITEMS.filter((x) => data.map[x.code] === "ready").length;
  const statusLabel = (s: string) => t(`forensePbcStatus_${s}` as TranslationKey);
  const title = `${t("forensePbcTitle")} — ${period}`;
  const md = pbcListMd(title, period, data.map, locale, { progress: t("forensePbcProgress"), statusLabel }, ready, PBC_ITEMS.length, t("forensePkgDisclaimer"));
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
        <span className="flex items-center gap-2 font-bold text-foreground"><ClipboardList className="h-4 w-4" /> {t("forensePbcTitle")}</span>
        <div className="flex items-center gap-2">
          <input type="month" value={period} onChange={(e) => setPeriod(e.target.value)} className="rounded-lg border border-border bg-background px-2 py-1 text-sm text-foreground" />
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{t("forensePbcProgress")} {ready}/{PBC_ITEMS.length}</span>
          <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}</button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t("forensePbcHint")}</p>
      {PBC_AREAS.map((a) => (
        <div key={a.n} className="space-y-2">
          <p className="text-sm font-bold text-foreground">{a.n}. {locale === "en" ? a.en : a.es}</p>
          {PBC_ITEMS.filter((x) => x.area === a.n).map((item) => (
            <ForensePbcRow key={item.code} item={item} status={data.map[item.code] ?? "pending"} canAct={data.canAct} busy={busy} onSet={setStatus} />
          ))}
        </div>
      ))}
    </div>
  );
}
