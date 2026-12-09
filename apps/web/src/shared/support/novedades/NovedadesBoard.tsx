import { useI18n } from "@shared/i18n";
import type { NovedadesTab } from "@shared/support/novedades/NovedadesPanelHeader";
import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";
import { NoticiasWidget } from "@shared/support/novedades/widgets/NoticiasWidget";
import { CategoriasCarrusel } from "@shared/support/novedades/widgets/CategoriasCarrusel";
import { PeriodicosGrid } from "@shared/support/novedades/widgets/PeriodicosGrid";
import { PinsStrip } from "@shared/support/novedades/widgets/PinsStrip";

// Tablero de portadas. "Pinear" (expandido): Clima + prensa local debajo · Noticias (carrusel) + categorías.
// "Descubrir" = catálogo de widgets por venir. Crece scrolleable según haya más variedad disponible.
export function NovedadesBoard({ tab, expanded, onPick }: {
  tab: NovedadesTab; expanded: boolean; onPick: (key: string) => void;
}) {
  const { t } = useI18n();
  const tile = "flex items-center justify-center rounded-2xl border border-dashed border-border text-xs text-muted-foreground";
  if (tab === "descubrir") return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (<div key={i} className={`aspect-square ${tile}`}>{t("nvSoon")}</div>))}
    </div>
  );
  if (!expanded) return <ClimaWidget onOpen={() => onPick("clima")} pinKey="clima" />;
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="space-y-3">
        <ClimaWidget onOpen={() => onPick("clima")} pinKey="clima" />
        <PeriodicosGrid onPick={onPick} />
        <PinsStrip onPick={onPick} />
      </div>
      <div className="col-span-2 space-y-3">
        <NoticiasWidget onOpen={onPick} />
        <CategoriasCarrusel onPick={onPick} />
      </div>
    </div>
  );
}
