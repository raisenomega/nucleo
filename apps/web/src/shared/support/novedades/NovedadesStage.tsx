import { PartyPopper } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { NovedadPortada } from "@shared/support/novedades/novedades.portadas";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";

// Centro de Novedades: render de la portada elegida + botón "Ver más". Sin selección → estado vacío.
export function NovedadesStage({ portada, onVerMas }: { portada: NovedadPortada | null; onVerMas: () => void }) {
  const { t } = useI18n();
  if (!portada) return (
    <div className="m-auto max-w-sm p-6 text-center">
      <PartyPopper className="mx-auto mb-3 h-8 w-8 text-accent" />
      <p className="text-sm text-muted-foreground">{t("nvStageEmpty")}</p>
    </div>
  );
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      {portada.key === "clima"
        ? <ClimaWidget />
        : <h3 className="font-display text-lg font-bold text-foreground">{t(portada.labelKey)}</h3>}
      <button type="button" onClick={onVerMas} className="mt-4 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary">{t("nvVerMas")}</button>
    </div>
  );
}
