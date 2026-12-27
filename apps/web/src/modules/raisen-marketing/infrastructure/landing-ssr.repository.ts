import { getSections } from "@raisen-marketing/infrastructure/marketing-sections.repository";
import { getMarketingHero } from "@raisen-marketing/infrastructure/marketing-hero.repository";
import { getFeaturesConfig, getFeatures } from "@raisen-marketing/infrastructure/marketing-features.repository";
import { getProcessConfig, getProcessSteps } from "@raisen-marketing/infrastructure/marketing-process.repository";
import { getSolutionsConfig, getSolutions } from "@raisen-marketing/infrastructure/marketing-solutions.repository";
import { getPricingConfig, getPricingTiers } from "@raisen-marketing/infrastructure/marketing-pricing.repository";
import { getAddons } from "@raisen-marketing/infrastructure/marketing-addons.repository";
import { getTestimonialsConfig, getTestimonials } from "@raisen-marketing/infrastructure/marketing-testimonials.repository";
import { getFaqConfig, getFaqs } from "@raisen-marketing/infrastructure/marketing-faq.repository";
import { getLeadFormConfigPublic } from "@raisen-marketing/infrastructure/marketing-lead-form.repository";
import { getFooter } from "@raisen-marketing/infrastructure/marketing-footer.repository";
import { getSocialLinks } from "@raisen-marketing/infrastructure/marketing-social.repository";
import { getLegalLinks } from "@raisen-marketing/infrastructure/marketing-legal.repository";
import type { LandingData } from "@raisen-marketing/data/landing-data.types";

// Snapshot de la landing para el SSR. Reutiliza los MISMOS repositorios que usan los hooks en cliente, así
// no hay dos mapeos que mantener sincronizados. Las consultas van en un solo Promise.all: son independientes,
// de modo que el coste es ~1 round-trip. SIN caché en proceso a propósito: el editor /web/hero (Super Admin)
// debe verse al instante en el landing; un TTL dejaba los cambios invisibles hasta 5 min y en flip-flop entre
// instancias serverless. Las tablas son chicas e indexadas, así que el costo es un round-trip por SSR.
export async function fetchLandingData(): Promise<LandingData | null> {
  try {
    const [
      sections, hero, featuresConfig, features, processConfig, processSteps,
      solutionsConfig, solutions, pricingConfig, tiers, addons,
      testimonialsConfig, testimonials, faqConfig, faqs, leadFormConfig,
      footer, socials, legalLinks,
    ] = await Promise.all([
      getSections(), getMarketingHero(), getFeaturesConfig(), getFeatures(true),
      getProcessConfig(), getProcessSteps(true), getSolutionsConfig(), getSolutions(true),
      getPricingConfig(), getPricingTiers(true), getAddons(true),
      getTestimonialsConfig(), getTestimonials(true), getFaqConfig(), getFaqs(true),
      getLeadFormConfigPublic(), getFooter(), getSocialLinks(true), getLegalLinks(),
    ]);
    // Sin secciones no hay landing que sembrar: se devuelve null y los hooks caen a su fallback.
    if (!sections.length) return null;
    const data: LandingData = {
      sections, hero, featuresConfig, features, processConfig, processSteps,
      solutionsConfig, solutions, pricingConfig, tiers, addons,
      testimonialsConfig, testimonials, faqConfig, faqs, leadFormConfig,
      footer, socials, legalLinks,
    };
    return data;
  } catch { return null; }
}
