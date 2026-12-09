import type { ReactNode } from "react";
import { DashboardChips } from "@finance/presentation/DashboardChips";
import { DashPeriod } from "@finance/presentation/DashPeriod";
import type { DashView } from "@finance/application/dash-health";

// Fila de navegación del dashboard: chips (izquierda) · acciones rápidas (centro, separadas de los chips) ·
// selector de mes DashPeriod (derecha), en la MISMA línea. justify-between reparte el espacio entre los 3.
export function DashChipsRow({ views, active, onChange, monthsAgo, onMonth, showPeriod, actions }: {
  views: readonly DashView[]; active: DashView; onChange: (v: DashView) => void;
  monthsAgo: number; onMonth: (n: number) => void; showPeriod: boolean; actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <DashboardChips views={views} active={active} onChange={onChange} />
      {actions}
      {showPeriod && <DashPeriod value={monthsAgo} onChange={onMonth} />}
    </div>
  );
}
