import { useI18n } from "@shared/i18n";
import { ECOSISTEMA_LABELS, type EcosistemaApp } from "@shared/ecosistema/ecosistema-apps";

// Un tile del panel (estilo Google Apps): ícono en contenedor redondo + nombre + tagline.
// Usa tokens semánticos => sigue el tema de la app. `live=false` => atenuado con badge "Pronto".
export function EcosistemaTile({ app }: { app: EcosistemaApp }) {
  const { locale } = useI18n();
  const Icon = app.icon;
  const inner = (
    <>
      <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-secondary">
        {app.img ? (
          <img src={app.img} alt="" className="h-9 w-9 object-contain" />
        ) : Icon ? (
          <Icon className="h-7 w-7 text-raisen-gold" />
        ) : null}
        {!app.live && (
          <span className="absolute -right-1 -top-1 rounded-full bg-muted px-1.5 py-[1px] text-[9px] font-semibold text-muted-foreground">
            {ECOSISTEMA_LABELS[locale].soon}
          </span>
        )}
      </span>
      <span className="text-xs font-semibold text-foreground">{app.name}</span>
      <span className="text-[10px] text-muted-foreground">{app.tagline[locale]}</span>
    </>
  );
  const cls = "flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center transition";
  return app.live ? (
    <a href={app.url} target="_blank" rel="noopener noreferrer" className={`${cls} hover:bg-muted`}>{inner}</a>
  ) : (
    <div className={`${cls} cursor-not-allowed opacity-50`} aria-disabled="true">{inner}</div>
  );
}
