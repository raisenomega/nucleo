import { Check } from "lucide-react";
import type { PricingTierRow } from "@raisen-marketing/data/pricing.types";
import type { Lang } from "@raisen-marketing/data/copy";

import { periodLabel } from "@raisen-marketing/data/billing-period";
// CTA "Activar Plan" → /registro?plan=<plan_base> (funnel trial-led R1: el alta crea el tenant trial con el
// techo del plan elegido; el cobro va luego desde /planes). Plan inválido/ausente → /registro (default Starter).
const PLANS = new Set(["plan_starter", "plan_pro", "plan_enterprise"]);
const activar = (planBase?: string | null) => {
  const q = planBase && PLANS.has(planBase) ? `?plan=${planBase}` : "";
  window.location.assign(`/registro${q}`);
};

// Réplica del PricingTierCard de OMEGA: badge Recomendado, nombre, tagline, precio dorado + moneda/período,
// features con Check. CTA (label+href editables) → scroll al ancla. Dorado = token primary (tema .rm-root).
export function PricingTierCard({ tier, lang, recommendedLabel }: { tier: PricingTierRow; lang: Lang; recommendedLabel: string }) {
  const es = lang === "es";
  const features = es ? tier.featuresEs : tier.featuresEn;
  const period = periodLabel(tier.billingPeriod, lang);
  return (
    <div className={`relative flex flex-col rounded-xl border p-6 transition-all duration-300 ${tier.isRecommended ? "border-primary/40 bg-card shadow-lg shadow-primary/10" : "border-border bg-card hover:border-primary/20"}`}>
      {tier.isRecommended && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-primary-foreground">{recommendedLabel}</span>}
      <h3 className="mt-2 font-display text-xl font-bold text-foreground">{es ? tier.nameEs : tier.nameEn}</h3>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{es ? tier.taglineEs : tier.taglineEn}</p>
      <p className="mt-4 font-display text-foreground">
        <span className="text-3xl font-bold text-primary">${tier.price.toLocaleString()}</span>
        <span className="ml-1 text-sm font-normal text-muted-foreground">{tier.currency}{period}</span>
      </p>
      <ul className="mt-6 flex-1 space-y-3">
        {features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-foreground"><Check size={16} className="mt-0.5 shrink-0 text-primary" />{f}</li>)}
      </ul>
      <button type="button" onClick={() => activar(tier.planBase)} className="mt-6 w-full rounded-lg bg-primary py-3 text-center text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02]">{es ? "Activar Plan" : "Activate Plan"}</button>
    </div>
  );
}
