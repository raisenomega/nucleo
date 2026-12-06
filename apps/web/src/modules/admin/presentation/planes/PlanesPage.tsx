import { PlanBaseSection } from "./PlanBaseSection";
import { AgentPacksSection } from "./AgentPacksSection";
import { CapsSection } from "./CapsSection";

// Página de Planes — reproducción fiel de "Pricing & Plans 2026". Solo 3 secciones: Plan base,
// Agent Packs y Caps de uso por Agent Pack. Fondo blanco fijo (independiente del tema del tenant):
// parece la página del PDF insertada. Modelo de negocio de la plataforma.
export function PlanesPage() {
  return (
    <div className="min-h-screen bg-white px-5 py-8 text-neutral-900 md:px-10">
      <div className="mx-auto max-w-5xl space-y-16">
        <PlanBaseSection />
        <AgentPacksSection />
        <CapsSection />
        <div>
          <div className="h-px w-full bg-neutral-200" />
          <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-400">
            <span className="font-bold text-neutral-700">NÚCLEO<span className="text-amber-500">.</span></span>
            <span>© 2026 Raisen Agency · nucleoraisen.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}
