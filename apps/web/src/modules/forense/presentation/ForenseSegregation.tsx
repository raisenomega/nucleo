import { Link } from "@tanstack/react-router";
import { Network, FileDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePdfExport } from "@shared/hooks/usePdfExport";
import { usePdfBrand } from "@shared/hooks/usePdfBrand";
import { useSession } from "@shared/providers/SessionProvider";
import { supabaseAgentDocRepository } from "@documents/infrastructure/supabase-agent-doc.repository";
import { SEG_FUNCTIONS, detectConflicts } from "@forense/domain/segregation";
import { useForenseSegregation } from "@forense/presentation/forense-segregation";
import { segregationMd } from "@forense/presentation/segregation-md";
import { ForenseSegFunctionRow } from "@forense/presentation/ForenseSegFunctionRow";

// FF-11d.2 · Documento #5 (PDF-first): 14 funciones clave + asignación de responsable + detección pura de
// conflictos COSO (10 reglas en el dominio) + Descargar PDF a Documentos. Gestión is_ceo_or_above (gate RPC).
export function ForenseSegregation({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const { data, busy, assign } = useForenseSegregation();
  const { generating, exportPdf } = usePdfExport();
  const brand = usePdfBrand();
  const { session } = useSession();
  if (!active || data.state === "locked") return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{t("forenseSegLocked")}</p>
      <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
    </div>
  );
  const conflicts = detectConflicts(data.map);
  const sev = (code: string): "critical" | "minor" | null => {
    const rel = conflicts.filter((c) => c.rule.a === code || c.rule.b === code);
    if (rel.some((c) => c.rule.severity === "critical")) return "critical";
    return rel.length ? "minor" : null;
  };
  const title = `${t("forenseSegTitle")} — ${new Date().toISOString().slice(0, 10)}`;
  const md = segregationMd(title, data.map, locale, conflicts, {
    unassigned: t("forenseSegUnassigned"), functions: t("forenseSegFunctions"), conflicts: t("forenseSegConflicts"),
    none: t("forenseSegNoConflicts"), critical: t("forenseSegCritical"), minor: t("forenseSegMinor"),
  }, t("forensePkgDisclaimer"));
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
        <span className="flex items-center gap-2 font-bold text-foreground"><Network className="h-4 w-4" /> {t("forenseSegTitle")}</span>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${conflicts.length ? "bg-rose-500/10 text-rose-600" : "bg-emerald-500/10 text-emerald-600"}`}>{t("forenseSegConflicts")}: {conflicts.length}</span>
          <button type="button" onClick={downloadPdf} disabled={generating} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-bold text-foreground disabled:opacity-50"><FileDown className="h-3.5 w-3.5" /> {generating ? t("forensePkgGenerating") : t("forensePkgDownloadPdf")}</button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t("forenseSegHint")}</p>
      {data.people.length === 0 && <p className="rounded-xl bg-amber-500/10 p-2.5 text-xs text-amber-600">{t("forenseSegNoPeople")}</p>}
      <div className="space-y-2">
        {SEG_FUNCTIONS.map((fn) => (
          <ForenseSegFunctionRow key={fn.code} fn={fn} personId={data.map[fn.code]?.personId ?? ""} people={data.people} canAct={data.canAct} busy={busy} severity={sev(fn.code)} onAssign={(code, pid) => void assign(code, pid, pid ? data.people.find((p) => p.id === pid)?.name ?? null : null)} />
        ))}
      </div>
      {conflicts.length > 0 && (
        <div className="space-y-1 rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
          <p className="text-sm font-bold text-foreground">{t("forenseSegConflicts")}</p>
          {conflicts.map((c, i) => (
            <p key={i} className="text-xs text-muted-foreground">
              <span className="font-bold text-foreground">{c.personName}</span> — {locale === "en" ? c.rule.en : c.rule.es}
              <span className={c.rule.severity === "critical" ? "ml-1 text-rose-600" : "ml-1 text-amber-600"}> ({c.rule.severity === "critical" ? t("forenseSegCritical") : t("forenseSegMinor")})</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
