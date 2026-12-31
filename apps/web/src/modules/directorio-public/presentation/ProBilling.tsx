import { formatCurrency } from "@shared/lib/format";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import { useProQuotes } from "@directorio-public/presentation/useProQuotes.hook";

// DIR-4f·R1 · Panel "Facturación" del pro: acumula las cotizaciones que emitió desde sus deals (motor pro-scoped).
// Reemplaza el stub "Próximamente". Envío/PDF llegan en R2; aquí solo listar lo emitido.
export function ProBilling({ c }: { c: ProPortalCopy }) {
  const { rows, loading } = useProQuotes();
  if (loading) return <p className="text-sm text-muted-foreground">{c.loading}</p>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{c.billEmpty}</p>;
  return (
    <ul className="space-y-2">
      {rows.map((q) => (
        <li key={q.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
          <span className="min-w-0">
            <span className="block truncate font-bold text-foreground">{q.quoteNumber} · {q.serviceType}</span>
            <span className="block truncate text-sm text-muted-foreground">{q.clientName}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2 text-sm">
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{c.billStatus[q.status] ?? q.status}</span>
            <span className="font-bold text-foreground">{formatCurrency(q.total ?? 0)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
