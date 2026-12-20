import { useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CheckoutSuccessBanner } from "./CheckoutSuccessBanner";
import { useCheckoutActivation } from "./useCheckoutActivation.hook";
import { PlanesMenu } from "./PlanesMenu";
import { PlanesContent } from "./PlanesContent";
import { PlanesDrawer } from "./PlanesDrawer";
import { PLANES_COPY } from "./planes.copy";
import type { PlanesSectionKey } from "./planes-menu.data";

// Página de Planes y precios. Shell de drawers (estilo /agentes): menú izq de cuenta/facturación del
// responsable + barra der plegable (en blanco). Fondo blanco, identidad núcleo. El menú cambia la
// sección central: "planes" = pricing (default); el resto = secciones del responsable (esqueleto).
export function PlanesPage() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  useCheckoutActivation();
  const [menuOpen, setMenuOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  // Al volver del redirect de Stripe (Otro método), restaura la sección "pago" (el estado React se perdería).
  const [section, setSection] = useState<PlanesSectionKey>(() =>
    new URLSearchParams(window.location.search).get("setup_intent") ? "pago" : "planes");
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden bg-white text-neutral-900">
      <PlanesMenu open={menuOpen} active={section} onPick={setSection} />
      <div className="min-w-0 flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-white px-4 py-3">
          <button type="button" onClick={() => setMenuOpen((v) => !v)} title={c.menu} className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelLeft className="h-5 w-5" /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-bold">{c.pageTitle}</h1>
          <button type="button" onClick={() => setPanelOpen((v) => !v)} title={c.panel} className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelRight className="h-5 w-5" /></button>
        </header>
        <div className="px-5 py-8 md:px-10">
          <CheckoutSuccessBanner />
          <PlanesContent section={section} />
        </div>
      </div>
      <PlanesDrawer open={panelOpen} side="right" />
    </div>
  );
}
