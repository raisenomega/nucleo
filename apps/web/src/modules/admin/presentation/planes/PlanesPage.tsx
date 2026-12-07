import { useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
import { PlanesMenu } from "./PlanesMenu";
import { PlanesPricing } from "./PlanesPricing";
import { PlanesSection } from "./PlanesSection";
import { PlanesDrawer } from "./PlanesDrawer";
import type { PlanesSectionKey } from "./planes-menu.data";

// Página de Planes y precios. Shell de drawers (estilo /agentes): menú izq de cuenta/facturación del
// responsable + barra der plegable (en blanco). Fondo blanco, identidad núcleo. El menú cambia la
// sección central: "planes" = pricing (default); el resto = secciones del responsable (esqueleto).
export function PlanesPage() {
  const [menuOpen, setMenuOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [section, setSection] = useState<PlanesSectionKey>("planes");
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden bg-white text-neutral-900">
      <PlanesMenu open={menuOpen} active={section} onPick={setSection} />
      <div className="min-w-0 flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-white px-4 py-3">
          <button type="button" onClick={() => setMenuOpen((v) => !v)} title="Menú" className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelLeft className="h-5 w-5" /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-bold">Planes y precios</h1>
          <button type="button" onClick={() => setPanelOpen((v) => !v)} title="Panel" className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelRight className="h-5 w-5" /></button>
        </header>
        <div className="px-5 py-8 md:px-10">
          {section === "planes" ? <PlanesPricing /> : <PlanesSection section={section} />}
        </div>
      </div>
      <PlanesDrawer open={panelOpen} side="right" />
    </div>
  );
}
