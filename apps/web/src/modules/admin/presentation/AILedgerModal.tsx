import { useEffect, useState } from "react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { formatCurrency } from "@shared/lib/format";
import { fmtTok } from "@admin/presentation/AILedgerPage";
import { taskLabel } from "@admin/presentation/AILedgerLabels";
import { AILedgerBilling } from "@admin/presentation/AILedgerBilling";
import { AgentTasksModal } from "@admin/presentation/AgentTasksModal";
import type { LedgerRow, LedgerDetail, LedgerAgentRow, AgentTask } from "@admin/application/useAILedger.hook";

// Modal widescreen del Libro Mayor por tenant: KPIs + pronóstico + facturación/plan + por tarea/agente/modelo + drill-down.
export function AILedgerModal({ row, loadDetail, saveBilling, agentTasks, saveAgentPrice, onClose }: {
  row: LedgerRow;
  loadDetail: (id: string) => Promise<LedgerDetail>;
  saveBilling: (id: string, hub: number, calls: number, has: boolean, plan: string) => Promise<boolean>;
  agentTasks: (id: string, agent: string) => Promise<AgentTask[]>;
  saveAgentPrice: (agent: string, price: number) => Promise<boolean>;
  onClose: () => void;
}) {
  const [d, setD] = useState<LedgerDetail>(null);
  const [drill, setDrill] = useState<LedgerAgentRow | null>(null);
  useEffect(() => { void loadDetail(row.tenant_id).then(setD); }, [row.tenant_id, loadDetail]);
  const onSaveBilling = async (hub: number, calls: number, has: boolean, plan: string) => {
    const ok = await saveBilling(row.tenant_id, hub, calls, has, plan);
    if (ok) void loadDetail(row.tenant_id).then(setD);
    return ok;
  };
  const Kpi = ({ l, v }: { l: string; v: string }) => <div className="rounded-lg bg-secondary p-2"><div className="text-xs text-muted-foreground">{l}</div><div className="font-mono font-bold text-foreground">{v}</div></div>;
  const td = "px-2 py-1.5";
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-6xl">
      <div className="space-y-4 p-5">
        <h2 className="font-display text-lg font-bold text-foreground">{row.name} — Libro Mayor <span className="text-sm font-normal text-muted-foreground">· 90d{d?.billing.plan_name ? ` · plan ${d.billing.plan_name}` : ""}</span></h2>
        {!d ? <p className="text-sm text-muted-foreground">…</p> : <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Kpi l="Costo" v={formatCurrency(d.cost)} /><Kpi l="Conversaciones" v={String(d.sessions)} /><Kpi l="Tokens" v={fmtTok(d.tokens)} /><Kpi l="Llamadas LLM" v={String(d.calls)} />
          </div>
          <div className="rounded-lg border border-border p-3 text-sm">
            <div className="mb-1 font-bold text-foreground">Pronóstico (ritmo 30d: {formatCurrency(d.rate_per_day)}/día)</div>
            <div className="flex flex-wrap gap-4 text-muted-foreground"><span>30d: <b className="text-foreground">{formatCurrency(d.proj30)}</b></span><span>60d: <b className="text-foreground">{formatCurrency(d.proj60)}</b></span><span>90d: <b className="text-foreground">{formatCurrency(d.proj90)}</b></span></div>
          </div>
          <AILedgerBilling b={d.billing} onSave={onSaveBilling} />
          <div className="grid gap-4 lg:grid-cols-3">
            <section>
              <div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por tipo de tarea</div>
              <table className="w-full text-sm"><tbody>{d.by_task.map((t) => (
                <tr key={t.task} className="border-t border-border"><td className={td}>{taskLabel(t.task)} <span className="text-xs text-muted-foreground">· {t.calls}{t.failed ? ` · ${t.failed}❌` : ""}{t.partial ? ` · ${t.partial}⚠️` : ""}</span></td><td className={`${td} text-right font-mono`}>{formatCurrency(t.cost)}</td></tr>
              ))}</tbody></table>
            </section>
            <section>
              <div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por agente — clic para detalle · precio vs costo</div>
              <table className="w-full text-sm"><tbody>{d.by_agent.map((a) => (
                <tr key={a.agent} onClick={() => setDrill(a)} className="cursor-pointer border-t border-border hover:bg-secondary">
                  <td className={td}>{a.agent} <span className="text-xs text-muted-foreground">· {a.calls}</span></td>
                  <td className={`${td} text-right font-mono text-muted-foreground`}>{formatCurrency(a.cost)}</td>
                  <td className={`${td} text-right font-mono`}>{a.price ? <span className={a.margin >= 0 ? "text-green-600" : "text-destructive"}>{formatCurrency(a.margin)}</span> : <span className="text-muted-foreground">sin precio</span>}</td>
                </tr>
              ))}</tbody></table>
            </section>
            <section>
              <div className="mb-1 text-xs font-bold uppercase text-muted-foreground">Por modelo</div>
              <table className="w-full text-sm"><tbody>{d.by_model.map((m) => (
                <tr key={m.model} className="border-t border-border"><td className={td}>{m.model} <span className="text-xs text-muted-foreground">· {fmtTok(m.tokens)}</span></td><td className={`${td} text-right font-mono`}>{formatCurrency(m.cost)}</td></tr>
              ))}</tbody></table>
            </section>
          </div>
        </>}
      </div>
      {drill && <AgentTasksModal agentRow={drill} tenantName={row.name} loadTasks={() => agentTasks(row.tenant_id, drill.agent)} onSavePrice={(p) => saveAgentPrice(drill.agent, p)} onClose={() => setDrill(null)} />}
    </ScreenModal>
  );
}
