import { useState } from "react";
import { NovedadesPanelHeader, type NovedadesTab } from "@shared/support/novedades/NovedadesPanelHeader";
import { NovedadesBoard } from "@shared/support/novedades/NovedadesBoard";
import { NovedadesStage } from "@shared/support/novedades/NovedadesStage";

// Novedades (página única): saludo + chips Pinear/Descubrir arriba · tablero de portadas a la izquierda
// (tamaño actual: Clima + prensa local · Noticias + categorías + fijados) · la portada elegida se renderiza
// completa en el espacio de la derecha. Sin Sophia. Ambos botones del header abren esta misma página.
export function MisNovedadesPage() {
  const [tab, setTab] = useState<NovedadesTab>("pinear");
  const [sel, setSel] = useState<string | null>(null);
  return (
    <div className="h-[calc(100dvh-3.5rem)] bg-background p-2 md:p-3">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <NovedadesPanelHeader tab={tab} onTab={setTab} />
        <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-5">
          <div className="min-h-0 overflow-y-auto border-border p-3 xl:col-span-3 xl:border-r">
            <NovedadesBoard tab={tab} expanded onPick={setSel} />
          </div>
          <div className="flex min-h-0 flex-col border-t border-border xl:col-span-2 xl:border-t-0">
            <NovedadesStage sel={sel} onClose={() => setSel(null)} />
          </div>
        </div>
      </div>
    </div>
  );
}
