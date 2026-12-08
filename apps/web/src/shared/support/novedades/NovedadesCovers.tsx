import { useI18n } from "@shared/i18n";
import type { NovedadPortada } from "@shared/support/novedades/novedades.portadas";

// Columna derecha de Novedades: bento de "portadas en vivo" (estilo widgets de Windows). Clic en una →
// se renderiza en el centro. Colapsable (w-0 cerrada). Vacío por ahora → placeholder. Fondo blanco.
export function NovedadesCovers({ open, portadas, selected, onPick }: {
  open: boolean; portadas: readonly NovedadPortada[]; selected: string | null; onPick: (key: string) => void;
}) {
  const { t } = useI18n();
  return (
    <aside className={`flex shrink-0 flex-col overflow-y-auto border-l border-border bg-card transition-all duration-200 ${open ? "w-80" : "w-0"}`}>
      {open && <div className="flex flex-col gap-3 p-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{t("nvPortadas")}</p>
        {portadas.length === 0
          ? <p className="text-xs text-muted-foreground">{t("nvEmpty")}</p>
          : <div className="grid grid-cols-2 gap-2">
              {portadas.map((p) => (
                <button key={p.key} type="button" onClick={() => onPick(p.key)}
                  className={`flex aspect-square flex-col justify-end rounded-xl border p-2 text-left text-xs font-semibold transition-colors ${selected === p.key ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:bg-secondary"}`}>
                  {t(p.labelKey)}
                </button>
              ))}
            </div>}
      </div>}
    </aside>
  );
}
