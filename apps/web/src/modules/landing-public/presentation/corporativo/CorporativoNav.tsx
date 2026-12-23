import { useState } from "react";
import { Menu, X, Languages } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const LINKS: { href: string; key: TranslationKey }[] = [
  { href: "#top", key: "lpNavHome" },
  { href: "#nosotros", key: "lpAboutNav" },
  { href: "#catalogo", key: "lpNavCatalog" },
  { href: "#galeria", key: "lpNavGallery" },
  { href: "#contacto", key: "lpFooterContactHeader" },
];

// Nav Corporativo (ADN Ritz-Carlton): dos niveles — fila fina superior (marca + idioma) y barra principal con menú
// serif en mayúsculas + botón "Reservar" prominente a la derecha. Hamburguesa → overlay en móvil.
export function CorporativoNav({ brand }: { brand: PublicBrand }) {
  const { t, locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const link = "text-xs uppercase tracking-[0.18em] text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]";
  const lang = () => setLocale(locale === "es" ? "en" : "es");
  return (
    <header className="sticky top-0 z-40 bg-[color:hsl(var(--lp-surface))]" style={{ borderBottom: "1px solid hsl(var(--lp-fg) / 0.1)" }}>
      <div className="flex items-center justify-between px-6 py-2 sm:px-10" style={{ borderBottom: "1px solid hsl(var(--lp-fg) / 0.07)" }}>
        <span className="text-[0.7rem] uppercase tracking-[0.3em] text-[color:hsl(var(--lp-muted))]">{brand.displayName}</span>
        <button type="button" onClick={lang} className={`inline-flex items-center gap-1 ${link}`} aria-label="idioma"><Languages className="h-3.5 w-3.5" aria-hidden />{locale.toUpperCase()}</button>
      </div>
      <nav aria-label={t("lpNavMenu")} className="flex items-center justify-between gap-4 px-6 py-4 sm:px-10">
        <a href="#top" className="font-serif text-xl tracking-wide text-[color:hsl(var(--lp-fg))]">{brand.displayName}</a>
        <div className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => <a key={l.href} href={l.href} className={link}>{t(l.key)}</a>)}
        </div>
        <div className="flex items-center gap-4">
          <a href="#consulta" className="hidden rounded-none border px-5 py-2 text-xs uppercase tracking-[0.18em] text-[color:hsl(var(--lp-fg))] transition-colors hover:bg-[color:hsl(var(--tenant-primary-hsl))] hover:text-white sm:inline-block" style={{ borderColor: "hsl(var(--lp-fg) / 0.4)" }}>{t("lpReserve")}</a>
          <button type="button" onClick={() => setOpen(true)} className="text-[color:hsl(var(--lp-fg))] lg:hidden" aria-label={t("lpNavMenu")}><Menu className="h-6 w-6" aria-hidden /></button>
        </div>
      </nav>
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col gap-8 bg-[color:hsl(var(--lp-surface))] px-6 py-5">
          <button type="button" onClick={() => setOpen(false)} className="self-end text-[color:hsl(var(--lp-fg))]" aria-label="cerrar"><X className="h-6 w-6" aria-hidden /></button>
          <div className="flex flex-col gap-6">
            {LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="font-serif text-2xl text-[color:hsl(var(--lp-fg))]">{t(l.key)}</a>)}
            <a href="#consulta" onClick={() => setOpen(false)} className="font-serif text-2xl text-[color:hsl(var(--tenant-primary-hsl))]">{t("lpReserve")}</a>
          </div>
        </div>
      )}
    </header>
  );
}
