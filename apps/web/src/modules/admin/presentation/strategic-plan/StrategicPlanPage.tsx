import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { planLabels } from "./plan.labels";
import { ValuesChips, type ValuesView } from "./ValuesChips";
import { EquipoSheet } from "./EquipoSheet";

// Valores de la empresa = Plan Estratégico en Una Página (OPSP). Chip bar [Equipo][Proceso] → cada chip su hoja.
// Rige a TODOS los empleados (agentes + humanos). Edge-to-edge con identidad del tenant.
export function StrategicPlanPage() {
  const { t, locale } = useI18n();
  const L = planLabels(locale === "en");
  const [view, setView] = useState<ValuesView>("equipo");
  return (
    <div className="space-y-5 p-4 md:p-8">
      <div>
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("companyValues")}<span className="text-primary">.</span></h1>
        <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{L.tagline}</p>
      </div>
      <ValuesChips view={view} onChange={setView} L={L} />
      {view === "equipo" ? (
        <EquipoSheet L={L} />
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-display text-sm font-bold text-foreground">{L.proceso} · {L.productivity}</p>
          <p className="mt-1 text-sm text-muted-foreground">{L.soon}</p>
        </div>
      )}
    </div>
  );
}
