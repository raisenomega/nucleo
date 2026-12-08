import { Check, X } from "lucide-react";
import type { Mark } from "../destino.types";
import type { DestinoLabels } from "../destino.labels";

// Cierre de cada lectura: "Entendí" o "No entendí". CUALQUIERA de las dos desbloquea el llenado del bloque.
export function MarkBar({ mark, onMark, L }: { mark: Mark; onMark: (m: Mark) => void; L: DestinoLabels }) {
  const base = "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold";
  return (
    <div className="space-y-1.5 border-t border-border pt-3">
      <p className="text-[11px] text-muted-foreground">{L.readGate}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onMark("si")}
          className={`${base} ${mark === "si" ? "border-emerald-500 bg-emerald-500 text-white" : "border-border bg-secondary text-foreground"}`}>
          <Check className="h-4 w-4" />{mark === "si" ? L.understoodDone : L.understood}
        </button>
        <button type="button" onClick={() => onMark("no")}
          className={`${base} ${mark === "no" ? "border-amber-500 bg-amber-500 text-white" : "border-border bg-secondary text-foreground"}`}>
          <X className="h-4 w-4" />{mark === "no" ? L.notUnderstoodDone : L.notUnderstood}
        </button>
      </div>
    </div>
  );
}
