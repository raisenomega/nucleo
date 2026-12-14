import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import { supabase } from "@shared/lib/supabase";
import { ForenseKpiTile } from "@forense/presentation/ForenseKpiTile";
import { ForenseValueCard } from "@forense/presentation/ForenseValueCard";

type Month = { month: string; hasRun: boolean; status: string; unlocked: boolean };
type Mode = "off" | "conservative" | "aggressive";

// FF-13a · Cockpit operativo del Resumen (bloques 2 y 4 de la maqueta). Datos YA disponibles, sin tocar
// el motor: get_optimizer_months (último paquete + cobertura) + get_forensic_mode (modo) + próxima corrida
// (día 2, cron FF-7). El $ (bloque 3, ForenseValueCard · FF-13d) y el hub ecosistema (bloque 5 · FF-13b) ya intercalados.
export function ForenseCockpit({ onOpenPaquetes }: { onOpenPaquetes: () => void }) {
  const { t, locale } = useI18n();
  const [months, setMonths] = useState<Month[]>([]);
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => {
    void supabase.rpc("get_optimizer_months").then(({ data }) => { if (Array.isArray(data)) setMonths(data as Month[]); });
    void supabase.rpc("get_forensic_mode").then(({ data }) => setMode((data as { mode?: Mode } | null)?.mode ?? null));
  }, []);
  const loc = locale === "en" ? "en-US" : "es-ES";
  const fmtMonth = (s: string) => new Date(s + "T00:00:00").toLocaleDateString(loc, { month: "long", year: "numeric" });
  const ready = months.filter((m) => m.status === "ready");
  const latest = ready[0] ?? null;
  const n = new Date();
  const nextRun = new Date(n.getFullYear(), n.getMonth() + (n.getDate() > 2 ? 1 : 0), 2).toLocaleDateString(loc, { day: "numeric", month: "short" });
  const modeLabel = mode ? t(`forenseMode_${mode}` as TranslationKey) : "—";
  return (
    <div className="space-y-5">
      <div>
        <div className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("forenseCockpitOps")}</div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <ForenseKpiTile label={t("forenseKpiUltimo")} value={latest ? fmtMonth(latest.month) : t("forenseKpiNinguno")} sub={latest ? t("forenseKpiListo") : undefined} tone={latest ? "ok" : undefined} />
          <ForenseKpiTile label={t("forenseKpiCobertura")} value={`${ready.length} / ${months.length}`} sub={t("forenseKpiMeses")} />
          <ForenseKpiTile label={t("forenseKpiProxima")} value={nextRun} sub={t("forenseKpiCron")} />
          <ForenseKpiTile label={t("forenseKpiModo")} value={modeLabel} />
        </div>
      </div>
      <ForenseValueCard />
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("forenseCockpitEntregables")}</div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-bold text-foreground">{latest ? `${t("forenseCockpitPaqueteDe")} ${fmtMonth(latest.month)}` : t("forenseCockpitSinPaquete")}</span>
          {latest && (
            <div className="flex gap-2">
              <button type="button" onClick={onOpenPaquetes} className="rounded-xl border border-border bg-transparent px-4 py-1.5 text-sm font-bold text-foreground">{t("forenseCockpitVer")}</button>
              <button type="button" onClick={onOpenPaquetes} className="rounded-xl bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseCockpitPdf")}</button>
            </div>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-sm font-bold text-muted-foreground">{t("forenseCockpitFormularios")}</span>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">{t("forenseCockpitProx")}</span>
        </div>
      </div>
    </div>
  );
}
