import { CloudRain, Droplets, Thermometer, Wind } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ClimaHour } from "@shared/support/novedades/widgets/clima.parse";
import { hourLabel } from "@shared/support/novedades/widgets/clima.format";

// Detalle de la hora activa (se actualiza al pasar/enfocar una hora de la tira): sensación, lluvia, viento, humedad.
export function ClimaHourTip({ hour }: { hour: ClimaHour }) {
  const { t, locale } = useI18n();
  const chip = "flex items-center gap-1 text-foreground";
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-secondary px-3 py-2 text-xs">
      <span className="font-bold">{hourLabel(hour.time, locale)}</span>
      <span className={chip}><Thermometer className="h-3.5 w-3.5 text-orange-500" />{t("nvFeels")} {hour.feels}°</span>
      <span className="flex items-center gap-1 text-sky-600"><CloudRain className="h-3.5 w-3.5" />{hour.pop}%</span>
      <span className={chip}><Wind className="h-3.5 w-3.5 text-sky-600" />{hour.wind} mph</span>
      <span className={chip}><Droplets className="h-3.5 w-3.5 text-blue-500" />{hour.humidity}%</span>
    </div>
  );
}
