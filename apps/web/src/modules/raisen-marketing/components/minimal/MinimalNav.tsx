import { Sun, Moon } from "lucide-react";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingTheme } from "@raisen-marketing/hooks/useMarketingTheme";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// Nav minimal (ADN olsonkundig): transparente sobre el hero claro, monocromo. Wordmark + Módulos/Contacto +
// toggle idioma ES/EN + toggle tema claro/oscuro. Cero glass, cero dorado (el dorado vive solo en el footer).
export function MinimalNav({ lang, toggleLang, theme, toggleTheme }: { lang: Lang; toggleLang: () => void; theme: MarketingTheme; toggleTheme: () => void }) {
  const es = lang === "es";
  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <button type="button" onClick={() => scrollTo("top")} className="text-lg font-bold tracking-tight text-foreground">NÚCLEO</button>
        <nav aria-label={es ? "Navegación principal" : "Main navigation"} className="hidden items-center gap-8 text-sm md:flex">
          <button type="button" onClick={() => scrollTo("m1")} className="text-muted-foreground transition-colors hover:text-foreground">{es ? "Módulos" : "Modules"}</button>
          <button type="button" onClick={() => scrollTo("site-footer")} className="text-muted-foreground transition-colors hover:text-foreground">{es ? "Contacto" : "Contact"}</button>
        </nav>
        <div className="flex items-center gap-3">
          <button type="button" onClick={toggleLang} aria-label={es ? "Cambiar idioma" : "Change language"} className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">{es ? "EN" : "ES"}</button>
          <button type="button" onClick={toggleTheme} aria-label={es ? "Cambiar tema" : "Toggle theme"} className="rounded-full p-2 text-foreground transition-opacity hover:opacity-70">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
        </div>
      </div>
    </header>
  );
}
