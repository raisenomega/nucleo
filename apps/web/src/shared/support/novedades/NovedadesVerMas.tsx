import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Panel "Ver más": al abrirlo el centro colapsa al ancho de Sophia y este panel crece con más opciones.
// Por ahora un bento placeholder (grilla) para ver el comportamiento; se llenará en rebanadas futuras.
export function NovedadesVerMas({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-0 flex-1 flex-col border-l border-border bg-card">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
        <h3 className="font-display text-base font-bold text-foreground">{t("nvMasOpciones")}</h3>
        <button type="button" onClick={onClose} title={t("nvVerMenos")} className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex aspect-video items-center justify-center rounded-xl border border-border bg-secondary text-xs text-muted-foreground">{t("nvEmpty")}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
