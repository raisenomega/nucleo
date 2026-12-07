import { useState } from "react";
import { PanelLeft, PanelRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { PlanBaseSection } from "./PlanBaseSection";
import { AgentPacksSection } from "./AgentPacksSection";
import { CapsSection } from "./CapsSection";
import { PlanesDrawer } from "./PlanesDrawer";

// Página de Planes y precios. Shell de drawers igual que /agentes: barra izq + der plegables (PanelLeft/
// PanelRight, transición). Ambas EN BLANCO por ahora — el dueño define su contenido después. Fondo blanco.
export function PlanesPage() {
  const [menuOpen, setMenuOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] overflow-hidden bg-white text-neutral-900">
      <PlanesDrawer open={menuOpen} side="left" />
      <div className="min-w-0 flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b bg-white px-4 py-3">
          <button type="button" onClick={() => setMenuOpen((v) => !v)} title="Menú" className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelLeft className="h-5 w-5" /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-bold">Planes y precios</h1>
          <button type="button" onClick={() => setPanelOpen((v) => !v)} title="Panel" className="rounded p-1 text-neutral-500 hover:bg-neutral-100"><PanelRight className="h-5 w-5" /></button>
        </header>
        <div className="px-5 py-8 md:px-10">
          <div className="mx-auto max-w-5xl space-y-16">
            <PlanBaseSection />
            <AgentPacksSection />
            <CapsSection />
            <Link to="/equipo-de-agentes" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-neutral-900 px-6 py-5">
              <div>
                <p className="text-base font-bold text-white">Quiero contratar Agentes individuales</p>
                <p className="mt-0.5 text-sm text-neutral-300">Contrata agentes uno por uno, sin pack.</p>
              </div>
              <span className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-white">Ver catálogo</span>
            </Link>
            <div>
              <div className="h-px w-full bg-neutral-200" />
              <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-400">
                <span className="font-bold text-neutral-700">NÚCLEO<span className="text-amber-500">.</span></span>
                <span>© 2026 Raisen Agency · nucleoraisen.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PlanesDrawer open={panelOpen} side="right" />
    </div>
  );
}
