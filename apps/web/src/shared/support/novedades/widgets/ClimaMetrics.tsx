import { Droplets, Sun, Sunrise, Sunset, Thermometer, Wind, type LucideIcon } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import type { ClimaMetrics as M } from "@shared/support/novedades/widgets/clima.parse";
import { clockLabel } from "@shared/support/novedades/widgets/clima.format";

// Métricas de hoy (estilo Samsung): sensación, viento, humedad, UV, amanecer, atardecer. Íconos lucide.
export function ClimaMetrics({ m }: { m: M }) {
  const { t, locale } = useI18n();
  const tiles: { Icon: LucideIcon; k: TranslationKey; v: string; c: string }[] = [
    { Icon: Thermometer, k: "nvFeels", v: `${m.feels}°`, c: "text-orange-500" },
    { Icon: Wind, k: "nvWind", v: `${m.wind} mph`, c: "text-sky-600" },
    { Icon: Droplets, k: "nvHumedad", v: `${m.humidity}%`, c: "text-blue-500" },
    { Icon: Sun, k: "nvUv", v: `${m.uv}`, c: "text-amber-500" },
    { Icon: Sunrise, k: "nvSunrise", v: clockLabel(m.sunrise, locale), c: "text-amber-400" },
    { Icon: Sunset, k: "nvSunset", v: clockLabel(m.sunset, locale), c: "text-rose-500" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {tiles.map(({ Icon, k, v, c }) => (
        <div key={k} className="rounded-2xl border border-border p-3">
          <Icon className={`mb-1 h-4 w-4 ${c}`} />
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{t(k)}</p>
          <p className="text-sm font-bold text-foreground">{v}</p>
        </div>
      ))}
    </div>
  );
}
