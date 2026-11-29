import { useState } from "react";
import { useAILedger, type LedgerRow } from "@admin/application/useAILedger.hook";
import { AILedgerModal } from "@admin/presentation/AILedgerModal";
import { formatCurrency } from "@shared/lib/format";

export const fmtTok = (n: number) => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n);

// Libro Mayor de IA (superadmin): grilla con una fila por tenant; clic → modal con el desglose.
export function AILedgerPage() {
  const { rows, loading, detail, saveBilling, agentTasks, saveAgentPrice } = useAILedger(90);
  const [open, setOpen] = useState<LedgerRow | null>(null);
  const total = rows.reduce((a, r) => a + r.cost, 0);
  const td = "px-3 py-2";
  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">💰 Libro Mayor de IA</h1>
        <p className="text-sm text-muted-foreground">Costo real de tokens por tenant (90 días) · total {formatCurrency(total)}. Clic en una fila para el desglose. (BYOK: sale del logging propio de Núcleo.)</p>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : rows.length === 0 ? <p className="text-sm text-muted-foreground">Sin consumo de IA registrado en el rango.</p>
        : <div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
              <th className={`${td} text-left`}>Negocio</th><th className={`${td} text-right`}>Costo 90d</th>
              <th className={`${td} text-right`}>Tokens</th><th className={`${td} text-right`}>Llamadas</th><th className={`${td} text-right`}>Conv.</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.tenant_id} onClick={() => setOpen(r)} className="cursor-pointer border-t border-border hover:bg-secondary">
                <td className={`${td} font-semibold text-foreground`}>{r.name}</td>
                <td className={`${td} text-right font-mono`}>{formatCurrency(r.cost)}</td>
                <td className={`${td} text-right font-mono text-muted-foreground`}>{fmtTok(r.tokens)}</td>
                <td className={`${td} text-right font-mono text-muted-foreground`}>{r.calls}</td>
                <td className={`${td} text-right font-mono text-muted-foreground`}>{r.sessions}</td>
              </tr>))}
            </tbody></table></div>}
      {open && <AILedgerModal row={open} loadDetail={detail} saveBilling={saveBilling} agentTasks={agentTasks} saveAgentPrice={saveAgentPrice} onClose={() => setOpen(null)} />}
    </div>
  );
}
