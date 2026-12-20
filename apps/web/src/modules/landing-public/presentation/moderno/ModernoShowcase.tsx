import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import { ModernoCard } from "@landing-public/presentation/moderno/ModernoCard";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const money = (n: number, c: string) => `${c === "USD" ? "$" : ""}${n.toLocaleString("en-US")}${c !== "USD" ? ` ${c}` : ""}`;

// Bento grid de destacados (productos + servicios + paquetes), alimentado por el mismo LandingHome que el Clásico.
export function ModernoShowcase({ home }: { home: LandingHome | null }) {
  const { t } = useI18n();
  if (!home) return null;
  const products = home.featured_products.map((p) => ({ key: `p-${p.id}`, name: p.name, desc: p.short_description, price: money(p.price, p.currency), badge: p.badge_label, href: `/product/${p.slug}`, cta: p.cta_label || t("lpRequestQuote") }));
  const services = home.featured_services.map((s) => ({ key: `s-${s.id}`, name: s.name, desc: s.short_description, price: s.price != null ? (s.pricing_type === "starting_from" ? t("lpFromPrice").replace("{price}", money(s.price, "USD")) : money(s.price, "USD")) : null, badge: s.badge_label, href: `/service/${s.slug}`, cta: s.cta_label || t("lpRequestQuote") }));
  const packages = home.featured_packages.map((k) => ({ key: `k-${k.id}`, name: k.name, desc: k.short_description, price: money(k.price, k.currency), badge: k.badge_label, href: `/package/${k.slug}`, cta: k.cta_label || t("lpRequestQuote") }));
  const items = [...products, ...services, ...packages];
  if (items.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <FadeInUp className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpSectionProducts")}</h2>
      </FadeInUp>
      <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <FadeInUp key={it.key} delay={(i % 3) * 0.08} className={i % 5 === 0 ? "sm:col-span-2 lg:col-span-2" : ""}>
            <ModernoCard name={it.name} desc={it.desc} priceLabel={it.price} badge={it.badge} href={it.href} cta={it.cta} />
          </FadeInUp>
        ))}
      </div>
    </section>
  );
}
