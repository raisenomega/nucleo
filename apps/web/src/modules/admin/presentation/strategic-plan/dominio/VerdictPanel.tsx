import type { DominioData } from "../dominio.types";
import { VARIABLES } from "../dominio.types";
import type { DomLabels } from "../dominio.labels";
import type { DomContent } from "../dominio.content";
import type { DomRefs } from "../dominio.refs";
import { verdictOf, dominantVar, SCORE, type Verdict } from "../dominio.logic";
import { ROL_DOT } from "./rol.ui";

const RING: Record<Verdict, string> = { sin: "bg-muted text-muted-foreground", foco: "bg-emerald-500 text-white", doble: "bg-amber-500 text-white", medio: "bg-rose-500 text-white" };

// Lee el estado y deriva EN VIVO: veredicto (foco/doble/medio), puntaje por variable y tipo de negocio (disciplina).
export function VerdictPanel({ d, L, C, R }: { d: DominioData; L: DomLabels; C: DomContent; R: DomRefs }) {
  const v = verdictOf(d);
  const dom = dominantVar(d);
  const disc: Record<string, string> = { precio: L.precioDisc, calidad: L.calidadDisc, servicio: L.servicioDisc };
  const name: Record<string, string> = { precio: L.precio, calidad: L.calidad, servicio: L.servicio };
  return (
    <div className="space-y-3">
      <div className={`rounded-xl p-3 ${RING[v]}`}>
        <div className="font-display text-base font-bold">{C.verdicts[v].title}</div>
        <p className="mt-0.5 text-xs opacity-90">{C.verdicts[v].desc}</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-3">
        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{L.puntaje}</div>
        {VARIABLES.map((k) => (
          <div key={k} className="flex items-center gap-2 py-0.5">
            <span className={`h-2.5 w-2.5 rounded-full ${ROL_DOT[d[k]]}`} />
            <span className="flex-1 text-sm text-foreground">{name[k]}</span>
            <span className="text-sm font-bold text-foreground">{SCORE[d[k]]}</span>
          </div>
        ))}
      </div>
      {dom && (
        <div className="rounded-xl border border-primary bg-card p-3">
          <div className="text-[11px] font-bold uppercase tracking-wide text-primary">{L.tipoNegocio}</div>
          <div className="font-display text-sm font-bold text-foreground">{disc[dom]}</div>
          <p className="mt-0.5 text-xs text-muted-foreground">{R.examples[dom]}</p>
        </div>
      )}
    </div>
  );
}
