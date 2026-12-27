import { useState } from "react";
import { BookMarked, LifeBuoy, Pin } from "lucide-react";
import { Outlet, useNavigate } from "@tanstack/react-router";
import { Sidebar } from "@shared/components/Sidebar";
import { MobileNav } from "@shared/components/MobileNav";
import { GpsIndicator } from "@shared/gps/GpsIndicator";
import { GpsResilience } from "@shared/gps/GpsResilience";
import { NotificationBell } from "@shared/notifications/NotificationBell";
import { EcosistemaButton } from "@shared/ecosistema/EcosistemaButton";
import { OwnerModeIndicator } from "@shared/components/OwnerModeIndicator";
import { SupportDrawer } from "@shared/support/SupportDrawer";
import { SupportDrawerCtx } from "@shared/support/support-drawer.context";
import { HelpDot } from "@shared/support/HelpDot";
import { useSupportStatus } from "@shared/support/useSupportStatus";
import { VideoPanelProvider } from "@shared/providers/VideoPanelProvider";
import { BibliaModal } from "@shared/biblia/BibliaModal";
import { MensajeDelDiaBanner } from "@shared/biblia/MensajeDelDiaBanner";
import { TrialBanner } from "@shared/components/TrialBanner";
import { useI18n } from "@shared/i18n";

// Semaforo del boton de soporte por PUNTO (bg-*): verde parpadea = respuesta sin ver · rojo = esperando · apagado = nada.
const SUP_DOT: Record<string, string> = {
  answered: "bg-green-500 animate-pulse", waiting: "bg-destructive", off: "",
};

export function AppLayout() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [support, setSupport] = useState(false);
  const [biblia, setBiblia] = useState(false);
  const { state: supState, refresh: supRefresh } = useSupportStatus();
  return (
    <VideoPanelProvider>
    <SupportDrawerCtx.Provider value={{ openDrawer: () => setSupport(true) }}>
    <div className="min-h-screen bg-background text-foreground">
      <GpsResilience />
      <Sidebar expanded={expanded} onClose={() => setExpanded(false)} onToggle={() => setExpanded((v) => !v)} />
      <div className={`flex min-h-screen flex-col transition-all duration-300 ${expanded ? "md:pl-60" : "md:pl-16"}`}>
        <header className="sticky top-0 z-30 flex items-start gap-2 border-b border-border bg-background px-3 py-2 md:px-4">
          <GpsIndicator />
          <div className="flex-1" />
          <button type="button" onClick={() => setBiblia(true)} title={t("bibliaOpen")}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-transparent text-foreground px-2.5 py-1.5 text-xs font-body font-semibold">
            <BookMarked className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t("bibliaOpen")}</span>
          </button>
          <button type="button" onClick={() => void navigate({ to: "/mis-novedades" })}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-transparent text-foreground px-2.5 py-1.5 text-xs font-body font-semibold">
            <Pin className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t("nvMyNews")}</span>
          </button>
          <div className="flex flex-col items-end">
            <button type="button" onClick={() => setSupport(true)}
              className="flex items-center gap-1.5 rounded-lg border border-border bg-transparent text-foreground px-2.5 py-1.5 text-xs font-body font-semibold">
              <HelpDot cls={SUP_DOT[supState] ?? ""} />
              <LifeBuoy className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{t("helpCenter")}</span>
            </button>
            <OwnerModeIndicator />
          </div>
          <EcosistemaButton />
          <NotificationBell />
        </header>
        <main className="min-w-0 flex-1 bg-card pb-20 md:pb-0"><TrialBanner /><Outlet /></main>
      </div>
      <MobileNav />
      {support && <SupportDrawer onClose={() => { setSupport(false); supRefresh(); }} />}
      {biblia && <BibliaModal onClose={() => setBiblia(false)} />}
      <MensajeDelDiaBanner />
    </div>
    </SupportDrawerCtx.Provider>
    </VideoPanelProvider>
  );
}
