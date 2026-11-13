import { Globe } from "lucide-react";

const MODES: [string, string][] = [
  ["text", "Respuesta"], ["chart", "Gráfica"], ["metrics", "Viñeta"], ["table", "Tabla"], ["chart3d", "3D"],
  ["gauge", "Gauge"], ["treemap", "Treemap"], ["funnel", "Embudo"], ["heatmap", "Heatmap"], ["timeline", "Timeline"], ["map", "Mapa"], ["report", "Reporte"],
];
const chip = (on: boolean): string => `rounded-full px-2.5 py-1 text-xs font-medium ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`;

// Chips sobre el input: formato del artifact (agentes de análisis) + toggle Websearch (investigación).
export function AgentComposerChips({ artifact, search, mode, searchOn, onMode, onSearch }: {
  artifact: boolean; search: boolean; mode: string; searchOn: boolean; onMode: (m: string) => void; onSearch: () => void;
}) {
  if (!artifact && !search) return null;
  return (
    <div className="mb-2 flex flex-wrap items-center gap-1.5">
      {artifact && MODES.map(([v, l]) => <button key={v} type="button" onClick={() => onMode(v)} className={chip(mode === v)}>{l}</button>)}
      {search && <button type="button" onClick={onSearch} aria-pressed={searchOn} title="Buscar en la web (con fuentes)" className={`flex items-center gap-1 ${chip(searchOn)}`}><Globe className="h-3 w-3" /> Websearch</button>}
    </div>
  );
}
