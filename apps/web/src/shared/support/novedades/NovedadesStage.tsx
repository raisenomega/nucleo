import { PartyPopper } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { NovedadPortada } from "@shared/support/novedades/novedades.portadas";

// Centro de Novedades: renderiza la portada elegida (entre Sophia y el bento). Sin selección → estado
// vacío honesto. Fondo blanco. Cada portada del Widget Hub montará aquí su vista en rebanadas futuras.
export function NovedadesStage({ portada }: { portada: NovedadPortada | null }) {
  const { t } = useI18n();
  if (!portada) return (
    <div className="m-auto max-w-sm p-6 text-center">
      <PartyPopper className="mx-auto mb-3 h-8 w-8 text-accent" />
      <p className="text-sm text-muted-foreground">{t("nvStageEmpty")}</p>
    </div>
  );
  return <div className="min-h-0 flex-1 overflow-y-auto p-4"><h3 className="font-display text-lg font-bold text-foreground">{t(portada.labelKey)}</h3></div>;
}
