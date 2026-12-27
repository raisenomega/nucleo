import { useI18n } from "@shared/i18n";
import { ECOSISTEMA_APPS, ECOSISTEMA_LABELS } from "@shared/ecosistema/ecosistema-apps";
import { EcosistemaTile } from "@shared/ecosistema/EcosistemaTile";

// Panel del ecosistema estilo Google Apps (ref A1): dropdown anclado arriba-derecha bajo el ícono.
// Sigue el tema de la app (claro/oscuro) via tokens semánticos. Header = una sola línea "Ecosistema".
export function EcosistemaLauncher() {
  const { locale } = useI18n();
  return (
    <div className="absolute right-0 top-full z-50 mt-2 w-[21rem] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-3xl border border-border bg-card text-foreground shadow-2xl">
      <div className="px-5 pb-1 pt-4">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {ECOSISTEMA_LABELS[locale].title}
        </span>
        <span className="font-display text-xl font-bold tracking-tight text-foreground">
          RAISEN<span className="text-raisen-gold">.dev</span>
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1 p-3 pt-1">
        {ECOSISTEMA_APPS.map((app) => <EcosistemaTile key={app.id} app={app} />)}
      </div>
    </div>
  );
}
