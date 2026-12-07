import type { PilarData, PilarKey } from "../pilar.types";
import { PILAR_TOP } from "../pilar.types";
import type { PMeta } from "../pilar.meta";
import type { PilarLabels } from "../pilar.labels";
import { EST_DOT, EST_TXT } from "./pilar.ui";

// Los 7 pilares escritos (lectura), de cima a base, con su cadencia, pregunta, color de coherencia y texto del CEO.
export function PilarList({ d, meta, L }: { d: PilarData; meta: Record<PilarKey, PMeta>; L: PilarLabels }) {
  const est: Record<string, string> = { coherente: L.coherente, mejorar: L.mejorar, incoherente: L.incoherente, sin: L.sin };
  return (
    <div className="space-y-2">
      {PILAR_TOP.map((k) => (
        <div key={k} className="rounded-xl border border-border bg-card p-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${EST_DOT[d[k].est]}`} />
            <span className="font-display text-sm font-bold text-foreground">{meta[k].label}</span>
            <span className="text-[11px] text-muted-foreground">{meta[k].cadence} · {meta[k].question}</span>
            <span className={`ml-auto text-[11px] font-bold ${EST_TXT[d[k].est]}`}>{est[d[k].est]}</span>
          </div>
          <p className={`mt-1 whitespace-pre-wrap text-sm ${d[k].text ? "text-foreground" : "text-muted-foreground"}`}>{d[k].text || L.noText}</p>
        </div>
      ))}
    </div>
  );
}
