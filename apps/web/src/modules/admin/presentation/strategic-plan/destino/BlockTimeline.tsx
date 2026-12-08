import { BLOCK_KEYS, type BlockKey } from "../destino.types";
import type { Fill } from "../destino.progress";
import type { DestinoLabels } from "../destino.labels";

// Semáforo por bloque (gotcha * { border-color }: color por bg-*, nunca border-<color>).
const DOT: Record<Fill, string> = { completo: "bg-emerald-500", incompleto: "bg-amber-500", vacio: "bg-rose-500" };

// Línea de tiempo: paradas (1)──(2)──(3)… coloreadas por llenado. Cada parada elige el bloque que se muestra
// (un bloque por pantalla); la activa lleva un anillo. Color por bg-* (gotcha border).
export function BlockTimeline({ fills, active, onSelect, L }: { fills: Fill[]; active: BlockKey; onSelect: (k: BlockKey) => void; L: DestinoLabels }) {
  const dots: { f: Fill; label: string }[] = [
    { f: "completo", label: L.fillComplete }, { f: "incompleto", label: L.fillPartial }, { f: "vacio", label: L.fillEmpty },
  ];
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{L.progressTitle}</div>
      <div className="flex items-center">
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
    </div>
  );
}
