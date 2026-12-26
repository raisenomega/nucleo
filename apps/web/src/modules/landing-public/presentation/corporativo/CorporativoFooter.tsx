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
  { href: "#galeria", key: "lpNavGallery" },
  { href: "#contacto", key: "lpFooterContactHeader" },
];

// Footer Corporativo (ADN Ritz): lockup serif centrado + menú repetido + redes + legales + copyright. Neutros cálidos.
export function CorporativoFooter({ brand, tagline }: { brand: PublicBrand; tagline: string }) {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  const q = "text-xs uppercase tracking-[0.18em] text-[color:hsl(var(--lp-muted))] transition-colors hover:text-[color:hsl(var(--lp-fg))]";
  return (
    <footer className="border-t bg-[color:hsl(var(--lp-surface-elevated))] px-6 py-16 text-center sm:px-10" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
      <span className="font-serif text-3xl tracking-wide text-[color:hsl(var(--lp-fg))]">{brand.displayName}</span>
      {tagline && <p className="mx-auto mt-4 max-w-md text-[color:hsl(var(--lp-muted))]">{tagline}</p>}
      <nav className="mt-8 flex flex-wrap items-center justify-center gap-6">
        {LINKS.map((l) => <a key={l.href} href={l.href} className={q}>{t(l.key)}</a>)}
        <Link to="/portal/login" className={q}>{t("lpLogin")}</Link>
      </nav>
      <div className="mt-8 flex justify-center"><FooterSocials links={brand.socialLinks} /></div>
      <nav className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"><FooterLegalLinks brand={brand} linkClass={q} /></nav>
      <div className="mt-10 border-t pt-6 text-xs uppercase tracking-[0.12em] text-[color:hsl(var(--lp-muted))]" style={{ borderColor: "hsl(var(--lp-fg) / 0.1)" }}>
        © {year} {brand.displayName}. {t("lpFooterRights")}.
      </div>
    </footer>
  );
}
