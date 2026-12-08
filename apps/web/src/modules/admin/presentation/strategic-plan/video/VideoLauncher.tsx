import { useState } from "react";
import { PlayCircle } from "lucide-react";
import type { PlanLabels } from "../plan.labels";
import { VideoPanel, type VideoMode } from "./VideoPanel";

// Botón de video fijo en el header de /company-values (persiste al cambiar de chip). Abre el video de
// referencia de todas las sesiones en modal centrado; se minimiza a mini-reproductor en la esquina.
export function VideoLauncher({ L }: { L: PlanLabels }) {
  const [mode, setMode] = useState<VideoMode>("closed");
  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button type="button" onClick={() => setMode("modal")}
        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm font-bold text-foreground">
        <PlayCircle className="h-4 w-4 text-primary" />{L.watchVideo}
      </button>
      <span className="max-w-[13rem] text-right text-[11px] leading-tight text-muted-foreground">{L.videoHint}</span>
      {mode !== "closed" && <VideoPanel mode={mode} onMode={setMode} L={L} />}
    </div>
  );
}
