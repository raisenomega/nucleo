import type { PlanLabels } from "../plan.labels";
import type { EquipoData } from "../plan.types";

// Tabla central (header oscuro = bg-foreground): Valores · Propósito · Objetivos · Metas, con Territorio al pie.
export function CoreTable({ e, L }: { e: EquipoData; L: PlanLabels }) {
  const cells: [string, string, string][] = [
    [L.valores, L.valoresHint, e.valores],
    [L.proposito, L.propositoHint, e.proposito],
    [L.objetivos, L.objetivosHint, e.objetivos],
    [L.metas, L.metasHint, e.metas],
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="grid bg-foreground md:grid-cols-4">
        {cells.map(([t, h]) => (
          <div key={t} className="p-2">
            <div className="font-display text-xs font-bold text-background">{t}</div>
            <div className="text-[10px] text-background opacity-60">{h}</div>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-4">
        {cells.map(([t, , v], i) => (
          <div key={t} className={`min-h-24 whitespace-pre-wrap p-3 text-sm md:border-r md:border-border md:last:border-r-0 ${i > 0 ? "border-t border-border md:border-t-0" : ""}`}>
            <span className={v ? "text-foreground" : "text-muted-foreground"}>{v || L.empty}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-border bg-secondary px-3 py-2 text-center">
        <span className="font-display text-xs font-bold uppercase tracking-wide text-primary">{L.territorio}</span>
        <span className="ml-2 text-sm text-foreground">{e.territorio || L.empty}</span>
      </div>
    </div>
  );
}
