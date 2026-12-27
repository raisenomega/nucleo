import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingHeroRow } from "@raisen-marketing/data/hero.types";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// Hero editorial minimal (ADN olsonkundig): panel claro a pantalla completa, sticky. Título grande + subtítulo
// + CTA que baja al form del footer (lead flow). Lee de marketing_hero (seeded por SSR). Light-first.
export function MinimalHero({ lang, hero, onDemo }: { lang: Lang; hero: MarketingHeroRow | null; onDemo: () => void }) {
  const es = lang === "es";
  const title = hero ? (es ? hero.titleEs : hero.titleEn) : "";
  const subtitle = hero ? (es ? hero.subtitleEs : hero.subtitleEn) : "";
  const cta = hero ? (es ? hero.ctaLabelEs : hero.ctaLabelEn) : es ? "Solicita demo" : "Request a demo";
  return (
    <section id="top" className="sticky top-0 flex min-h-[100dvh] flex-col justify-center bg-background px-6 py-24 sm:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <h1 className="max-w-5xl font-bold text-foreground" style={{ fontSize: "var(--rm-hero)", lineHeight: 1.02, letterSpacing: "-0.02em" }}>{title}</h1>
        {subtitle && <p className="mt-8 max-w-2xl text-xl leading-relaxed text-muted-foreground md:text-2xl">{subtitle}</p>}
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <button type="button" onClick={onDemo} className="inline-flex items-center gap-2 border-b-2 border-current pb-1 text-lg font-medium text-foreground transition-opacity hover:opacity-70">{cta}<ArrowUpRight size={20} /></button>
          <button type="button" onClick={() => scrollTo("m1")} className="text-lg text-muted-foreground transition-colors hover:text-foreground">{es ? "Ver módulos" : "See modules"}</button>
        </div>
      </div>
    </section>
  );
}
