import { useState } from "react";
import { PanelLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SophiaPanel } from "@shared/support/novedades/SophiaPanel";
import { NovedadesStage } from "@shared/support/novedades/NovedadesStage";
import { NovedadesCovers } from "@shared/support/novedades/NovedadesCovers";

// Novedades: layer de 3 columnas, todo fondo blanco. Izq = Sophia fija (chat) colapsable · centro =
// render puro de la portada elegida · der = portadas en vivo (estilo widgets de Windows) con su propio
// "Ver más" que la abre/cierra. Puerta de entrada del Widget Hub. Modal flotante sin tapar header/footer.
export function NovedadesPage() {
  const { t } = useI18n();
  const [left, setLeft] = useState(true);   // Sophia visible
  const [right, setRight] = useState(true); // portadas en vivo visibles
  const [expanded, setExpanded] = useState(false); // "Ver más": portadas crece hacia el centro
  const [sel, setSel] = useState<string | null>(null); // portada renderizada en el centro
  return (
    <div className="h-[calc(100dvh-3.5rem)] bg-background p-2 md:p-3">
      <div className="flex h-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <SophiaPanel open={left} />
        <div className={`flex min-w-0 flex-col bg-card ${expanded ? "w-80 shrink-0" : "flex-1"}`}>
          <div className="flex shrink-0 items-center border-b border-border px-3 py-3">
            <button type="button" onClick={() => setLeft((v) => !v)} title={t("nvToggleSophia")} className="rounded p-1 text-muted-foreground hover:bg-secondary"><PanelLeft className="h-5 w-5" /></button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col"><NovedadesStage sel={sel} onClose={() => setSel(null)} /></div>
        </div>
        <NovedadesCovers open={right} expanded={expanded} onToggle={() => { setRight((v) => !v); setExpanded(false); }} onToggleExpand={() => setExpanded((v) => !v)} onPick={setSel} />
      </div>
    </div>
  );
}
