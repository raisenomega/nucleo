import { useState } from "react";
import { useI18n } from "@shared/i18n";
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
  const [view, setView] = useState<ValuesView>("destino");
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
      <ValuesChips view={view} onChange={setView} L={L} />
      {view === "destino" && <DestinoSheet L={destinoLabels(en)} en={en} />}
      {view === "pilares" && <PilaresSheet L={pilarLabels(en)} en={en} />}
      {view === "equipo" && <EquipoSheet L={L} />}
      {view === "proceso" && <ProcesoSheet L={procLabels(en)} en={en} />}
      {view === "dominio" && <DominioSheet L={domLabels(en)} en={en} />}
    </div>
  );
}
