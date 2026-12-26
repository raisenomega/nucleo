import { Phone, Mail, MessageCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { FooterSocials } from "@landing-public/presentation/footer/FooterSocials";
import { FooterLegalLinks } from "@landing-public/presentation/footer/FooterLegalLinks";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const LINKS: { href: string; key: TranslationKey }[] = [
  { href: "#top", key: "lpNavHome" },
  { href: "#nosotros", key: "lpAboutNav" },
  { href: "#catalogo", key: "lpNavCatalog" },
  { href: "#contacto", key: "lpFooterContactHeader" },
];

// Footer Boutique (ADN normarchitects): tres columnas — identidad + redes, Contacto (tel/email/WhatsApp) y Quick
// Links (mismo menú). Aquí ancla #contacto. Barra de copyright abajo. Monocromo + acento en hover.
export function BoutiqueFooter({ brand, tagline }: { brand: PublicBrand; tagline: string }) {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  const wa = brand.contactPhone ? brand.contactPhone.replace(/[^0-9]/g, "") : "";
  const row = "flex items-center gap-2 text-sm text-[color:hsl(var(--lp-muted))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]";
  const q = "text-xs uppercase tracking-[0.15em] text-[color:hsl(var(--lp-muted))] transition-colors hover:text-[color:hsl(var(--lp-fg))]";
  return (
    <footer id="contacto" className="scroll-mt-20 border-t bg-[color:hsl(var(--lp-surface-elevated))] px-6 py-16 sm:px-10" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <span className="text-2xl font-bold uppercase tracking-tight text-[color:hsl(var(--lp-fg))]">{brand.displayName}</span>
          {tagline && <p className="mt-4 max-w-sm text-[color:hsl(var(--lp-muted))]">{tagline}</p>}
          <div className="mt-6"><FooterSocials links={brand.socialLinks} /></div>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs uppercase tracking-[0.2em] text-[color:hsl(var(--lp-fg))]">{t("lpFooterContactHeader")}</span>
          {brand.contactPhone && <a href={`tel:${brand.contactPhone}`} className={row}><Phone className="h-4 w-4" aria-hidden />{brand.contactPhone}</a>}
          {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className={row}><Mail className="h-4 w-4" aria-hidden />{brand.contactEmail}</a>}
          {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={row}><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</a>}
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs uppercase tracking-[0.2em] text-[color:hsl(var(--lp-fg))]">{t("lpNavMenu")}</span>
          {LINKS.map((l) => <a key={l.href} href={l.href} className={q}>{t(l.key)}</a>)}
          <Link to="/portal/login" className={q}>{t("lpLogin")}</Link>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t pt-6 text-xs uppercase tracking-[0.12em] text-[color:hsl(var(--lp-muted))]" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
        <span>© {year} {brand.displayName}. {t("lpFooterRights")}.</span>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2"><FooterLegalLinks brand={brand} linkClass={q} /></div>
      </div>
    </footer>
  );
}
