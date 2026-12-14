import { Lock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { AgentReportRender } from "@cognition/presentation/AgentReportRender";

interface Voices {
  auditor?: string;
  contralor?: string;
  oficial?: string;
}
export interface ObsEntry {
  month: string;
  state: "unlocked" | "locked";
  voices?: Voices;
  badges?: string[];
}

// Card de un mes del feed de Observaciones: desbloqueado (o ZRamos subsidiado) muestra las 3 voces vía el
// mismo render del informe; bloqueado muestra solo la tira de actividad + CTA. El texto llega SOLO del RPC gateado.
export function ForenseObservationRow({ o }: { o: ObsEntry }) {
  const { t, locale } = useI18n();
  const label = new Date(`${o.month}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "es-ES", { month: "long", year: "numeric" });
  const v = o.voices ?? {};
  const md = [
    `## ${t("forensePkgSectionAuditor")}\n\n${v.auditor ?? ""}`,
    `## ${t("forensePkgSectionContralor")}\n\n${v.contralor ?? ""}`,
    `## ${t("forensePkgSectionOficial")}\n\n${v.oficial ?? ""}`,
  ].join("\n\n---\n\n");
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold capitalize text-foreground">{label}</span>
        {(o.badges ?? []).map((b) => (
          <span key={b} className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">{b}</span>
        ))}
      </div>
      {o.state === "unlocked" ? (
        <AgentReportRender md={md} />
      ) : (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Lock className="h-4 w-4" /> {t("forenseObsLocked")}</p>
          <Link to="/planes" className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{t("forensePkgUnlock")}</Link>
        </div>
      )}
    </div>
  );
}
