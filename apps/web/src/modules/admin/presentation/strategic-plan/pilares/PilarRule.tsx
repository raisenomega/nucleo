import { AlertTriangle } from "lucide-react";
import type { PilarLabels } from "../pilar.labels";
import type { PilarContent } from "../pilar.content";
import { EST_DOT } from "./pilar.ui";

// La regla de la cascada + leyenda de los 3 estados de coherencia.
export function PilarRule({ L, C }: { L: PilarLabels; C: PilarContent }) {
  const rows: { k: "coherente" | "mejorar" | "incoherente"; label: string }[] = [
    { k: "coherente", label: L.coherente }, { k: "mejorar", label: L.mejorar }, { k: "incoherente", label: L.incoherente },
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
            <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${EST_DOT[r.k]}`} />
            <div>
              <div className="text-xs font-bold text-foreground">{r.label}</div>
              <div className="text-[11px] text-muted-foreground">{C.estHelp[r.k]}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
