import { FadeInUp } from "@landing-public/motion/FadeInUp";

// Hero Minimal (ADN olsonkundig): panel editorial a pantalla completa (100dvh) que queda FIJO (sticky) mientras la
// siguiente sección sube y se monta encima al hacer scroll. Opaco a ancho completo para tapar lo de atrás. Monocromo.
export function MinimalHero({ hero, displayName }: { hero: Record<string, unknown> | null; displayName: string }) {
  const title = (hero?.hero_title as string) || displayName;
  const subtitle = ((hero?.hero_subtitle as string) ?? "").trim();
  return (
    <section id="top" className="sticky top-0 flex min-h-[100dvh] flex-col justify-center bg-[color:hsl(var(--lp-surface))] px-6 py-24 sm:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <FadeInUp>
          <h1 className="max-w-5xl text-[color:hsl(var(--lp-fg))]"
            style={{ fontSize: "var(--text-hero)", lineHeight: 1.02, letterSpacing: "-0.02em", fontWeight: 700 }}>{title}</h1>
          {subtitle && <p className="mt-8 max-w-2xl text-xl leading-relaxed text-[color:hsl(var(--lp-muted))] md:text-2xl">{subtitle}</p>}
        </FadeInUp>
      </div>
    </section>
  );
}
