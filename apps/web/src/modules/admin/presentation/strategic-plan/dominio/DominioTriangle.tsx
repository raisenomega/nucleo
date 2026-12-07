import type { DominioData, Variable } from "../dominio.types";
import type { DomLabels } from "../dominio.labels";
import { SCORE } from "../dominio.logic";
import { ROL_FILL, ROL_R } from "./rol.ui";

const VERT: Record<Variable, { x: number; y: number }> = { calidad: { x: 160, y: 58 }, precio: { x: 40, y: 250 }, servicio: { x: 280, y: 250 } };
const C = { x: 160, y: 186 };
const LBL: Record<Variable, { x: number; y: number; a: "start" | "middle" | "end" }> = {
  calidad: { x: 160, y: 24, a: "middle" }, precio: { x: 10, y: 282, a: "start" }, servicio: { x: 310, y: 282, a: "end" },
};

// Triángulo estratégico: cada esquina es una variable; el tamaño/color del nodo y el polígono interno reflejan el rol
// y su puntaje EN VIVO según lo que el CEO marca en el modal. Precio · Calidad · Servicio (Disciplinas de Valor).
export function DominioTriangle({ d, L }: { d: DominioData; L: DomLabels }) {
  const vs: Variable[] = ["calidad", "precio", "servicio"];
  const name: Record<Variable, string> = { precio: L.precio, calidad: L.calidad, servicio: L.servicio };
  const rol: Record<string, string> = { dominar: L.dominar, mantener: L.mantener, sacrificar: L.sacrificar, sin: L.sin };
  const pt = (v: Variable) => {
    const f = 0.3 + 0.7 * (SCORE[d[v]] / 100);
    return { x: C.x + (VERT[v].x - C.x) * f, y: C.y + (VERT[v].y - C.y) * f };
  };
  const poly = vs.map((v) => { const p = pt(v); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(" ");
  const outline = vs.map((v) => `${VERT[v].x},${VERT[v].y}`).join(" ");
  return (
    <svg viewBox="0 0 320 300" className="mx-auto w-full max-w-md" role="img" aria-label={L.sheetTitle}>
      <polygon points={outline} className="fill-none stroke-border" strokeWidth={1.5} strokeDasharray="4 4" />
      <polygon points={poly} className="fill-primary/15 stroke-primary" strokeWidth={2} strokeLinejoin="round" />
      {vs.map((v) => {
        const p = VERT[v];
        return (
          <g key={v}>
            <circle cx={p.x} cy={p.y} r={ROL_R[d[v]]} className={`${ROL_FILL[d[v]]} stroke-background`} strokeWidth={2} />
            <text x={p.x} y={p.y + 4} textAnchor="middle" className="fill-background text-[11px] font-bold">{SCORE[d[v]]}</text>
            <text x={LBL[v].x} y={LBL[v].y} textAnchor={LBL[v].a} className="fill-foreground text-[13px] font-bold">{name[v]}</text>
            <text x={LBL[v].x} y={LBL[v].y + 14} textAnchor={LBL[v].a} className="fill-muted-foreground text-[10px] font-bold uppercase">{rol[d[v]]}</text>
          </g>
        );
      })}
    </svg>
  );
}
