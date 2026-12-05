import { XCircle, AlertTriangle } from "lucide-react";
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
  // Tokens entrada/salida (S3.5b-2). Si la RPC vieja no los trae (undefined), no se muestran.
  const io = (tin?: number, tout?: number) => tin === undefined ? "" : ` · ${fmtTok(tin)}/${fmtTok(tout ?? 0)} e/s`;
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <section>
        <div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por tipo de tarea</div>
        <table className="w-full text-sm"><tbody>{d.by_task.map((t) => (
          <tr key={t.task} className="border-t border-border"><td className={td}>{taskLabel(t.task)} <span className="text-xs text-muted-foreground" title="llamadas · tokens entrada/salida">· {t.calls}{io(t.tin, t.tout)}</span>{t.failed ? <span className="ml-1 inline-flex items-center gap-0.5 align-middle text-xs text-destructive"><XCircle className="h-3 w-3" />{t.failed}</span> : null}{t.partial ? <span className="ml-1 inline-flex items-center gap-0.5 align-middle text-xs text-amber-600"><AlertTriangle className="h-3 w-3" />{t.partial}</span> : null}</td><td className={`${td} text-right font-mono`}>{formatCurrency(t.cost)}</td></tr>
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
          <tr key={m.model} className="border-t border-border"><td className={td}>{modelLabel(m.model)} <span className="text-xs text-muted-foreground" title="tokens totales · entrada/salida">· {fmtTok(m.tokens)}{io(m.tin, m.tout)}</span>{m.cost === 0 && m.tokens > 0 ? <span className="ml-1 inline-flex items-center gap-0.5 align-middle text-xs text-amber-600" title="Modelo sin precio en el catálogo → costo sin calcular"><AlertTriangle className="h-3 w-3" />sin precio</span> : null}</td><td className={`${td} text-right font-mono`}>{formatCurrency(m.cost)}</td></tr>
        ))}</tbody></table>
      </section>
    </div>
  );
}
