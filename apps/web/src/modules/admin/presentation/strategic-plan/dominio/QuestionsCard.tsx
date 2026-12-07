import type { DomLabels } from "../dominio.labels";
import type { DominioData } from "../dominio.types";

const Q = ({ q, a, empty }: { q: string; a: string; empty: string }) => (
  <div className="rounded-lg border border-border bg-card p-3">
    <div className="text-xs font-bold text-foreground">{q}</div>
    <p className={`mt-1 whitespace-pre-wrap text-sm ${a ? "text-foreground" : "text-muted-foreground"}`}>{a || empty}</p>
  </div>
);

// Las 4 preguntas del ejercicio con las respuestas del CEO (se escriben en el modal, se reflejan aquí).
export function QuestionsCard({ d, L }: { d: DominioData; L: DomLabels }) {
  return (
    <div>
      <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L.qTitle}</h3>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <Q q={L.qMejor} a={d.mejorEn} empty={L.empty} />
        <Q q={L.qBueno} a={d.buenoEn} empty={L.empty} />
        <Q q={L.qSacrificar} a={d.sacrificas} empty={L.empty} />
        <Q q={L.qDefine} a={d.defineNegocio} empty={L.empty} />
      </div>
    </div>
  );
}
