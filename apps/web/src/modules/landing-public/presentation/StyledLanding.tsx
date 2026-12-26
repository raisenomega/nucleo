import { HeroContainer } from "@landing-public/primitives/HeroContainer";
import { HeroMedia } from "@landing-public/presentation/hero/HeroMedia";
import { HeroFlat } from "@landing-public/presentation/hero/HeroFlat";
import { PublicNav } from "@landing-public/presentation/nav/PublicNav";
import { HomeSections } from "@landing-public/presentation/HomeSections";
import { LandingHeroSections } from "@landing-public/presentation/hero-sections/LandingHeroSections";
import { ContactSection } from "@landing-public/presentation/sections/ContactSection";
import { PublicFooter } from "@landing-public/presentation/footer/PublicFooter";
import { ModernoLanding } from "@landing-public/presentation/moderno/ModernoLanding";
import { MinimalLanding } from "@landing-public/presentation/minimal/MinimalLanding";
import { BoutiqueLanding } from "@landing-public/presentation/boutique/BoutiqueLanding";
import { CorporativoLanding } from "@landing-public/presentation/corporativo/CorporativoLanding";
import { resolveStyleHome, resolveStyleBackground } from "@landing-public/domain/resolve-style-layer";
import type { ContactConfig } from "@landing-public/domain/contact-config.types";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const STYLED = { moderno: ModernoLanding, minimal: MinimalLanding, boutique: BoutiqueLanding, corporativo: CorporativoLanding } as const;

// Render de UN estilo dado home+brand. `style` explícito = el preview fuerza un estilo (aunque no sea el activo);
// por defecto, el estilo activo del tenant. FUENTE ÚNICA del árbol por estilo: la usan la landing pública y el
// preview autenticado del panel (así nunca divergen). Los widgets solo-públicos (OfferChip/WebAgentWidget) los
// agrega el caller, no viven aquí. overrides vacío => salida idéntica a hoy (merge en el front vía resolveStyleHome).
export function StyledLanding({ home, brand, style: styleProp }: { home: LandingHome | null; brand: PublicBrand; style?: string }) {
  const style = styleProp ?? (home?.hero?.landing_style as string) ?? "clasico";
  const eff = resolveStyleHome(home, style);
  const hero = eff?.hero ?? null;
  const Styled = STYLED[style as keyof typeof STYLED];
  if (Styled) return <Styled home={eff} brand={brand} />;
  // Fondo parallax translúcido (opcional, por-estilo) para el Clásico — mismo patrón que Moderno: capa fija (parallax
  // robusto en móvil) + scrim del color de superficie. Sin fondo => root opaco de siempre (byte-equivalente).
  const bg = resolveStyleBackground(eff, style);
  return (
    <div className={`lp-root lp-style-${style} min-h-screen${bg ? " isolate" : ""}`} style={bg ? { background: "transparent" } : undefined}>
      {bg && (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${bg}")` }} />
          <div className="absolute inset-0" style={{ background: "hsl(var(--lp-surface) / 0.72)" }} />
        </div>
      )}
      <PublicNav displayName={brand.displayName} logoUrl={brand.logoUrl} />
      <HeroContainer mediaSlot={<HeroMedia videoUrl={(hero?.hero_video_url as string) ?? null} imageUrl={(hero?.hero_image_url as string) ?? null} />}>
        <HeroFlat hero={hero} displayName={brand.displayName} isDemo={!!eff?.is_demo} />
      </HeroContainer>
      <LandingHeroSections />
      <HomeSections home={eff} style={style} />
      <ContactSection contactConfig={(hero?.contact_config ?? null) as ContactConfig | null} />
      <PublicFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} blogUrl={(hero?.blog_url as string) ?? null} />
    </div>
  );
}
