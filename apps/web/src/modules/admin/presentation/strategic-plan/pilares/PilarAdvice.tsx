import { Compass } from "lucide-react";
import type { PilarData } from "../pilar.types";
import type { PilarLabels } from "../pilar.labels";
import type { PilarAdviceData } from "../pilar.advice";
import { pVerdict } from "../pilar.logic";

// Hash estable del estado → consejo del pool (varía al cambiar la evaluación, no parpadea).
function pick(d: PilarData, pool: string[]): string {
  const s = Object.values(d).map((p) => p.est).join("");
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return pool[Math.abs(h) % pool.length] ?? pool[0] ?? "";
}

// Consejo automático ("Tu rumbo"): qué hacer, con quién y cómo. Siempre visible, según el estado de la pirámide.
export function PilarAdvice({ d, L, A }: { d: PilarData; L: PilarLabels; A: PilarAdviceData }) {
  const msg = pick(d, A[pVerdict(d)]);
  return (
    <div className="rounded-xl border border-primary bg-primary/5 p-3">
      <div className="mb-1 flex items-center gap-1.5">
        <Compass className="h-4 w-4 text-primary" />
        <span className="text-[11px] font-bold uppercase tracking-wide text-primary">{L.adviceTitle}</span>
      </div>
      <p className="text-sm font-medium text-foreground">{msg}</p>
    </div>
  );
}
