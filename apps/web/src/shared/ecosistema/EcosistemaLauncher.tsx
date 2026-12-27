import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { NineDotsIcon } from "@shared/ecosistema/NineDotsIcon";
import { ECOSISTEMA_APPS, ECOSISTEMA_LABELS } from "@shared/ecosistema/ecosistema-apps";

// Modal grid del lanzador del ecosistema. Las apps "Próximamente" se ven pero no navegan.
export function EcosistemaLauncher({ onClose }: { onClose: () => void }) {
  const { locale } = useI18n();
  const L = ECOSISTEMA_LABELS[locale];
  const card = "flex flex-col items-center gap-2 rounded-2xl border border-border bg-background p-4 text-center transition";
  return (
    <CenteredModal title={L.title} icon={<NineDotsIcon className="h-4 w-4 text-primary" />} onClose={onClose} closeLabel={L.close}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ECOSISTEMA_APPS.map((app) => {
          const Icon = app.icon;
          const body = (
            <>
              <span className="relative">
                <Icon className="h-8 w-8 text-primary" />
                {!app.live && (
                  <span className="absolute -right-2 -top-2 rounded-full border border-border bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                    {L.soon}
                  </span>
                )}
              </span>
              <span className="text-sm font-semibold text-foreground">{app.name}</span>
              <span className="text-xs text-muted-foreground">{app.tagline[locale]}</span>
            </>
          );
          return app.live ? (
            <a key={app.id} href={app.url} target="_blank" rel="noopener noreferrer" className={`${card} hover:bg-secondary`}>
              {body}
            </a>
          ) : (
            <div key={app.id} className={`${card} cursor-not-allowed opacity-60`} aria-disabled="true">
              {body}
            </div>
          );
        })}
      </div>
    </CenteredModal>
  );
}
