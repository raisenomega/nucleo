import type { DominioData } from "../dominio.types";
import { VARIABLES } from "../dominio.types";
import type { DomLabels } from "../dominio.labels";
import type { DomContent } from "../dominio.content";
import type { Archetype, Tone } from "../dominio.business";
import { verdictOf, SCORE, type Verdict } from "../dominio.logic";
import { ROL_DOT } from "./rol.ui";

const RING: Record<Verdict, string> = { sin: "bg-muted text-muted-foreground", foco: "bg-emerald-500 text-white", doble: "bg-amber-500 text-white", medio: "bg-rose-500 text-white" };
const TONE_BG: Record<Tone, string> = { good: "bg-emerald-500", warn: "bg-amber-500", bad: "bg-rose-500" };
const TONE_TX: Record<Tone, string> = { good: "text-emerald-600", warn: "text-amber-600", bad: "text-rose-600" };

// Deriva EN VIVO: veredicto, puntaje por variable y el tipo de negocio (SIEMPRE, 15 arquetipos) con su consecuencia.
export function VerdictPanel({ d, L, C, B }: { d: DominioData; L: DomLabels; C: DomContent; B: Archetype }) {
  const v = verdictOf(d);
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
      <div className="flex gap-2 overflow-hidden rounded-xl border border-border bg-card">
        <div className={`w-1 shrink-0 ${TONE_BG[B.tone]}`} />
        <div className="py-3 pr-3">
          <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{L.tipoNegocio}</div>
          <div className="font-display text-sm font-bold text-foreground">{B.name}</div>
          {B.examples !== "—" && <p className="text-[11px] font-bold text-muted-foreground">{B.examples}</p>}
          <p className={`mt-1 text-xs ${TONE_TX[B.tone]}`}>{B.result}</p>
        </div>
      </div>
    </div>
  );
}
