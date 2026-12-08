import { useMemo, useState } from "react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { allowedValuesViews } from "./cv.access";
import { planLabels } from "./plan.labels";
import { procLabels } from "./proceso.labels";
import { domLabels } from "./dominio.labels";
import { pilarLabels } from "./pilar.labels";
import { ValuesChips, type ValuesView } from "./ValuesChips";
import { PilaresSheet } from "./PilaresSheet";
import { EquipoSheet } from "./EquipoSheet";
import { ProcesoSheet } from "./ProcesoSheet";
import { DominioSheet } from "./DominioSheet";
import { DestinoSheet } from "./DestinoSheet";
import { destinoLabels } from "./destino.labels";
import { VideoLauncher } from "./video/VideoLauncher";
import { GovLegendTag } from "./ui/GovLegendTag";

// Valores de la empresa = Plan Estratégico en Una Página (OPSP). Chip bar [Equipo][Proceso] → cada chip su hoja.
// Rige a TODOS los empleados (agentes + humanos). Edge-to-edge con identidad del tenant.
export function StrategicPlanPage() {
  const { t, locale } = useI18n();
  const en = locale === "en";
  const L = planLabels(en);
  const { can } = useModuleAccess();
  const views = useMemo(() => allowedValuesViews(can), [can]);
  const [view, setView] = useState<ValuesView>("destino");
  const active = views.includes(view) ? view : views[0]; // nunca muestra una sesión sin acceso
  return (
    <div className="space-y-5 p-4 md:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("companyValues")}<span className="text-primary">.</span></h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{L.tagline}</p>
            <GovLegendTag L={L} />
          </div>
        </div>
        <VideoLauncher L={L} />
      </div>
      {active === undefined ? (
        <p className="text-sm text-muted-foreground">{L.noAccess}</p>
      ) : (
        <>
          <ValuesChips view={active} onChange={setView} L={L} views={views} />
          {active === "destino" && <DestinoSheet L={destinoLabels(en)} en={en} />}
          {active === "pilares" && <PilaresSheet L={pilarLabels(en)} en={en} />}
          {active === "equipo" && <EquipoSheet L={L} />}
          {active === "proceso" && <ProcesoSheet L={procLabels(en)} />}
          {active === "dominio" && <DominioSheet L={domLabels(en)} en={en} />}
        </>
      )}
    </div>
  );
}
