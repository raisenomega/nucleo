import { Users, Cog, Triangle, Layers, Compass } from "lucide-react";
import type { PlanLabels } from "./plan.labels";

export type ValuesView = "destino" | "pilares" | "equipo" | "proceso" | "dominio";

// Chip bar idéntico al del dashboard: activo = filled con el primary del tema; inactivo = borde + secondary.
// `views` = sesiones que el usuario puede ver (el CEO otorga por empleado/rol); solo esas se muestran.
export function ValuesChips({ view, onChange, L, views }: { view: ValuesView; onChange: (v: ValuesView) => void; L: PlanLabels; views: ValuesView[] }) {
  const all: { v: ValuesView; label: string; Icon: typeof Users }[] = [
    { v: "destino", label: L.destinoCeo, Icon: Compass },
    { v: "pilares", label: L.pilares, Icon: Layers },
    { v: "equipo", label: L.equipo, Icon: Users },
    { v: "proceso", label: L.proceso, Icon: Cog },
    { v: "dominio", label: L.dominio, Icon: Triangle },
  ];
  const chips = all.filter((c) => views.includes(c.v));
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map(({ v, label, Icon }) => {
        const on = view === v;
        return (
          <button key={v} type="button" onClick={() => onChange(v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary text-foreground"}`}>
            <Icon className="h-4 w-4" />{label}
          </button>
        );
      })}
    </div>
  );
}
