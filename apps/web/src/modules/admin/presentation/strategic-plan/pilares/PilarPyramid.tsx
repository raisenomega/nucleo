import type { PilarData } from "../pilar.types";
import { PILAR_TOP } from "../pilar.types";
import type { PMeta } from "../pilar.meta";
import type { PilarKey } from "../pilar.types";
import { EST_FILL, EST_STROKE } from "./pilar.ui";

const TOP = 14, BASE = 356, CX = 300, HW = 188, N = 7;
const h = (BASE - TOP) / N;
const hw = (y: number) => ((y - TOP) / (BASE - TOP)) * HW;

// Pirámide de 7 pilares (cima→base): cada banda se colorea por su coherencia; cadencia a la izquierda, pregunta a la
// derecha (las "palabras fuera del triángulo"). Refleja EN VIVO lo que el CEO evalúa en el modal.
export function PilarPyramid({ d, meta }: { d: PilarData; meta: Record<PilarKey, PMeta> }) {
  return (
    <svg viewBox="0 0 600 384" className="w-full" role="img" aria-label="Pirámide de los 7 pilares">
      {PILAR_TOP.map((k, i) => {
        const yt = TOP + i * h, yb = yt + h, cy = yt + h / 2;
        const pts = `${CX - hw(yt)},${yt} ${CX + hw(yt)},${yt} ${CX + hw(yb)},${yb} ${CX - hw(yb)},${yb}`;
        return (
          <g key={k}>
            <polygon points={pts} className={`${EST_FILL[d[k].est]} ${EST_STROKE[d[k].est]}`} strokeWidth={1.5} />
            <text x={CX} y={cy + 4} textAnchor="middle" className="fill-foreground text-[12px] font-bold">{meta[k].label}</text>
            <text x={96} y={cy - 2} textAnchor="end" className="fill-foreground text-[11px] font-bold">{meta[k].cadence}</text>
            <line x1={104} y1={cy} x2={CX - hw(cy) - 6} y2={cy} className="stroke-border" strokeWidth={1} />
            <text x={504} y={cy - 2} textAnchor="start" className="fill-muted-foreground text-[11px]">{meta[k].question}</text>
            <line x1={CX + hw(cy) + 6} y1={cy} x2={496} y2={cy} className="stroke-border" strokeWidth={1} />
          </g>
        );
      })}
    </svg>
  );
}
