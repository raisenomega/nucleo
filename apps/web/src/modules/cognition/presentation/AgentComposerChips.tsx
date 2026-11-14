import type { ReactNode } from "react";
import { Globe } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";

const MODES: [string, TranslationKey][] = [
  ["text", "agModeText"], ["chart", "agModeChart"], ["metrics", "agModeMetrics"], ["table", "agModeTable"], ["chart3d", "agMode3d"],
  ["gauge", "agModeGauge"], ["treemap", "agModeTreemap"], ["funnel", "agModeFunnel"], ["heatmap", "agModeHeatmap"], ["timeline", "agModeTimeline"], ["map", "agModeMap"], ["report", "agModeReport"],
];
const chip = (on: boolean): string => `rounded-full px-2.5 py-1 text-xs font-medium ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`;

// Chips sobre el input: formato del artifact (agentes de análisis) + toggle Websearch (investigación)
// + los chips de Informe (`report`, solo el COO) AL FINAL de la misma fila, junto a "Reporte".
export function AgentComposerChips({ artifact, search, mode, searchOn, onMode, onSearch, report }: {
  artifact: boolean; search: boolean; mode: string; searchOn: boolean; onMode: (m: string) => void; onSearch: () => void; report?: ReactNode;
}) {
  const { t } = useI18n();
  if (!artifact && !search && !report) return null;
  return (
    <div className="mb-2 flex flex-wrap items-center gap-1.5">
      {artifact && MODES.map(([v, k]) => <button key={v} type="button" onClick={() => onMode(v)} className={chip(mode === v)}>{t(k)}</button>)}
      {search && <button type="button" onClick={onSearch} aria-pressed={searchOn} title={t("agWebsearchTitle")} className={`flex items-center gap-1 ${chip(searchOn)}`}><Globe className="h-3 w-3" /> Websearch</button>}
      {report}
    </div>
  );
}
