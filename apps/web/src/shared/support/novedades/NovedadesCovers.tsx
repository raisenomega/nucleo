import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";

// Columna derecha: "portadas en vivo" estilo widgets de Windows. Siempre presente; su botón "Ver más"
// la abre/cierra. Clic en una tarjeta → se renderiza en el centro. Hoy: Clima (más portadas luego).
export function NovedadesCovers({ open, onToggle, onPick }: {
  open: boolean; onToggle: () => void; onPick: (key: string) => void;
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
    <aside className="flex w-80 shrink-0 flex-col overflow-y-auto border-l border-border bg-card">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2">
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{t("nvPortadas")}</p>
        <button type="button" onClick={onToggle} title={t("nvVerMenos")} className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"><PanelRightClose className="h-5 w-5" /></button>
      </div>
      <div className="flex flex-col gap-3 p-3">
        <ClimaWidget onOpen={() => onPick("clima")} />
      </div>
    </aside>
  );
}
