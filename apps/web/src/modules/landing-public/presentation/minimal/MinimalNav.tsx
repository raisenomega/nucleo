import { Languages } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Nav Minimal (ADN olsonkundig): barra fina editorial, nombre en mayúsculas a la izquierda, accesos mínimos
// (Quiénes somos / Contacto) + idioma a la derecha. Monocromo; el color de marca entra solo en hover.
export function MinimalNav({ displayName }: { displayName: string }) {
  const { t, locale, setLocale } = useI18n();
  const link = "text-sm uppercase tracking-[0.15em] text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]";
  return (
    <nav aria-label={t("lpNavMenu")}
      className="sticky top-0 z-40 flex items-center justify-between gap-4 bg-[color:hsl(var(--lp-surface))] px-6 py-5 sm:px-10"
      style={{ borderBottom: "1px solid hsl(var(--lp-fg) / 0.12)" }}>
      <a href="#top" className="text-sm font-bold uppercase tracking-[0.22em] text-[color:hsl(var(--lp-fg))]">{displayName}</a>
      <div className="flex items-center gap-5 sm:gap-7">
        <a href="#about" className={`hidden sm:inline ${link}`}>{t("lpAboutNav")}</a>
        <a href="#site-footer" className={link}>{t("lpFooterContactHeader")}</a>
        <button type="button" onClick={() => setLocale(locale === "es" ? "en" : "es")}
          className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-[0.1em] text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]"
          aria-label="idioma">
          <Languages className="h-4 w-4" aria-hidden />{locale.toUpperCase()}
        </button>
      </div>
    </nav>
  );
}
