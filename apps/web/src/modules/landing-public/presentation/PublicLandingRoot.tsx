import { useI18n } from "@shared/i18n";
import { isReady } from "@shared/types/fetch-state.types";
import { usePageview } from "@shared/analytics/track";
import { usePublicBrand } from "@landing-public/presentation/usePublicBrand.hook";
import { MotionProvider } from "@landing-public/motion/motion-loader";
import { HeroContainer } from "@landing-public/primitives/HeroContainer";
import { HeroMedia } from "@landing-public/presentation/hero/HeroMedia";
import { HeroFlat } from "@landing-public/presentation/hero/HeroFlat";
import { PublicNav } from "@landing-public/presentation/nav/PublicNav";
import { useLandingHome } from "@landing-public/presentation/useLandingHome.hook";
import { HomeSections } from "@landing-public/presentation/HomeSections";
import { LandingHeroSections } from "@landing-public/presentation/hero-sections/LandingHeroSections";
import { ContactSection } from "@landing-public/presentation/sections/ContactSection";
import type { ContactConfig } from "@landing-public/domain/contact-config.types";
import { OfferChip } from "@landing-public/presentation/promo/OfferChip";
import { WebAgentWidget } from "@web-agent/public/WebAgentWidget";
import { PublicFooter } from "@landing-public/presentation/footer/PublicFooter";
import { ModernoLanding } from "@landing-public/presentation/moderno/ModernoLanding";
import { MinimalLanding } from "@landing-public/presentation/minimal/MinimalLanding";
import { BoutiqueLanding } from "@landing-public/presentation/boutique/BoutiqueLanding";
import { CorporativoLanding } from "@landing-public/presentation/corporativo/CorporativoLanding";
import { resolveStyleHome } from "@landing-public/domain/resolve-style-layer";

// Home pública (3.E.3): hero data-driven full-screen (config real vía _public_get_landing_home).
export function PublicLandingRoot() {
  const { t } = useI18n();
  usePageview();
  const s = usePublicBrand();
  const homeState = useLandingHome();
  const home = isReady(homeState) ? homeState.data : null;
  if (s.status === "loading") return <div className="min-h-screen bg-background" />;
  if (s.status === "fallback") {
    const bare = typeof window !== "undefined" ? window.location.hostname.replace(/^www\./, "") : "";
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-4 text-center text-foreground">
        <h1 className="font-display text-2xl font-bold">{t("lpFallbackTitle")}</h1>
        <p className="max-w-md text-muted-foreground">{t("lpFallbackMsg")}</p>
        <a href={`https://app.${bare}`} className="rounded-lg bg-primary px-6 py-3 font-body font-bold text-primary-foreground">{t("lpGoToPanel")}</a>
      </main>
    );
  }
  // Estilo elegido por el tenant (viaja en el blob `hero` del RPC). `home efectivo` = global mergeada con el
  // override por-estilo (hero); overrides vacío => idéntico a hoy. Merge en el FRONT (no se toca el RPC).
  const style = (home?.hero?.landing_style as string) ?? "clasico";
  const eff = resolveStyleHome(home, style);
  const hero = eff?.hero ?? null;
  // Estilos con árbol propio (mismo LandingHome/brand). Clásico cae al render por defecto de abajo.
  const STYLED = { moderno: ModernoLanding, minimal: MinimalLanding, boutique: BoutiqueLanding, corporativo: CorporativoLanding } as const;
  const Styled = STYLED[style as keyof typeof STYLED];
  if (Styled) return (
    <MotionProvider>
      <Styled home={eff} brand={s.brand} />
      <OfferChip />
      <WebAgentWidget />
    </MotionProvider>
  );
  return (
    <MotionProvider>
      <div className={`lp-root lp-style-${style} min-h-screen`}>
        <PublicNav displayName={s.brand.displayName} logoUrl={s.brand.logoUrl} />
        <HeroContainer mediaSlot={<HeroMedia videoUrl={(hero?.hero_video_url as string) ?? null} imageUrl={(hero?.hero_image_url as string) ?? null} />}>
          <HeroFlat hero={hero} displayName={s.brand.displayName} isDemo={!!eff?.is_demo} />
        </HeroContainer>
        <LandingHeroSections />
        <HomeSections home={eff} style={style} />
        <ContactSection contactConfig={(hero?.contact_config ?? null) as ContactConfig | null} />
        <PublicFooter brand={s.brand} tagline={(hero?.meta_description as string) ?? ""} blogUrl={(hero?.blog_url as string) ?? null} />
        <OfferChip />
        <WebAgentWidget />
      </div>
    </MotionProvider>
  );
}
