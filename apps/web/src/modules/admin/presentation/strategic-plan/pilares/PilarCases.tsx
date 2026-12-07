import { Trophy, TrendingDown } from "lucide-react";
import type { PilarLabels } from "../pilar.labels";
import type { PilarCasesData, Caso } from "../pilar.cases";

const CaseCard = ({ c }: { c: Caso }) => (
  <div className="rounded-lg border border-border bg-background p-2.5">
    <span className="font-display text-sm font-bold text-foreground">{c.name}</span>
    <p className="mt-0.5 text-xs text-muted-foreground">{c.note}</p>
  </div>
);

const Col = ({ title, Icon, list, tone }: { title: string; Icon: typeof Trophy; list: Caso[]; tone: string }) => (
  <div className="rounded-xl border border-border bg-card p-3">
    <div className={`mb-2 flex items-center gap-1.5 ${tone}`}><Icon className="h-4 w-4" /><span className="font-display text-sm font-bold">{title}</span></div>
    <div className="space-y-2">{list.map((c) => <CaseCard key={c.name} c={c} />)}</div>
  </div>
);

// Pirámides alineadas (Amazon/Southwest/Patagonia) vs agrietadas (Enron/WeWork/Theranos). Respuesta y consecuencia real.
export function PilarCases({ L, CS }: { L: PilarLabels; CS: PilarCasesData }) {
  return (
    <div>
      <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L.casesTitle}</h3>
      <div className="grid gap-3 md:grid-cols-2">
        <Col title={L.casesWin} Icon={Trophy} list={CS.win} tone="text-emerald-600" />
        <Col title={L.casesLose} Icon={TrendingDown} list={CS.lose} tone="text-rose-600" />
      </div>
    </div>
  );
}
