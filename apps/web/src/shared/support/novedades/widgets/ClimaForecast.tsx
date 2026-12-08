import { useI18n } from "@shared/i18n";
import { useClimaLive } from "@shared/support/novedades/widgets/useClimaLive.hook";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";
import { wxOf } from "@shared/support/novedades/widgets/clima.codes";

// Detalle de Clima en el centro: tarjeta grande + pronóstico de 7 días. Badge de origen (LEY de
// procedencia): los datos de clima vienen de Open-Meteo.
export function ClimaForecast() {
  const { t, locale } = useI18n();
  const { data } = useClimaLive();
  const dow = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { weekday: "short" });
  return (
    <div className="mx-auto max-w-md">
      <ClimaWidget />
      <ul className="mt-4 divide-y divide-border rounded-2xl border border-border">
        {(data?.days ?? []).map((d) => {
          const { Icon } = wxOf(d.code);
          return (
            <li key={d.date} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-10 text-sm font-semibold capitalize text-foreground">{dow(d.date)}</span>
              <Icon className="h-5 w-5 text-muted-foreground" />
              <span className="ml-auto text-sm font-semibold text-foreground">{d.max}°</span>
              <span className="w-8 text-right text-sm text-muted-foreground">{d.min}°</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-center text-xs text-muted-foreground">{t("nvWxSource")}</p>
    </div>
  );
}
