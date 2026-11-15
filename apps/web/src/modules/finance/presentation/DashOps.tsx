import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { KpiCard } from "@finance/presentation/KpiCard";
import type { DashData } from "@finance/application/useDashboard.hook";

// Banda Operaciones: rutas del día de referencia (hoy, o el último día con ruta si hoy aún no tiene) +
// flota + alertas. Si el GPS no reporta hace rato lo declara ("sin señal") en vez de mostrar 0 mudo.
export function DashOps({ d }: { d: DashData }) {
  const { t } = useI18n();
  const o = d.ops;
  if (!o) return null;
  const day = o.refDate ? new Date(`${o.refDate}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "";
  const gpsStale = !o.fleetGpsLastSeen || (Date.now() - new Date(o.fleetGpsLastSeen).getTime()) / 36e5 > 24;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      <Link to="/routes" search={{ customer: undefined, cname: undefined, cphone: undefined, caddr: undefined }}><KpiCard label={o.isToday ? t("routesToday") : day} value={`${o.routesDone}/${o.routesTotal}`} sub={`${o.stopsDone}/${o.stopsTotal} ${t("stopsCount")}`} /></Link>
      <Link to="/gps"><KpiCard label={t("vehiclesInService")} value={`${o.fleetInService}/${o.fleetAssets}`} sub={gpsStale ? t("noSignal") : (o.geofenceEvents > 0 ? `${o.geofenceEvents} ${t("geofenceAlerts")}` : undefined)} /></Link>
      <Link to="/assets"><KpiCard label={t("maintenanceAlerts")} value={`${o.maintAlerts}`} /></Link>
    </div>
  );
}
