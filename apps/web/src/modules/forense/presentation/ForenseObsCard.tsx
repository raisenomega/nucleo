import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";

export interface ObsItem {
  agent_code: string;
  obs_type: string;
  title: string;
  body: string;
  citation: string;
  source_badges: string[];
}

const TYPE_KEY: Record<string, TranslationKey> = {
  hallazgo: "forenseObsTipoHallazgo", recomendacion: "forenseObsTipoRecomendacion",
  alerta: "forenseObsTipoAlerta", consejo: "forenseObsTipoConsejo",
};
const TYPE_CLS: Record<string, string> = {
  hallazgo: "bg-sky-50 text-sky-700", recomendacion: "bg-emerald-50 text-emerald-700",
  alerta: "bg-amber-50 text-amber-700", consejo: "bg-violet-50 text-violet-700",
};
const AGENT_KEY: Record<string, TranslationKey> = {
  auditor_interno: "forensePkgSectionAuditor", contralor: "forensePkgSectionContralor", oficial_rentas: "forensePkgSectionOficial",
};

// Una observación de la bitácora: tag de tipo (color) + agente que la dijo + título + voz humana + cita + procedencia.
export function ForenseObsCard({ o }: { o: ObsItem }) {
  const { t } = useI18n();
  const typeKey = TYPE_KEY[o.obs_type];
  const agentKey = AGENT_KEY[o.agent_code];
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${TYPE_CLS[o.obs_type] ?? "bg-muted text-muted-foreground"}`}>{typeKey ? t(typeKey) : o.obs_type}</span>
        {agentKey ? <span className="text-[11px] font-bold text-muted-foreground">{t(agentKey)}</span> : null}
      </div>
      <div className="text-sm font-bold text-foreground">{o.title}</div>
      <p className="mt-0.5 whitespace-pre-wrap text-sm text-muted-foreground">{o.body}</p>
      {o.citation ? <p className="mt-1 text-xs italic text-muted-foreground">{o.citation}</p> : null}
      {(o.source_badges ?? []).length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {o.source_badges.map((b) => <span key={b} className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{b}</span>)}
        </div>
      )}
    </div>
  );
}
