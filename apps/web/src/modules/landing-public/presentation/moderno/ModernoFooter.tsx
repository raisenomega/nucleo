import { useI18n } from "@shared/i18n";
import { FooterLegalLinks } from "@landing-public/presentation/footer/FooterLegalLinks";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Footer moderno: banda con nombre grande + contacto + legales. Sobrio, alto contraste. Mismo brand que el Clásico.
export function ModernoFooter({ brand, tagline }: { brand: PublicBrand; tagline: string }) {
  const { t, locale } = useI18n();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-[color:var(--glass-border)] bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-4xl font-extrabold tracking-tight md:text-6xl">{brand.displayName}</h2>
        {tagline && <p className="mt-3 max-w-xl text-white/70">{tagline}</p>}
        <div className="mt-8 flex flex-wrap gap-6 text-sm text-white/80">
          {brand.contactPhone && <a href={`tel:${brand.contactPhone.replace(/[^0-9+]/g, "")}`} className="hover:text-white">{brand.contactPhone}</a>}
          {brand.contactEmail && <a href={`mailto:${brand.contactEmail}`} className="hover:text-white">{brand.contactEmail}</a>}
        </div>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/60">
          <FooterLegalLinks brand={brand} linkClass="transition-colors hover:text-white" />
        </div>
        <p className="mt-10 border-t border-white/10 pt-6 text-xs text-white/50">
          © {year} {brand.displayName}. {locale === "es" ? "Todos los derechos reservados." : "All rights reserved."} · {t("lpFooterRights")}
        </p>
      </div>
    </footer>
  );
}
