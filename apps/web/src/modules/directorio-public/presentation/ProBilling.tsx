import { formatCurrency } from "@shared/lib/format";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import { useProQuotes } from "@directorio-public/presentation/useProQuotes.hook";
import { useProInvoices } from "@directorio-public/presentation/useProInvoices.hook";

// DIR-4f · Panel "Facturación" del pro: cotizaciones emitidas (R2) + facturas creadas desde deals (R3).
type Row = { id: string; number: string; serviceType: string; clientName: string; status: string; total: number | null };
function BillList({ title, rows, statusMap, empty }: { title: string; rows: Row[]; statusMap: Record<string, string>; empty: string }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-bold text-foreground">{title}</h3>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
              <span className="min-w-0">
                <span className="block truncate font-bold text-foreground">{r.number} · {r.serviceType}</span>
                <span className="block truncate text-sm text-muted-foreground">{r.clientName}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-sm">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{statusMap[r.status] ?? r.status}</span>
                <span className="font-bold text-foreground">{formatCurrency(r.total ?? 0)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export function ProBilling({ c }: { c: ProPortalCopy }) {
  const q = useProQuotes();
  const i = useProInvoices();
  if (q.loading || i.loading) return <p className="text-sm text-muted-foreground">{c.loading}</p>;
  const quoteRows = q.rows.map((r) => ({ id: r.id, number: r.quoteNumber, serviceType: r.serviceType, clientName: r.clientName, status: r.status, total: r.total }));
  const invRows = i.rows.map((r) => ({ id: r.id, number: r.invoiceNumber, serviceType: r.serviceType, clientName: r.clientName, status: r.status, total: r.total }));
  return (
    <div className="space-y-6">
      <BillList title={c.billQuotes} rows={quoteRows} statusMap={c.billStatus} empty={c.billEmpty} />
      <BillList title={c.billInvoices} rows={invRows} statusMap={c.invStatus} empty={c.invEmpty} />
    </div>
  );
}
