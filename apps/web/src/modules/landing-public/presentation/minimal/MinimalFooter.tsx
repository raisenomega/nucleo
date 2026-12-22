import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { FooterSocials } from "@landing-public/presentation/footer/FooterSocials";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Footer Minimal (ADN olsonkundig): editorial, hairline superior, nombre grande + tagline, redes y fila inferior
// con copyright + accesos legales. Monocromo; el color de marca entra solo en hover de enlaces.
export function MinimalFooter({ brand, tagline }: { brand: PublicBrand; tagline: string }) {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  const legal = "transition-colors hover:text-[color:hsl(var(--lp-fg))]";
  return (
    <footer className="px-6 py-20 sm:px-10" style={{ borderTop: "1px solid hsl(var(--lp-fg) / 0.12)" }}>
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <span className="text-3xl font-bold uppercase tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{brand.displayName}</span>
          {tagline && <p className="mt-6 max-w-md text-lg text-[color:hsl(var(--lp-muted))]">{tagline}</p>}
        </div>
        <div className="flex flex-col items-start gap-4 md:items-end">
          <a href="/productos" className="text-sm font-bold uppercase tracking-[0.15em] text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]">{t("lpViewAllProducts")}</a>
          <FooterSocials links={brand.socialLinks} />
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-[0.12em] text-[color:hsl(var(--lp-muted))]">
        <span>© {year} {brand.displayName}. {t("lpFooterRights")}.</span>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/portal/login" className={legal}>{t("lpLogin")}</Link>
          {brand.legal.terms && <Link to="/terms" className={legal}>{t("lpFooterTerms")}</Link>}
          {brand.legal.privacy && <Link to="/privacy" className={legal}>{t("lpFooterPrivacy")}</Link>}
          <Link to="/legal/$slug" params={{ slug: "privacidad" }} className={legal}>{t("lpFooterPlatformPrivacy")}</Link>
        </div>
      </div>
    </footer>
  );
}
