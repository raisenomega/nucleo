import type { PilarData } from "../pilar.types";
import { PILAR_KEYS } from "../pilar.types";
import type { PilarLabels } from "../pilar.labels";
import type { PilarContent } from "../pilar.content";
import { pVerdict, pScore, counts, type PVerdict } from "../pilar.logic";

const RING: Record<PVerdict, string> = {
  sin: "bg-muted text-muted-foreground", construccion: "bg-slate-500 text-white", ajustes: "bg-amber-500 text-white",
  grietas: "bg-rose-500 text-white", solida: "bg-emerald-500 text-white",
};

// Deriva EN VIVO: veredicto de la pirámide, alineación (puntaje + pilares coherentes) y la consecuencia.
export function PilarVerdict({ d, L, C }: { d: PilarData; L: PilarLabels; C: PilarContent }) {
  const v = pVerdict(d);
  const c = counts(d);
  return (
    <div className="space-y-3">
      <div className={`rounded-xl p-3 ${RING[v]}`}>
        <div className="font-display text-base font-bold">{C.verdicts[v].title}</div>
        <p className="mt-0.5 text-xs opacity-90">{C.verdicts[v].desc}</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-3">
        <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{L.puntaje}</div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-foreground">{pScore(d)}</span>
          <span className="text-sm text-muted-foreground">/ 100 · {c.coh}/{PILAR_KEYS.length} {L.coherentes}</span>
        </div>
      </div>
    </div>
  );
}
