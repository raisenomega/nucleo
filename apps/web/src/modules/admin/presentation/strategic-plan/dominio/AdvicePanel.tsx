import { Compass } from "lucide-react";
import type { DominioData } from "../dominio.types";
import type { DomLabels } from "../dominio.labels";
import type { DomAdvice } from "../dominio.advice";
import { verdictOf, dominantVar } from "../dominio.logic";

// Hash estable del estado → elige un consejo del pool (varía al cambiar la apuesta, no parpadea en cada render).
function pick(s: string, pool: string[]): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return pool[Math.abs(h) % pool.length] ?? pool[0] ?? "";
}

// Consejo automático bajo "Tu tipo de negocio": visión a futuro de qué hacer, con quién y cómo. Aparece al elegir esquina.
export function AdvicePanel({ d, L, A }: { d: DominioData; L: DomLabels; A: DomAdvice }) {
  const v = verdictOf(d);
  if (v === "sin") return null;
  const dom = dominantVar(d);
  const pool = v === "foco" && dom ? A.byType[dom] : v === "doble" ? A.doble : A.medio;
  const msg = pick(`${d.precio}${d.calidad}${d.servicio}`, pool);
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
