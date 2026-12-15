import { Check, Star } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { BuyButton } from "./BuyButton";
import { PLANES_COPY } from "./planes.copy";
import type { BasePlan } from "./planes.base";

// Card de un plan base. Contenido (nombre, tagline, features/checks, precio, recomendado) desde la landing
// oficial vía useBasePlans; el sku del checkout viaja en el plan. Visual sin cambios.
export function PlanCard({ plan }: { plan: BasePlan }) {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const rec = plan.recommended;
  return (
    <div className={`relative flex flex-col rounded-2xl bg-white p-6 ${rec ? "ring-2 ring-amber-500" : "ring-1 ring-neutral-200"}`}>
      {rec && (
        <div className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold tracking-wide text-white">
          <Star className="h-3 w-3" /> {c.recommended}
        </div>
      )}
      <h3 className="text-xl font-bold text-neutral-900">{plan.name}</h3>
      <p className="mt-1 text-sm text-neutral-500">{plan.tagline}</p>
      <div className="mt-4 flex items-start">
        <span className="mt-1 text-lg font-bold text-neutral-900">$</span>
        <span className="text-5xl font-bold tracking-tight text-neutral-900">{plan.price}</span>
        <span className="mt-6 ml-1 text-sm text-neutral-500">{c.perMonth}</span>
      </div>
      <div className="mt-6 h-px w-full bg-neutral-100" />
      <ul className="mt-5 space-y-3">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2 text-sm text-neutral-700">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /> {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto"><BuyButton sku={plan.sku} label={c.buyPlan} /></div>
    </div>
  );
}
