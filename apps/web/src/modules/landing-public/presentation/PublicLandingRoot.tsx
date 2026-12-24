import { useI18n } from "@shared/i18n";
import { isReady } from "@shared/types/fetch-state.types";
import { usePageview } from "@shared/analytics/track";
import { usePublicBrand } from "@landing-public/presentation/usePublicBrand.hook";
import { MotionProvider } from "@landing-public/motion/motion-loader";
import { useLandingHome } from "@landing-public/presentation/useLandingHome.hook";
import { StyledLanding } from "@landing-public/presentation/StyledLanding";
import { OfferChip } from "@landing-public/presentation/promo/OfferChip";
import { WebAgentWidget } from "@web-agent/public/WebAgentWidget";

// Home pública (3.E.3): render del estilo activo del tenant (config real vía _public_get_landing_home) + widgets
// solo-públicos. El árbol por estilo vive en StyledLanding (compartido con el preview autenticado del panel).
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
  return (
    <MotionProvider>
      <StyledLanding home={home} brand={s.brand} />
      <OfferChip />
      <WebAgentWidget />
    </MotionProvider>
  );
}
