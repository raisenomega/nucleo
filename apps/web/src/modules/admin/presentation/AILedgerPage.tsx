import { useState } from "react";
import { Wallet } from "lucide-react";
import { useAILedger, type LedgerRow } from "@admin/application/useAILedger.hook";
import { useAIQuota } from "@admin/application/useAIQuota.hook";
import { AILedgerModal } from "@admin/presentation/AILedgerModal";
import { QuotaChip } from "@admin/presentation/AILedgerQuota";
import { formatCurrency } from "@shared/lib/format";

export const fmtTok = (n: number) => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n);
const PERIODS = [7, 30, 90] as const;

// Libro Mayor de IA (superadmin): grilla con una fila por tenant; clic → modal con el desglose. Período 7/30/90d.
export function AILedgerPage() {
  const [days, setDays] = useState<number>(90);
  const ledger = useAILedger(days);
  const quota = useAIQuota();
  const { rows, loading } = ledger;
  const [open, setOpen] = useState<LedgerRow | null>(null);
  const total = rows.reduce((a, r) => a + r.cost, 0);
  const td = "px-3 py-2";
  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground"><Wallet className="h-6 w-6 text-accent" />Libro Mayor de IA</h1>
          <p className="text-sm text-muted-foreground">Costo real de tokens por tenant ({days} días) · total {formatCurrency(total)}. Clic en una fila para el desglose. (BYOK: sale del logging propio de Núcleo.)</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
          {PERIODS.map((p) => (
            <button key={p} type="button" onClick={() => setDays(p)}
              className={`rounded-md px-3 py-1 text-xs font-bold ${days === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}>{p}d</button>
          ))}
        </div>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : rows.length === 0 ? <p className="text-sm text-muted-foreground">Sin consumo de IA registrado en el rango.</p>
        : <div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
              <th className={`${td} text-left`}>Negocio</th><th className={`${td} text-right`}>Costo 90d</th>
              <th className={`${td} text-right`}>Tokens</th><th className={`${td} text-right`}>Llamadas</th><th className={`${td} text-right`}>Conv.</th>
              <th className={`${td} text-right`}>Cuota</th></tr></thead>
            <tbody>{rows.map((r) => { const qr = quota[r.tenant_id]; return (
              <tr key={r.tenant_id} onClick={() => setOpen(r)} className="cursor-pointer border-t border-border hover:bg-secondary">
                <td className={`${td} font-semibold text-foreground`}>{r.name}</td>
                <td className={`${td} text-right font-mono`}>{formatCurrency(r.cost)}</td>
                <td className={`${td} text-right font-mono text-muted-foreground`}>{fmtTok(r.tokens)}</td>
                <td className={`${td} text-right font-mono text-muted-foreground`}>{r.calls}</td>
                <td className={`${td} text-right font-mono text-muted-foreground`}>{r.sessions}</td>
                <td className={`${td} text-right`}>{qr ? <QuotaChip q={qr} /> : <span className="text-xs text-muted-foreground">—</span>}</td>
              </tr>); })}
            </tbody></table></div>}
      {open && <AILedgerModal row={open} days={days} ledger={ledger} quota={quota[open.tenant_id] ?? null} onClose={() => setOpen(null)} />}
    </div>
  );
}
