import { Maximize2, Minimize2, PanelRightClose, PanelRightOpen } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";

// Columna derecha "portadas en vivo" (widgets de Windows). El toggle superior la abre/cierra (intacto).
// El botón fijo inferior "Ver más" la EXPANDE hacia el centro (el centro se encoge) mostrando más widgets.
export function NovedadesCovers({ open, expanded, onToggle, onToggleExpand, onPick }: {
  open: boolean; expanded: boolean; onToggle: () => void; onToggleExpand: () => void; onPick: (key: string) => void;
}) {
  const { t } = useI18n();
  if (!open) return (
    <aside className="flex shrink-0 flex-col items-center border-l border-border bg-card px-1 py-3">
      <button type="button" onClick={onToggle} title={t("nvVerMas")} className="flex flex-col items-center gap-2 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground">
        <PanelRightOpen className="h-5 w-5" />
        <span className="text-xs font-semibold [writing-mode:vertical-rl]">{t("nvVerMas")}</span>
      </button>
    </aside>
  );
  return (
    <aside className={`flex shrink-0 flex-col border-l border-border bg-card ${expanded ? "flex-1" : "w-80"}`}>
      <div className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{t("nvPortadas")}</p>
        <button type="button" onClick={onToggle} title={t("nvVerMenos")} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><PanelRightClose className="h-5 w-5" /></button>
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto p-3 ${expanded ? "grid grid-cols-2 gap-3 lg:grid-cols-3" : "flex flex-col gap-3"}`}>
        <ClimaWidget onOpen={() => onPick("clima")} />
        {expanded && Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex aspect-square items-center justify-center rounded-2xl border border-dashed border-border text-xs text-muted-foreground">{t("nvSoon")}</div>
        ))}
      </div>
      <button type="button" onClick={onToggleExpand} className="flex shrink-0 items-center justify-center gap-1.5 border-t border-border py-2.5 text-sm font-semibold text-primary hover:bg-secondary">
        {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}{t(expanded ? "nvVerMenos" : "nvVerMas")}
      </button>
    </aside>
  );
}
