import { PlanBaseSection } from "./PlanBaseSection";
import { AgentPacksSection } from "./AgentPacksSection";
import { AddOnsSection } from "./AddOnsSection";

// Vista por defecto de /planes: el pricing de la plataforma + pie. Identidad núcleo (blanco + ámbar).
export function PlanesPricing() {
  return (
    <div className="mx-auto max-w-5xl space-y-16">
      <PlanBaseSection />
      <AgentPacksSection />
      <AddOnsSection />
      <div>
        <div className="h-px w-full bg-neutral-200" />
        <div className="mt-4 flex items-center justify-between text-[11px] text-neutral-400">
          <span className="font-bold text-neutral-700">NÚCLEO<span className="text-amber-500">.</span></span>
          <span>© 2026 Raisen Agency · nucleoraisen.com</span>
        </div>
      </div>
    </div>
  );
}
