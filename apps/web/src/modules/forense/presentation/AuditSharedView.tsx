import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";
import { forensePackageMd } from "@forense/presentation/forense-package-md";
import type { AuditShareResp } from "@forense/presentation/forense-share-public";
import { buildCapa6Docs } from "@forense/presentation/audit-shared-capa6";

// FF-12b1 · Vista pública read-only del auditor externo. Estados fail-safe (revocado/vencido/no encontrado) +
// cabecera branded (logo/nombre/color del tenant) + paquete del mes vía forensePackageMd + AgentReportRender
// (idéntico al render autenticado, sin duplicar contenido). Los 6 docs Capa 6 se añaden en FF-12b2.
export function AuditSharedView({ data }: { data: AuditShareResp }) {
  const { t, locale } = useI18n();
  const wrap = "flex min-h-screen items-center justify-center bg-background p-4 text-center text-sm text-muted-foreground";
  if (data.status === "revoked") return <main className={wrap}>{t("auditSharedRevoked")}</main>;
  if (data.status === "expired") return <main className={wrap}>{t("auditSharedExpired")}</main>;
  if (data.status !== "ok" || !data.tenant) return <main className={wrap}>{t("auditSharedNotFound")}</main>;
  const tn = data.tenant;
  const pkgMd = data.pkg ? forensePackageMd(
    data.pkg, `${t("navForense")} — ${data.pkg.period}`,
    { auditor: t("forensePkgSectionAuditor"), contralor: t("forensePkgSectionContralor"), oficial: t("forensePkgSectionOficial") },
    t("forensePkgProvenance"), t("forensePkgDisclaimer"),
  ) : null;
  const docs = data.capa6 ? buildCapa6Docs(data.capa6, data.period ?? "", locale, t, t("forensePkgDisclaimer")) : [];
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
        <header className="flex items-center gap-3 border-b-2 pb-4" style={{ borderColor: tn.primary_color }}>
          {tn.logo_url && <img src={tn.logo_url} alt="" className="h-10 w-10 rounded object-contain" />}
          <div>
            <h1 className="text-xl font-bold" style={{ color: tn.primary_color }}>{tn.display_name || tn.legal_name}</h1>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> {t("auditSharedBadge")}</p>
          </div>
        </header>
        <p className="text-sm text-muted-foreground">{t("auditSharedIntro")}</p>
        {pkgMd ? (
          <section className="rounded-2xl border border-border bg-card p-5"><AgentReportRender md={pkgMd} /></section>
        ) : (
          <p className="text-sm text-muted-foreground">{t("auditSharedNoPkg")}</p>
        )}
        {docs.map((d) => (
          <section key={d.title} className="space-y-2">
            <h2 className="text-sm font-bold text-foreground">{d.title}</h2>
            <div className="rounded-2xl border border-border bg-card p-5"><AgentReportRender md={d.md} /></div>
          </section>
        ))}
      </div>
    </main>
  );
}
