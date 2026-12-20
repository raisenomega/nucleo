import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { formatCurrency } from "@shared/lib/format";
import { AILedgerKpis } from "@admin/presentation/AILedgerKpis";
import { AILedgerBilling } from "@admin/presentation/AILedgerBilling";
import { AILedgerModelBar } from "@admin/presentation/AILedgerModelBar";
import { AILedgerBreakdown } from "@admin/presentation/AILedgerBreakdown";
import { QuotaBlock } from "@admin/presentation/AILedgerQuota";
import { AgentTasksModal } from "@admin/presentation/AgentTasksModal";
import type { useAILedger, LedgerRow, LedgerDetail, LedgerAgentRow, ModelBoard, AgentModelRow } from "@admin/application/useAILedger.hook";
import type { QuotaRow } from "@admin/application/useAIQuota.hook";

// Modal widescreen del Libro Mayor por tenant: KPIs + pronóstico + facturación + modelo por-agente (lever 5) + drill-down.
export function AILedgerModal({ row, days, ledger, quota, onClose }: {
  row: LedgerRow;
  days: number;
  ledger: ReturnType<typeof useAILedger>;
  quota: QuotaRow | null;
  onClose: () => void;
}) {
  const id = row.tenant_id;
  const { detail, saveBilling, agentTasks, saveAgentPrice, modelBoard, saveAgentModel, applyPolicy, resetModels } = ledger;
  const [d, setD] = useState<LedgerDetail>(null);
  const [board, setBoard] = useState<ModelBoard | null>(null);
  const [drill, setDrill] = useState<LedgerAgentRow | null>(null);
  const loadBoard = useCallback(() => void modelBoard(id).then(setBoard), [id, modelBoard]);
  useEffect(() => { void detail(id).then(setD); loadBoard(); }, [id, detail, loadBoard]);
  const onSaveBilling = async (hub: number, calls: number, has: boolean, plan: string) => {
    const ok = await saveBilling(id, hub, calls, has, plan);
    if (ok) void detail(id).then(setD);
    return ok;
  };
  const byAgent: Record<string, AgentModelRow> = {};
  for (const a of board?.agents ?? []) byAgent[a.agent] = a;
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-6xl">
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-foreground">{row.name} — Libro Mayor <span className="text-sm font-normal text-muted-foreground">· {days}d{d?.billing.plan_name ? ` · plan ${d.billing.plan_name}` : ""}</span></h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-6 w-6" /></button>
        </div>
        {!d ? <p className="text-sm text-muted-foreground">…</p> : <>
          <AILedgerKpis d={d} />
          {quota && <QuotaBlock q={quota} />}
          <div className="rounded-lg border border-border p-3 text-sm">
            <div className="mb-1 font-bold text-foreground">Pronóstico (ritmo 30d: {formatCurrency(d.rate_per_day)}/día)</div>
            <div className="flex flex-wrap gap-4 text-muted-foreground"><span>30d: <b className="text-foreground">{formatCurrency(d.proj30)}</b></span><span>60d: <b className="text-foreground">{formatCurrency(d.proj60)}</b></span><span>90d: <b className="text-foreground">{formatCurrency(d.proj90)}</b></span></div>
          </div>
          <AILedgerBilling b={d.billing} onSave={onSaveBilling} />
          {board && <AILedgerModelBar board={board} onApply={async () => { const ok = await applyPolicy(id); if (ok) loadBoard(); return ok; }} onReset={async () => { const ok = await resetModels(id); if (ok) loadBoard(); return ok; }} />}
          <AILedgerBreakdown d={d} modelByAgent={byAgent} onDrill={setDrill} />
        </>}
      </div>
      {drill && <AgentTasksModal agentRow={drill} tenantName={row.name} modelInfo={byAgent[drill.agent] ?? null}
        loadTasks={() => agentTasks(id, drill.agent)} onSavePrice={(p) => saveAgentPrice(drill.agent, p)}
        onSaveModel={async (m) => { const ok = await saveAgentModel(id, drill.agent, m); if (ok) loadBoard(); return ok; }}
        onClose={() => setDrill(null)} />}
    </ScreenModal>
  );
}
