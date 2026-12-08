import { Droplets } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useClimaLive } from "@shared/support/novedades/widgets/useClimaLive.hook";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";
import { ClimaMetrics } from "@shared/support/novedades/widgets/ClimaMetrics";
import { ClimaRainWindow } from "@shared/support/novedades/widgets/ClimaRainWindow";
import { ClimaHourly } from "@shared/support/novedades/widgets/ClimaHourly";
import { wxOf } from "@shared/support/novedades/widgets/clima.codes";

// Detalle de Clima en el centro: tarjeta + lluvia + 24 h por hora + 7 días. Badge "Open-Meteo" (LEY de
// procedencia). Datos: Open-Meteo (temp en °F, prob. de lluvia por hora y por día).
export function ClimaForecast() {
  const { t, locale } = useI18n();
  const { data } = useClimaLive();
  const dow = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { weekday: "short" });
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <ClimaWidget />
      {data && <>
        <ClimaMetrics m={data.metrics} />
        <ClimaRainWindow hours={data.hours} />
        <ClimaHourly hours={data.hours} />
        <section>
          <h4 className="mb-2 text-sm font-bold text-foreground">{t("nvNextDays")}</h4>
          <ul className="divide-y divide-border rounded-2xl border border-border">
            {data.days.map((d) => { const { Icon } = wxOf(d.code); return (
              <li key={d.date} className="flex items-center gap-3 px-4 py-2.5">
                <span className="w-10 text-sm font-semibold capitalize text-foreground">{dow(d.date)}</span>
                <Icon className="h-5 w-5 text-muted-foreground" />
                <span className="flex w-12 items-center gap-0.5 text-xs text-sky-600"><Droplets className="h-3 w-3" />{d.pop}%</span>
                <span className="ml-auto text-sm font-semibold text-foreground">{d.max}°</span>
                <span className="w-8 text-right text-sm text-muted-foreground">{d.min}°</span>
              </li>
            ); })}
          </ul>
        </section>
      </>}
      <p className="text-center text-xs text-muted-foreground">{t("nvWxSource")}</p>
    </div>
  );
}
