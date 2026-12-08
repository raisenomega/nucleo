import { PlayCircle } from "lucide-react";
import type { PlanLabels } from "../plan.labels";
import { useVideoPanel } from "@shared/providers/VideoPanelProvider";

// Botón de video fijo en el header de /company-values. Abre el panel GLOBAL (vive en AppLayout), que
// persiste al navegar a otras páginas/departamentos y solo cierra con [x].
export function VideoLauncher({ L }: { L: PlanLabels }) {
  const { open } = useVideoPanel();
  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button type="button" onClick={open}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm font-bold text-foreground">
        <PlayCircle className="h-4 w-4 text-primary" />{L.watchVideo}
      </button>
      <span className="max-w-[13rem] text-right text-[11px] leading-tight text-muted-foreground">{L.videoHint}</span>
    </div>
  );
}
