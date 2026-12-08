import { useState } from "react";
import { PlayCircle } from "lucide-react";
import type { PlanLabels } from "../plan.labels";
import { VideoPanel, type VideoMode } from "./VideoPanel";

// Botón de video fijo en el header de /company-values (persiste al cambiar de chip). Abre el video de
// referencia de todas las sesiones en modal centrado; se minimiza a mini-reproductor en la esquina.
export function VideoLauncher({ L }: { L: PlanLabels }) {
  const [mode, setMode] = useState<VideoMode>("closed");
  return (
    <>
      <button type="button" onClick={() => setMode("modal")}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm font-bold text-foreground">
        <PlayCircle className="h-4 w-4 text-primary" />{L.watchVideo}
      </button>
      {mode !== "closed" && <VideoPanel mode={mode} onMode={setMode} L={L} />}
    </>
  );
}
