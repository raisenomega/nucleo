import { useI18n } from "@shared/i18n";
import { useMarketingPricing } from "@raisen-marketing/hooks/useMarketingPricing";
import { PRICING_TIERS_FALLBACK } from "@raisen-marketing/data/pricing-tiers";
import { usePlatformPlans } from "./use-platform-plans";

// Fuente ÚNICA de los planes base de /planes: copy/features de la landing (marketing_pricing_tiers,
// editable en /web/precios) resueltos al locale; el sku usa plan_base EXPLÍCITO (índice = fallback legacy).
// El PRECIO es el monto REAL del cobro (platform_plans vía usePlatformPlans); marketing es solo fallback.
export type BasePlan = { sku: string; name: string; tagline: string; price: number; features: string[]; recommended: boolean };
const SKUS = ["plan_starter", "plan_pro", "plan_enterprise"];

export function useBasePlans(): BasePlan[] {
  const { locale } = useI18n();
  const es = locale === "es";
  const { tiers } = useMarketingPricing();
  const amounts = usePlatformPlans();
  const items = tiers && tiers.length ? tiers : PRICING_TIERS_FALLBACK;
  return items.map((t, i) => {
    const sku = t.planBase ?? SKUS[i] ?? "";
    return {
      sku,
      name: es ? t.nameEs : t.nameEn,
      tagline: es ? t.taglineEs : t.taglineEn,
      price: amounts[sku] ?? t.price,
      features: es ? t.featuresEs : t.featuresEn,
      recommended: t.isRecommended,
    };
  });
}
