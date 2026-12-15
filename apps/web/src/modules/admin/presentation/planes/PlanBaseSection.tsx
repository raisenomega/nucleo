import { useI18n } from "@shared/i18n";
import { SectionHeader } from "./SectionHeader";
import { PlanCard } from "./PlanCard";
import { BuyButton } from "./BuyButton";
import { SETUP } from "./planes.data";
import { PLANES_COPY } from "./planes.copy";
import { useBasePlans } from "./planes.base";

// Sección 1 — Plan base. Los 3 planes salen de la landing oficial (fuente única, useBasePlans).
// Servicios de setup (pago único) + notas, bilingüe. Visual sin cambios.
export function PlanBaseSection() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const es = locale === "es";
  const plans = useBasePlans();
  return (
    <section>
      <SectionHeader tag={c.baseTag} />
      <p className="mt-8 text-xs font-bold tracking-[0.2em] text-neutral-400">{c.basePlatform}</p>
      <h2 className="mt-2 text-3xl font-bold md:text-4xl">{c.baseTitle}<span className="text-amber-500">.</span></h2>
      <p className="mt-2 max-w-2xl text-sm text-neutral-500 md:text-base">{c.baseDesc}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">{plans.map((p) => <PlanCard key={p.sku} plan={p} />)}</div>
      <p className="mt-12 text-sm font-bold tracking-[0.15em] text-neutral-400">{c.setupHdr}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {SETUP.map((s) => (
          <div key={s.tag} className="rounded-xl bg-white p-5 ring-1 ring-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-neutral-400">{s.tag}</p>
                <p className="mt-1 text-sm font-medium text-neutral-800">{es ? s.labelEs : s.labelEn}</p>
              </div>
              <p className="text-2xl font-bold text-neutral-900">${s.price}</p>
            </div>
            <BuyButton sku={s.sku} label={c.buyOne} />
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-3xl text-xs text-neutral-400">{c.baseNote}</p>
    </section>
  );
}
