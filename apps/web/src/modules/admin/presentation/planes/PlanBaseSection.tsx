import { SectionHeader } from "./SectionHeader";
import { PlanCard } from "./PlanCard";
import { BuyButton } from "./BuyButton";
import { PLANS, SETUP } from "./planes.data";

// Sección 1 — Plan base (pág. 01). Tres planes + servicios de configuración + nota.
export function PlanBaseSection() {
  return (
    <section>
      <SectionHeader tag="01 · PLANES BASE" />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">PLATAFORMA</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">Plan base<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">Plataforma completa con usuarios ilimitados. Elige según tu etapa — cambias de plan cuando crezcas.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">{PLANS.map((p) => <PlanCard key={p.name} plan={p} />)}</div>
      <p className="mt-12 text-sm font-bold tracking-[0.15em] text-neutral-400">SERVICIOS DE CONFIGURACIÓN (PAGO ÚNICO)</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {SETUP.map((s) => (
          <div key={s.tag} className="rounded-xl bg-white p-5 ring-1 ring-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-neutral-400">{s.tag}</p>
                <p className="mt-1 text-sm font-medium text-neutral-800">{s.label}</p>
              </div>
              <p className="text-2xl font-bold text-neutral-900">${s.price}</p>
            </div>
            <BuyButton sku={s.sku} label="Comprar" />
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-3xl text-xs text-neutral-400"><span className="font-bold text-neutral-600">Usuarios ilimitados</span> en los tres planes. Facturación mensual sin contrato de permanencia. Impuestos aplicables según jurisdicción.</p>
    </section>
  );
}
