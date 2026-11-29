import { formatCurrency } from "@shared/lib/format";
import { fmtTok } from "@admin/presentation/AILedgerPage";
import { taskLabel, modelLabel } from "@admin/presentation/AILedgerLabels";
import type { LedgerDetail, LedgerAgentRow, AgentModelRow } from "@admin/application/useAILedger.hook";

// Desglose del Libro Mayor: por tipo de tarea / por agente (clic → drill-down, con su modelo efectivo) / por modelo.
export function AILedgerBreakdown({ d, modelByAgent, onDrill }: {
  d: NonNullable<LedgerDetail>;
  modelByAgent: Record<string, AgentModelRow>;
  onDrill: (a: LedgerAgentRow) => void;
}) {
  const td = "px-2 py-1.5";
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section>
        <div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por tipo de tarea</div>
        <table className="w-full text-sm"><tbody>{d.by_task.map((t) => (
          <tr key={t.task} className="border-t border-border"><td className={td}>{taskLabel(t.task)} <span className="text-xs text-muted-foreground">· {t.calls}{t.failed ? ` · ${t.failed}❌` : ""}{t.partial ? ` · ${t.partial}⚠️` : ""}</span></td><td className={`${td} text-right font-mono`}>{formatCurrency(t.cost)}</td></tr>
        ))}</tbody></table>
      </section>
      <section>
        <div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por agente — clic: detalle + modelo</div>
        <table className="w-full text-sm"><tbody>{d.by_agent.map((a) => { const m = modelByAgent[a.agent];
          return (<tr key={a.agent} onClick={() => onDrill(a)} className="cursor-pointer border-t border-border hover:bg-secondary">
            <td className={td}>{a.agent} <span className="text-xs text-muted-foreground">· {a.calls}{m ? ` · ${modelLabel(m.effective)}` : ""}</span></td>
            <td className={`${td} text-right font-mono text-muted-foreground`}>{formatCurrency(a.cost)}</td>
            <td className={`${td} text-right font-mono`}>{a.price ? <span className={a.margin >= 0 ? "text-green-600" : "text-destructive"}>{formatCurrency(a.margin)}</span> : <span className="text-muted-foreground">sin precio</span>}</td>
          </tr>); })}</tbody></table>
      </section>
      <section>
        <div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por modelo</div>
        <table className="w-full text-sm"><tbody>{d.by_model.map((m) => (
          <tr key={m.model} className="border-t border-border"><td className={td}>{modelLabel(m.model)} <span className="text-xs text-muted-foreground">· {fmtTok(m.tokens)}</span></td><td className={`${td} text-right font-mono`}>{formatCurrency(m.cost)}</td></tr>
        ))}</tbody></table>
      </section>
    </div>
  );
}
