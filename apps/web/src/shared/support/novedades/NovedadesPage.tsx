import { useMemo, useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SophiaPanel } from "@shared/support/novedades/SophiaPanel";
import { NovedadesStage } from "@shared/support/novedades/NovedadesStage";
import { NovedadesVerMas } from "@shared/support/novedades/NovedadesVerMas";
import { NovedadesCovers } from "@shared/support/novedades/NovedadesCovers";
import { NOVEDAD_PORTADAS } from "@shared/support/novedades/novedades.portadas";

// Novedades: layer de 3 columnas, todo fondo blanco. Izq = Sophia fija (chat) colapsable · centro =
// render de la portada · der = bento de portadas en vivo colapsable. Puerta de entrada del Widget Hub.
export function NovedadesPage() {
  const { t } = useI18n();
  const [left, setLeft] = useState(true);   // Sophia visible
  const [right, setRight] = useState(true); // bento de portadas visible
  const [expanded, setExpanded] = useState(false); // "Ver más": centro colapsa y crece el panel
  const [sel, setSel] = useState<string | null>("clima");
  const portada = useMemo(() => NOVEDAD_PORTADAS.find((p) => p.key === sel) ?? null, [sel]);
  const btn = "rounded p-1 text-muted-foreground hover:bg-secondary";
  return (
    // Modal flotante: deja ver el header arriba y un margen abajo (fondo de página alrededor), sin taparlos.
    <div className="h-[calc(100dvh-3.5rem)] bg-background p-2 md:p-3">
      <div className="flex h-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <SophiaPanel open={left} />
        <div className="flex min-w-0 flex-1 flex-col bg-card">
          <div className="flex shrink-0 items-center border-b border-border px-3 py-3">
            <button type="button" onClick={() => setLeft((v) => !v)} title={t("nvToggleSophia")} className={btn}><PanelLeft className="h-5 w-5" /></button>
            <div className="flex-1" />
            <button type="button" onClick={() => setRight((v) => !v)} title={t("nvTogglePortadas")} className={btn}><PanelRight className="h-5 w-5" /></button>
          </div>
          <div className="flex min-h-0 flex-1">
            <div className={`flex min-h-0 flex-col ${expanded ? "w-80 shrink-0 border-r border-border" : "flex-1"}`}>
              <NovedadesStage portada={portada} onVerMas={() => setExpanded(true)} />
            </div>
            {expanded && <NovedadesVerMas onClose={() => setExpanded(false)} />}
          </div>
        </div>
        <NovedadesCovers open={right} portadas={NOVEDAD_PORTADAS} selected={sel} onPick={setSel} />
      </div>
    </div>
  );
}
