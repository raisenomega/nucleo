import { useI18n } from "@shared/i18n";
import { ECOSISTEMA_APPS, ECOSISTEMA_LABELS } from "@shared/ecosistema/ecosistema-apps";
import { EcosistemaTile } from "@shared/ecosistema/EcosistemaTile";

// Panel del ecosistema estilo Google Apps (ref A1): dropdown OSCURO anclado arriba-derecha bajo el ícono.
// Header = identidad RAISEN.dev (pill + wordmark blanco/dorado); cuerpo = grid de apps. Cierra por clic afuera.
export function EcosistemaLauncher() {
  const { locale } = useI18n();
  const L = ECOSISTEMA_LABELS[locale];
  return (
    <div className="absolute right-0 top-full z-50 mt-2 w-[21rem] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-3xl border border-white/10 bg-raisen-ink shadow-2xl">
      <div className="flex flex-col items-center gap-1 px-5 pb-3 pt-5 text-center">
        <span className="rounded-full border border-raisen-gold/40 px-3 py-0.5 text-[10px] font-semibold tracking-[0.2em] text-raisen-gold">
          {L.pill}
        </span>
        <span className="font-display text-2xl font-bold tracking-tight text-white">
          RAISEN<span className="text-raisen-gold">.dev</span>
        </span>
        <span className="text-[11px] text-white/50">{L.subtitle}</span>
      </div>
      <div className="grid grid-cols-3 gap-1 p-3 pt-1">
        {ECOSISTEMA_APPS.map((app) => <EcosistemaTile key={app.id} app={app} />)}
      </div>
    </div>
  );
}
