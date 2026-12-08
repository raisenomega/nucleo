import { Droplets } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ClimaHour } from "@shared/support/novedades/widgets/clima.parse";
import { wxOf } from "@shared/support/novedades/widgets/clima.codes";
import { hourLabel } from "@shared/support/novedades/widgets/clima.format";

const W = 56, H = 44; // ancho por hora · alto de la curva

// Tira por hora (24 h) estilo Samsung: área de temperatura (una serie, hue --primary) + ícono y % de lluvia
// por hora como texto. La curva es aria-hidden; los valores numéricos quedan en el texto (accesible).
export function ClimaHourly({ hours }: { hours: ClimaHour[] }) {
  const { t, locale } = useI18n();
  if (!hours.length) return null;
  const ts = hours.map((h) => h.temp);
  const min = Math.min(...ts), span = Math.max(1, Math.max(...ts) - min);
  const x = (i: number) => i * W + W / 2;
  const y = (temp: number) => H - 5 - ((temp - min) / span) * (H - 14);
  const line = hours.map((h, i) => `${i ? "L" : "M"}${x(i)},${y(h.temp)}`).join(" ");
  const width = hours.length * W;
  return (
    <section>
      <h4 className="mb-2 text-sm font-bold text-foreground">{t("nvHourly")}</h4>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <div style={{ width }} className="relative">
          <svg width={width} height={H} className="block" aria-hidden="true">
            <defs><linearGradient id="nvwx" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" /></linearGradient></defs>
            <path d={`${line} L${x(hours.length - 1)},${H} L${x(0)},${H} Z`} fill="url(#nvwx)" />
            <path d={line} fill="none" stroke="hsl(var(--primary))" strokeWidth={2} />
          </svg>
          <div className="flex">
            {hours.map((h) => { const { Icon } = wxOf(h.code, h.isDay); return (
              <div key={h.time} style={{ width: W }} className="flex shrink-0 flex-col items-center gap-1 pb-2 pt-1 text-center">
                <span className="text-xs font-semibold text-foreground">{h.temp}°</span>
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="flex items-center gap-0.5 text-[10px] text-sky-600"><Droplets className="h-3 w-3" />{h.pop}%</span>
                <span className="text-[10px] text-muted-foreground">{hourLabel(h.time, locale)}</span>
              </div>
            ); })}
          </div>
        </div>
      </div>
    </section>
  );
}
