import { useState } from "react";
import { Menu, X, Languages } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { FooterSocials } from "@landing-public/presentation/footer/FooterSocials";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const LINKS: { href: string; key: TranslationKey }[] = [
  { href: "#top", key: "lpNavHome" },
  { href: "#nosotros", key: "lpAboutNav" },
  { href: "#catalogo", key: "lpNavCatalog" },
  { href: "#contacto", key: "lpFooterContactHeader" },
];

// Nav Boutique (ADN normarchitects): barra persistente, logo izq, menú en mayúsculas, redes a la derecha +
// hamburguesa → overlay a pantalla completa en móvil. Monocromo; el color de marca entra solo en hover.
export function BoutiqueNav({ brand }: { brand: PublicBrand }) {
  const { t, locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const link = "text-xs uppercase tracking-[0.2em] text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]";
  const lang = () => setLocale(locale === "es" ? "en" : "es");
  return (
    <nav aria-label={t("lpNavMenu")} className="sticky top-0 z-40 flex items-center justify-between gap-4 bg-[color:hsl(var(--lp-surface))] px-6 py-5 sm:px-10" style={{ borderBottom: "1px solid hsl(var(--lp-fg) / 0.1)" }}>
      <a href="#top" className="flex items-center gap-2">
        {brand.logoUrl ? <img src={brand.logoUrl} alt={brand.displayName} className="h-7 w-auto" /> : <span className="text-sm font-bold uppercase tracking-[0.25em] text-[color:hsl(var(--lp-fg))]">{brand.displayName}</span>}
      </a>
      <div className="hidden items-center gap-7 md:flex">
        {LINKS.map((l) => <a key={l.href} href={l.href} className={link}>{t(l.key)}</a>)}
        <FooterSocials links={brand.socialLinks} />
        <button type="button" onClick={lang} className={`inline-flex items-center gap-1 ${link}`} aria-label="idioma"><Languages className="h-4 w-4" aria-hidden />{locale.toUpperCase()}</button>
      </div>
      <button type="button" onClick={() => setOpen(true)} className="text-[color:hsl(var(--lp-fg))] md:hidden" aria-label={t("lpNavMenu")}><Menu className="h-6 w-6" aria-hidden /></button>
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col gap-8 bg-[color:hsl(var(--lp-surface))] px-6 py-5">
          <button type="button" onClick={() => setOpen(false)} className="self-end text-[color:hsl(var(--lp-fg))]" aria-label="cerrar"><X className="h-6 w-6" aria-hidden /></button>
          <div className="flex flex-col gap-6">
            {LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-2xl uppercase tracking-[0.15em] text-[color:hsl(var(--lp-fg))]">{t(l.key)}</a>)}
          </div>
          <div className="mt-auto flex items-center justify-between">
            <FooterSocials links={brand.socialLinks} />
            <button type="button" onClick={lang} className={`inline-flex items-center gap-1 ${link}`}><Languages className="h-4 w-4" aria-hidden />{locale.toUpperCase()}</button>
          </div>
        </div>
      )}
    </nav>
  );
}
