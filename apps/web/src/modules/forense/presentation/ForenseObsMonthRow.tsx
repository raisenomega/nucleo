import { useState } from "react";
import { ChevronDown, Lock, Unlock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import { ForenseObsCard, type ObsItem } from "@forense/presentation/ForenseObsCard";

export type ObsMonth =
  | { month: string; state: "unlocked"; items: ObsItem[]; generated_at: string }
  | { month: string; state: "locked"; activity: { count: number; generated_at: string } };

const TYPES: { k: string; key: TranslationKey }[] = [
  { k: "hallazgo", key: "forenseObsTipoHallazgo" }, { k: "recomendacion", key: "forenseObsTipoRecomendacion" },
  { k: "alerta", key: "forenseObsTipoAlerta" }, { k: "consejo", key: "forenseObsTipoConsejo" },
];
const AGS: { k: string; key: TranslationKey }[] = [
  { k: "auditor_interno", key: "forensePkgSectionAuditor" }, { k: "contralor", key: "forensePkgSectionContralor" }, { k: "oficial_rentas", key: "forensePkgSectionOficial" },
];
const chipCls = (on: boolean) => `rounded-full px-2.5 py-0.5 text-[11px] font-bold ${on ? "bg-primary text-primary-foreground" : "border border-border text-foreground"}`;

// Fila por mes de la bitácora (patrón Paquetes): candado honesto + al clic despliega las observaciones tipadas
// (filtrables por tipo y por agente) si está desbloqueado, o la tira de actividad + CTA si está bloqueado.
export function ForenseObsMonthRow({ m }: { m: ObsMonth }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [ty, setTy] = useState("");
  const [ag, setAg] = useState("");
  const label = new Date(`${m.month}T00:00:00`).toLocaleDateString(locale === "en" ? "en-US" : "es-ES", { month: "long", year: "numeric" });
  const count = m.state === "unlocked" ? m.items.length : m.activity.count;
  const items = m.state === "unlocked" ? m.items.filter((o) => (!ty || o.obs_type === ty) && (!ag || o.agent_code === ag)) : [];
  return (
    <div className="rounded-2xl border border-border bg-card">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full flex-wrap items-center justify-between gap-2 p-4 text-left">
        <span className="text-sm font-bold capitalize text-foreground">{label}</span>
        <span className="flex items-center gap-2">
          <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${m.state === "unlocked" ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
            {m.state === "unlocked" ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />} {count}
          </span>
          <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && m.state === "unlocked" && (
        <div className="space-y-3 px-4 pb-4">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setTy("")} className={chipCls(!ty)}>{t("forenseObsAllTypes")}</button>
            {TYPES.map((x) => <button key={x.k} type="button" onClick={() => setTy(x.k)} className={chipCls(ty === x.k)}>{t(x.key)}</button>)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setAg("")} className={chipCls(!ag)}>{t("forenseObsAllAgents")}</button>
            {AGS.map((x) => <button key={x.k} type="button" onClick={() => setAg(x.k)} className={chipCls(ag === x.k)}>{t(x.key)}</button>)}
          </div>
          {items.map((o, i) => <ForenseObsCard key={i} o={o} />)}
        </div>
      )}
      {open && m.state === "locked" && (
        <div className="space-y-2 px-4 pb-4">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Lock className="h-4 w-4" /> {t("forenseObsLocked")}</p>
          <Link to="/planes" className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{t("forensePkgUnlock")}</Link>
        </div>
      )}
    </div>
  );
}
