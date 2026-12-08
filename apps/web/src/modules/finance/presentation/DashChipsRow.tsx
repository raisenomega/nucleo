import { DashboardChips } from "@finance/presentation/DashboardChips";
import { DashPeriod } from "@finance/presentation/DashPeriod";
import type { DashView } from "@finance/application/dash-health";

// Fila de navegación del dashboard: chips a la izquierda + selector de mes (DashPeriod) a la derecha, en la
// MISMA línea. Antes el selector vivía arriba (fila del título); bajó aquí junto a los chips (pedido del dueño).
export function DashChipsRow({ views, active, onChange, monthsAgo, onMonth, showPeriod }: {
  views: readonly DashView[]; active: DashView; onChange: (v: DashView) => void;
  monthsAgo: number; onMonth: (n: number) => void; showPeriod: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <DashboardChips views={views} active={active} onChange={onChange} />
      {showPeriod && <DashPeriod value={monthsAgo} onChange={onMonth} />}
    </div>
  );
}
