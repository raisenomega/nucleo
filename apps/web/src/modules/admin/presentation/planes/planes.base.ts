import { useI18n } from "@shared/i18n";
import { useMarketingPricing } from "@raisen-marketing/hooks/useMarketingPricing";
import { PRICING_TIERS_FALLBACK } from "@raisen-marketing/data/pricing-tiers";

// Fuente ÚNICA de los planes base de /planes: salen de la landing oficial (marketing_pricing_tiers,
// editable en /web/precios) resueltos al locale activo. El sku de suscripción se mapea por orden
// (0→starter, 1→pro, 2→enterprise); FF-9 lo formaliza. Fallback al seed si la DB no respondió.
export type BasePlan = { sku: string; name: string; tagline: string; price: number; features: string[]; recommended: boolean };
const SKUS = ["plan_starter", "plan_pro", "plan_enterprise"];

export function useBasePlans(): BasePlan[] {
  const { locale } = useI18n();
  const es = locale === "es";
  const { tiers } = useMarketingPricing();
  const items = tiers && tiers.length ? tiers : PRICING_TIERS_FALLBACK;
  return items.map((t, i) => ({
    sku: SKUS[i] ?? "",
    name: es ? t.nameEs : t.nameEn,
    tagline: es ? t.taglineEs : t.taglineEn,
    price: t.price,
    features: es ? t.featuresEs : t.featuresEn,
    recommended: t.isRecommended,
  }));
}
