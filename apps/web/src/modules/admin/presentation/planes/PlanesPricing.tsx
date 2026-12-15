import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { PlanBaseSection } from "./PlanBaseSection";
import { AgentPacksSection } from "./AgentPacksSection";
import { AddOnsSection } from "./AddOnsSection";
import { CapsSection } from "./CapsSection";
import { PLANES_COPY } from "./planes.copy";

// Vista por defecto de /planes: el pricing de la plataforma (3 secciones) + barra al catálogo + pie.
// Es el modelo de negocio que ve el tenant; identidad núcleo (blanco + ámbar). Bilingüe.
export function PlanesPricing() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  return (
    <div className="mx-auto max-w-5xl space-y-16">
      <PlanBaseSection />
      <AgentPacksSection />
      <AddOnsSection />
      <CapsSection />
      <Link to="/equipo-de-agentes" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-neutral-900 px-6 py-5">
        <div>
          <p className="text-base font-bold text-white">{c.ctaTitle}</p>
          <p className="mt-0.5 text-sm text-neutral-300">{c.ctaDesc}</p>
        </div>
        <span className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-white">{c.ctaBtn}</span>
      </Link>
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
