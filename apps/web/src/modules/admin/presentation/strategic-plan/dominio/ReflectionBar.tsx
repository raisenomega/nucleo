import { Megaphone } from "lucide-react";
import type { DomLabels } from "../dominio.labels";
import type { DomContent } from "../dominio.content";
import type { DominioData } from "../dominio.types";

const Box = ({ title, hint, value, empty }: { title: string; hint: string; value: string; empty: string }) => (
  <div className="rounded-xl border border-border bg-card p-3">
    <div className="text-[11px] font-bold uppercase tracking-wide text-primary">{title}</div>
    <div className="mb-1 text-[11px] text-muted-foreground">{hint}</div>
    <p className={`whitespace-pre-wrap text-sm ${value ? "text-foreground" : "text-muted-foreground"}`}>{value || empty}</p>
  </div>
);

// Barra de reflexión: impacto a toda la empresa (agentes + empleados) + qué aprendí / cuál será mi enfoque.
export function ReflectionBar({ d, L, C }: { d: DominioData; L: DomLabels; C: DomContent }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 rounded-xl border border-primary bg-primary/5 p-3">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm font-bold text-foreground">{C.impact}</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Box title={L.aprendi} hint={L.aprendiHint} value={d.aprendi} empty={L.empty} />
        <Box title={L.enfoque} hint={L.enfoqueHint} value={d.enfoque} empty={L.empty} />
      </div>
    </div>
  );
}
