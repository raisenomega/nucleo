import { useState } from "react";
import { Droplets } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ClimaHour } from "@shared/support/novedades/widgets/clima.parse";
import { wxOf } from "@shared/support/novedades/widgets/clima.codes";
import { hourLabel } from "@shared/support/novedades/widgets/clima.format";
import { ClimaHourTip } from "@shared/support/novedades/widgets/ClimaHourTip";

const W = 56, H = 44; // ancho por hora · alto de la curva

// Tira por hora (24 h) estilo Samsung: área de temperatura (una serie, hue --primary) + ícono y % de lluvia.
// Hover/foco sobre una hora → crosshair + punto en la curva y detalle en ClimaHourTip. Valores en texto (accesible).
export function ClimaHourly({ hours }: { hours: ClimaHour[] }) {
  const { t, locale } = useI18n();
  const [active, setActive] = useState(0);
  if (!hours.length) return null;
  const cur = hours[active] ?? hours[0]!;
  const ts = hours.map((h) => h.temp);
  const min = Math.min(...ts), span = Math.max(1, Math.max(...ts) - min);
  const x = (i: number) => i * W + W / 2;
  const y = (temp: number) => H - 5 - ((temp - min) / span) * (H - 14);
  const line = hours.map((h, i) => `${i ? "L" : "M"}${x(i)},${y(h.temp)}`).join(" ");
  const width = hours.length * W;
  return (
    <section>
      <h4 className="mb-2 text-sm font-bold text-foreground">{t("nvHourly")}</h4>
      <ClimaHourTip hour={cur} />
      <div className="overflow-x-auto rounded-2xl border border-border" onMouseLeave={() => setActive(0)}>
        <div style={{ width }} className="relative">
          <svg width={width} height={H} className="block" aria-hidden="true">
            <defs><linearGradient id="nvwx" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.35" /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" /></linearGradient></defs>
            <path d={`${line} L${x(hours.length - 1)},${H} L${x(0)},${H} Z`} fill="url(#nvwx)" />
            <path d={line} fill="none" stroke="hsl(var(--primary))" strokeWidth={2} />
            <line x1={x(active)} x2={x(active)} y1={0} y2={H} stroke="hsl(var(--border))" strokeWidth={1} />
            <circle cx={x(active)} cy={y(cur.temp)} r={3.5} fill="hsl(var(--primary))" />
          </svg>
          <div className="flex">
            {hours.map((h, i) => { const { Icon } = wxOf(h.code, h.isDay); return (
              <button type="button" key={h.time} style={{ width: W }} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className={`flex shrink-0 flex-col items-center gap-1 pb-2 pt-1 text-center ${i === active ? "bg-secondary" : ""}`}>
                <span className="text-xs font-semibold text-foreground">{h.temp}°</span>
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="flex items-center gap-0.5 text-[10px] text-sky-600"><Droplets className="h-3 w-3" />{h.pop}%</span>
                <span className="text-[10px] text-muted-foreground">{hourLabel(h.time, locale)}</span>
              </button>
            ); })}
          </div>
        </div>
      </div>
    </section>
  );
}
