import { ClimaWidget } from "@shared/support/novedades/widgets/ClimaWidget";
import { NoticiasWidget } from "@shared/support/novedades/widgets/NoticiasWidget";
import { CategoriasCarrusel } from "@shared/support/novedades/widgets/CategoriasCarrusel";
import { PeriodicosGrid } from "@shared/support/novedades/widgets/PeriodicosGrid";
import { DestacadosSlot } from "@shared/support/novedades/widgets/DestacadosSlot";

// Tablero (launchpad) siempre visible: Clima + prensa local + DESTACADOS · Noticias (carrusel) + categorías.
// Los fijados ya no viven aquí (van a "Mis Novedades"). Clic en cualquier portada → se abre a la derecha.
export function NovedadesBoard({ onPick }: { onPick: (key: string) => void }) {
  return (
    <div className="grid min-h-full grid-cols-3 gap-3">
      <div className="flex flex-col gap-3">
        <ClimaWidget onOpen={() => onPick("clima")} pinKey="clima" />
        <PeriodicosGrid onPick={onPick} />
        <DestacadosSlot />
      </div>
      <div className="col-span-2 space-y-3">
        <NoticiasWidget onOpen={onPick} />
        <CategoriasCarrusel onPick={onPick} />
      </div>
    </div>
  );
}
