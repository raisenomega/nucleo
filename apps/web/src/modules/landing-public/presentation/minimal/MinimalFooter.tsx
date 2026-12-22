import { Phone, Mail, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { FooterSocials } from "@landing-public/presentation/footer/FooterSocials";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Footer Minimal (ADN olsonkundig): panel a pantalla completa que se REVELA bajo el contenido (sticky bottom, z-0;
// el contenido va encima en z-10 opaco). Aquí vive el contacto — no hay sección aparte. Monocromo + acento en hover.
export function MinimalFooter({ brand, tagline }: { brand: PublicBrand; tagline: string }) {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  const wa = brand.contactPhone ? brand.contactPhone.replace(/[^0-9]/g, "") : "";
  const row = "flex items-center gap-2 text-lg text-[color:hsl(var(--lp-muted))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]";
  const legal = "transition-colors hover:text-[color:hsl(var(--lp-fg))]";
  return (
    <footer id="site-footer" className="sticky bottom-0 z-0 flex min-h-[100dvh] flex-col justify-between px-6 py-16 sm:px-10"
      style={{ background: "hsl(var(--lp-surface-elevated))" }}>
      <span className="text-5xl font-bold uppercase tracking-tight text-[color:hsl(var(--lp-fg))] md:text-8xl">{brand.displayName}</span>
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          {tagline && <p className="max-w-md text-xl text-[color:hsl(var(--lp-muted))]">{tagline}</p>}
          <div className="mt-8 flex flex-col gap-3">
            {brand.contactPhone && <a href={`tel:${brand.contactPhone}`} className={row}><Phone className="h-5 w-5" aria-hidden />{brand.contactPhone}</a>}
            {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className={row}><Mail className="h-5 w-5" aria-hidden />{brand.contactEmail}</a>}
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={row}><MessageCircle className="h-5 w-5" aria-hidden />WhatsApp</a>}
          </div>
        </div>
        <div className="flex flex-col items-start gap-6 md:items-end">
          <FooterSocials links={brand.socialLinks} />
          <div className="flex flex-wrap items-center gap-5 text-xs uppercase tracking-[0.12em] text-[color:hsl(var(--lp-muted))] md:justify-end">
            <Link to="/portal/login" className={legal}>{t("lpLogin")}</Link>
            {brand.legal.terms && <Link to="/terms" className={legal}>{t("lpFooterTerms")}</Link>}
            {brand.legal.privacy && <Link to="/privacy" className={legal}>{t("lpFooterPrivacy")}</Link>}
            <Link to="/legal/$slug" params={{ slug: "privacidad" }} className={legal}>{t("lpFooterPlatformPrivacy")}</Link>
          </div>
          <span className="text-xs uppercase tracking-[0.12em] text-[color:hsl(var(--lp-muted))]">© {year} {brand.displayName}. {t("lpFooterRights")}.</span>
        </div>
      </div>
    </footer>
  );
}
