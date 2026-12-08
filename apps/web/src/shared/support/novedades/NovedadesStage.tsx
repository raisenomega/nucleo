import { PartyPopper } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";

// Centro de Novedades: área de render puro. Sin selección → estado vacío. Clic en una portada
// (panel derecho) → se renderiza su detalle aquí. Hoy: Clima (pronóstico completo llega luego).
export function NovedadesStage({ sel }: { sel: string | null }) {
  const { t } = useI18n();
  if (sel === "clima") return (
    <div className="min-h-0 flex-1 overflow-y-auto p-6">
      <div className="mx-auto max-w-md"><ClimaWidget /></div>
      <p className="mt-6 text-center text-sm text-muted-foreground">{t("nvPronosticoSoon")}</p>
    </div>
  );
  return (
    <div className="m-auto max-w-sm p-6 text-center">
      <PartyPopper className="mx-auto mb-3 h-8 w-8 text-accent" />
      <p className="text-sm text-muted-foreground">{t("nvStageEmpty")}</p>
    </div>
  );
}
