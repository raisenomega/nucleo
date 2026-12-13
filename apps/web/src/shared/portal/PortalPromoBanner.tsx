import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { usePortal } from "@shared/portal/portal-context";
import { useLandingHome } from "@landing-public/presentation/useLandingHome.hook";
import { isReady } from "@shared/types/fetch-state.types";
import { formatCurrency } from "@shared/lib/format";
import type { PromoOffer } from "@landing-public/domain/promo-offer.types";

// Banner superior (DS R1): promociona la oferta activa del tenant; si no hay, un destacado; si no, saludo.
export function PortalPromoBanner() {
  const { t } = useI18n();
  const { customer } = usePortal();
  const home = useLandingHome();
  const data = isReady(home) ? home.data : null;
  const offer = (data?.hero as { promo_offer?: PromoOffer } | null)?.promo_offer ?? null;
  const live = offer?.is_active === true;
  const feat = data?.featured_products?.[0] ?? data?.featured_services?.[0] ?? null;
  const kicker = live ? offer?.badge || t("pFeatured") : feat ? t("pFeatured") : t("pWelcome");
  const title = live ? offer?.title || "" : feat ? feat.name : customer.fullName || customer.email;
  const sub = live ? offer?.description || "" : feat?.price != null ? formatCurrency(feat.price) : t("pPortalTagline");
  return (
    <Link to="/portal/catalog" className="relative block overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/70 p-5 text-primary-foreground">
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15 blur-2xl" />
      <p className="relative text-xs font-semibold uppercase tracking-wide opacity-80">{kicker}</p>
      <p className="relative mt-1 text-xl font-bold leading-tight">{title}</p>
      {sub && <p className="relative mt-1 text-sm opacity-90">{sub}</p>}
      {live && offer?.promo_price != null && (
        <p className="relative mt-2 text-lg font-bold">{formatCurrency(offer.promo_price)}
          {offer.regular_price != null && <span className="ml-2 text-sm font-normal line-through opacity-70">{formatCurrency(offer.regular_price)}</span>}</p>
      )}
    </Link>
  );
}
