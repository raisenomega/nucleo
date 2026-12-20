import { Languages } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Nav moderno: barra sticky con blur, nombre a la izquierda, toggle de idioma + CTA pill a la derecha.
export function ModernoNav({ displayName }: { displayName: string }) {
  const { t, locale, setLocale } = useI18n();
  return (
    <nav aria-label={t("lpNavMenu")} className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-[color:var(--glass-border)] px-6 py-4"
      style={{ background: "var(--glass-bg)", backdropFilter: "blur(var(--glass-blur))", WebkitBackdropFilter: "blur(var(--glass-blur))" }}>
      <span className="text-lg font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))]">{displayName}</span>
      <div className="flex items-center gap-2">
        <a href="#quienes-somos" className="hidden rounded-full px-3 py-2 text-sm font-bold text-[color:hsl(var(--lp-fg))] transition-colors hover:bg-black/5 sm:inline-flex">{t("lpAboutNav")}</a>
        <button type="button" onClick={() => setLocale(locale === "es" ? "en" : "es")}
          className="inline-flex items-center gap-1 rounded-full p-2 text-sm font-bold text-[color:hsl(var(--lp-fg))] transition-colors hover:bg-black/5" aria-label="idioma">
          <Languages className="h-4 w-4" aria-hidden />{locale.toUpperCase()}
        </button>
        <a href="#contact" className="rounded-full px-5 py-2 text-sm font-bold text-white shadow-[var(--shadow-sm)]"
          style={{ background: "hsl(var(--tenant-primary-hsl))" }}>{t("lpFinalCtaLabel")}</a>
      </div>
    </nav>
  );
}
