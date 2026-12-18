import { formatCurrency } from "@shared/lib/format";
import type { DefItem } from "@forense/presentation/forense-defense";

// Expediente de defensa en markdown (para render + PDF): una entrada por recomendacion aprobada con su
// cita legal, base y procedencia + el ahorro; total al pie + disclaimer UPL. Es el "por que" defendible.
export function forenseDefenseMd(
  title: string, items: DefItem[], total: number,
  L: { basis: string; provenance: string; total: string }, disclaimer: string,
): string {
  const rows = items.map((it) => [
    `### ${it.title}`,
    it.statute_citation ? `**${it.statute_citation}**` : "",
    [
      it.basis_amount != null ? `${L.basis}: ${formatCurrency(it.basis_amount)}` : "",
      it.provenance ? `${L.provenance}: ${it.provenance}` : "",
      formatCurrency(it.savings_estimate),
    ].filter(Boolean).join(" · "),
  ].filter(Boolean).join("\n\n")).join("\n\n");
  return `# ${title}\n\n${rows || "—"}\n\n**${L.total}: ${formatCurrency(total)}**\n\n---\n\n${disclaimer}`;
}
