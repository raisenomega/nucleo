import { CloudRain, Sun } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ClimaHour } from "@shared/support/novedades/widgets/clima.parse";
import { hourLabel } from "@shared/support/novedades/widgets/clima.format";

// Resumen de lluvia en las próximas 24 h: ventana (primera→última hora con prob. ≥ 50 %) o "sin lluvia".
export function ClimaRainWindow({ hours }: { hours: ClimaHour[] }) {
  const { t, locale } = useI18n();
  const rainy = hours.filter((h) => h.pop >= 50);
  const base = "flex items-center gap-2 rounded-2xl border border-border px-3 py-2 text-sm";
  if (!rainy.length) return (
    <p className={`${base} text-muted-foreground`}><Sun className="h-4 w-4 shrink-0 text-amber-500" />{t("nvNoRain")}</p>
  );
  const from = rainy[0], to = rainy[rainy.length - 1];
  return (
    <p className={`${base} text-foreground`}>
      <CloudRain className="h-4 w-4 shrink-0 text-sky-600" />
      {t("nvRainWindow", { from: hourLabel(from!.time, locale), to: hourLabel(to!.time, locale) })}
    </p>
  );
}
