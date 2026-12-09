import { useState } from "react";
import { X } from "lucide-react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { NovedadesPanelHeader, type NovedadesView } from "@shared/support/novedades/NovedadesPanelHeader";
import { NovedadesBoard } from "@shared/support/novedades/NovedadesBoard";
import { NovedadesStage } from "@shared/support/novedades/NovedadesStage";
import { MisPineadas } from "@shared/support/novedades/widgets/MisPineadas";

// Novedades (página única): chips Home/Mis Novedades/Descubrir cambian la IZQUIERDA (Home = tablero
// launchpad · Mis Novedades = fijadas con [x] · Descubrir = por venir). La DERECHA solo renderiza la
// portada elegida. Sin Sophia. [x] arriba-der cierra toda la página.
export function MisNovedadesPage() {
  const { t } = useI18n();
  const router = useRouter();
  const navigate = useNavigate();
  const [view, setView] = useState<NovedadesView>("home");
  const [sel, setSel] = useState<string | null>(null);
  const close = () => { if (window.history.length > 1) router.history.back(); else void navigate({ to: "/" }); };
  return (
    <div className="h-[calc(100dvh-3.5rem)] bg-background p-2 md:p-3">
      <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <button type="button" onClick={close} title={t("nvCerrar")} aria-label={t("nvCerrar")}
          className="absolute right-3 top-3 z-20 rounded-lg border border-border bg-card p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
        <NovedadesPanelHeader view={view} onView={setView} />
        <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-5">
          <div className="min-h-0 overflow-y-auto border-border p-3 xl:col-span-3 xl:border-r">
            {view === "home" && <NovedadesBoard onPick={setSel} />}
            {view === "pins" && <MisPineadas onPick={setSel} />}
            {view === "descubrir" && <p className="m-auto max-w-xs p-6 text-center text-sm text-muted-foreground">{t("nvSoon")}</p>}
          </div>
          <div className="flex min-h-0 flex-col border-t border-border xl:col-span-2 xl:border-t-0">
            <NovedadesStage sel={sel} onClose={() => setSel(null)} />
          </div>
        </div>
      </div>
    </div>
  );
}
