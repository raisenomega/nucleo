import { AlertTriangle } from "lucide-react";
import type { DomLabels } from "../dominio.labels";
import type { DomContent } from "../dominio.content";
import { ROL_DOT } from "./rol.ui";

// La regla del ejercicio + leyenda de los 3 roles (qué significa dominar/mantener/sacrificar).
export function RuleLegend({ L, C }: { L: DomLabels; C: DomContent }) {
  const rows: { k: "dominar" | "mantener" | "sacrificar"; label: string }[] = [
    { k: "dominar", label: L.dominar }, { k: "mantener", label: L.mantener }, { k: "sacrificar", label: L.sacrificar },
  ];
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="mb-2 flex items-center gap-1.5">
        <AlertTriangle className="h-4 w-4 text-primary" />
        <span className="font-display text-sm font-bold text-foreground">{L.regla}</span>
      </div>
      <p className="text-sm text-foreground">{C.ruleBody}</p>
      <div className="mt-3 grid gap-1.5 sm:grid-cols-3">
        {rows.map((r) => (
          <div key={r.k} className="flex items-start gap-2 rounded-lg border border-border bg-background p-2">
            <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${ROL_DOT[r.k]}`} />
            <div>
              <div className="text-xs font-bold text-foreground">{r.label}</div>
              <div className="text-[11px] text-muted-foreground">{C.rolHelp[r.k]}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
