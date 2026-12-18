import { formatCurrency } from "@shared/lib/format";
import type { ReconLine } from "@forense/domain/bs-reconciliation";

// Conciliacion de Balance Sheet en markdown (render + PDF): una entrada por cuenta CON partidas abiertas,
// con saldo en libros, neto de partidas y saldo ajustado; lista las partidas. Pie: total + disclaimer UPL.
export function bsReconciliationMd(
  title: string, asOf: string, lines: ReconLine[], openTotal: number,
  L: { book: string; reconciling: string; adjusted: string; openTotal: string; asOf: string }, disclaimer: string,
): string {
  const open = lines.filter((l) => !l.reconciled);
  const rows = open.map((l) => {
    const items = l.openItems.map((i) => `- ${i.item_description} · ${formatCurrency(i.amount)}`).join("\n");
    return [
      `### ${l.code} — ${l.name}`,
      [`${L.book}: ${formatCurrency(l.bookBalance)}`, `${L.reconciling}: ${formatCurrency(l.openTotal)}`,
        `${L.adjusted}: ${formatCurrency(l.adjusted)}`].join(" · "),
      items,
    ].filter(Boolean).join("\n\n");
  }).join("\n\n");
  return `# ${title}\n\n**${L.asOf}: ${asOf}**\n\n${rows || "—"}\n\n**${L.openTotal}: ${formatCurrency(openTotal)}**\n\n---\n\n${disclaimer}`;
}
