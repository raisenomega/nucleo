import { ExternalLink } from "lucide-react";
import type { Source } from "../destino.content";

// Cita/fuente clicable → abre la fuente directa en pestaña nueva (navegador). Procedencia visible.
export function SourceLink({ s }: { s: Source }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-bold text-primary hover:bg-secondary">
      <ExternalLink className="h-3 w-3" />{s.label}
    </a>
  );
}
