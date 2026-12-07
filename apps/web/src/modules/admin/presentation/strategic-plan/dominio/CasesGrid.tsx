import { Trophy, TrendingDown } from "lucide-react";
import type { DomLabels } from "../dominio.labels";
import type { DomCases, Caso } from "../dominio.cases";

const CaseCard = ({ c, win }: { c: Caso; win: boolean }) => (
  <div className="rounded-lg border border-border bg-background p-2.5">
    <div className="flex items-center gap-1.5">
      <span className="font-display text-sm font-bold text-foreground">{c.name}</span>
      {c.corner && <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${win ? "bg-emerald-500 text-white" : "bg-secondary text-foreground"}`}>{c.corner}</span>}
    </div>
    <p className="mt-0.5 text-xs text-muted-foreground">{c.note}</p>
  </div>
);

const Col = ({ title, Icon, list, win, tone }: { title: string; Icon: typeof Trophy; list: Caso[]; win: boolean; tone: string }) => (
  <div className="rounded-xl border border-border bg-card p-3">
    <div className={`mb-2 flex items-center gap-1.5 ${tone}`}><Icon className="h-4 w-4" /><span className="font-display text-sm font-bold">{title}</span></div>
    <div className="space-y-2">{list.map((c) => <CaseCard key={c.name} c={c} win={win} />)}</div>
  </div>
);

// La historia: empresas que dominaron UNA esquina vs las que se atraparon en el medio. Casos ilustrativos.
export function CasesGrid({ L, CS }: { L: DomLabels; CS: DomCases }) {
  return (
    <div>
      <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wide text-primary">{L.casesTitle}</h3>
      <div className="grid gap-3 md:grid-cols-2">
        <Col title={L.casesWin} Icon={Trophy} list={CS.win} win tone="text-emerald-600" />
        <Col title={L.casesLose} Icon={TrendingDown} list={CS.lose} win={false} tone="text-rose-600" />
      </div>
    </div>
  );
}
