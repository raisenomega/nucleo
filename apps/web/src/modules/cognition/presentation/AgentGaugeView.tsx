import type { GaugeSpec } from "@cognition/domain/agent-artifacts";

// Medidor semicircular (SVG): arco de fondo + arco de valor. Texto en HTML superpuesto (sin fill-token).
export function AgentGaugeView({ spec }: { spec: GaugeSpec }) {
  const pct = Math.max(0, Math.min(1, spec.max ? spec.value / spec.max : 0));
  const a = Math.PI * (1 - pct), r = 90, cx = 110, cy = 110;
  const ex = cx + r * Math.cos(a), ey = cy - r * Math.sin(a);
  return (
    <div className="flex flex-col items-center">
      <h2 className="mb-2 font-display text-xl font-bold text-foreground">{spec.title}</h2>
      <div className="relative w-full max-w-sm">
        <svg viewBox="0 0 220 122" className="w-full">
          <path d={`M 20 ${cy} A ${r} ${r} 0 0 1 200 ${cy}`} fill="none" stroke="hsl(220 13% 88%)" strokeWidth={16} strokeLinecap="round" />
          <path d={`M 20 ${cy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke="hsl(217 91% 60%)" strokeWidth={16} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-x-0 bottom-1 text-center">
          <p className="font-display text-3xl font-bold text-foreground">{spec.value}{spec.unit ?? ""}</p>
          {spec.label && <p className="text-xs text-muted-foreground">{spec.label}</p>}
        </div>
      </div>
    </div>
  );
}
