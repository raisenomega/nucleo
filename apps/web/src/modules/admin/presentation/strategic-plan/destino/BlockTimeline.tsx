import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { BLOCK_KEYS, type BlockKey } from "../destino.types";
import type { Fill } from "../destino.progress";
import type { DestinoLabels } from "../destino.labels";

// Semáforo por bloque (gotcha * { border-color }: color por bg-*, nunca border-<color>).
const DOT: Record<Fill, string> = { completo: "bg-emerald-500", incompleto: "bg-amber-500", vacio: "bg-rose-500" };

// Línea de tiempo colapsable: ABIERTA por defecto; el chevron ^ (destacado, pill) despliega/oculta la barra de
// paradas (1)──(2)──(3)… y la leyenda de colores. Sin burbuja (fondo blanco, sin borde) → menos ruido visual.
export function BlockTimeline({ fills, active, onSelect, L }: { fills: Fill[]; active: BlockKey; onSelect: (k: BlockKey) => void; L: DestinoLabels }) {
  const [open, setOpen] = useState(true);
  const dots: { f: Fill; label: string }[] = [
    { f: "completo", label: L.fillComplete }, { f: "incompleto", label: L.fillPartial }, { f: "vacio", label: L.fillEmpty },
  ];
  return (
    <div className="bg-card">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="flex w-full items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        {L.progressTitle}
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-primary bg-primary/10 text-primary">
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>
      {open && (
        <>
          <div className="mt-2 flex items-center">
            {BLOCK_KEYS.map((k, i) => (
              <div key={k} className="flex flex-1 items-center last:flex-none">
                <button type="button" onClick={() => onSelect(k)} aria-label={`${L.goBlock} ${i + 1}`} aria-current={active === k}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white transition hover:scale-110 ${active === k ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""} ${DOT[fills[i] ?? "vacio"]}`}>{i + 1}</button>
                {i < BLOCK_KEYS.length - 1 && <span className="h-1 flex-1 rounded bg-border" />}
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            {dots.map((d) => (
              <span key={d.f} className="inline-flex items-center gap-1"><span className={`h-2.5 w-2.5 rounded-full ${DOT[d.f]}`} />{d.label}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
