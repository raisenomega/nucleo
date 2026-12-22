import { FadeInUp } from "@landing-public/motion/FadeInUp";

// Hero Minimal (ADN olsonkundig): declaración editorial a pantalla completa (100dvh) — nombre/tagline del tenant
// con muchísimo aire, SIN botón relleno (es un statement, no un CTA). Monocromo; dark/light por tokens lp.
export function MinimalHero({ hero, displayName }: { hero: Record<string, unknown> | null; displayName: string }) {
  const title = (hero?.hero_title as string) || displayName;
  const subtitle = ((hero?.hero_subtitle as string) ?? "").trim();
  return (
    <section id="top" className="mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-center px-6 py-24 sm:px-10">
      <FadeInUp>
        <h1 className="max-w-5xl text-[color:hsl(var(--lp-fg))]"
          style={{ fontSize: "var(--text-hero)", lineHeight: 1.02, letterSpacing: "-0.02em", fontWeight: 700 }}>{title}</h1>
        {subtitle && <p className="mt-8 max-w-2xl text-xl leading-relaxed text-[color:hsl(var(--lp-muted))] md:text-2xl">{subtitle}</p>}
      </FadeInUp>
    </section>
  );
}
