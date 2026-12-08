import { useState } from "react";
import { ShieldAlert } from "lucide-react";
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
          <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{L.tagline}</p>
        </div>
        <VideoLauncher L={L} />
      </div>
      <div className="flex items-start gap-2 rounded-xl border border-primary bg-primary/5 p-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="text-sm font-medium text-foreground">{L.govLegend}</p>
      </div>
      <ValuesChips view={view} onChange={setView} L={L} />
      {view === "destino" && <DestinoSheet L={destinoLabels(en)} en={en} />}
      {view === "pilares" && <PilaresSheet L={pilarLabels(en)} en={en} />}
      {view === "equipo" && <EquipoSheet L={L} />}
      {view === "proceso" && <ProcesoSheet L={procLabels(en)} />}
      {view === "dominio" && <DominioSheet L={domLabels(en)} en={en} />}
    </div>
  );
}
