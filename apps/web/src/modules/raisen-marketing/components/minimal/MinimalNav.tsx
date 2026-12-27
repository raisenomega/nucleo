import { Sun, Moon, ArrowUpRight } from "lucide-react";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingTheme } from "@raisen-marketing/hooks/useMarketingTheme";

const scrollTop = () => document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });

// Nav minimal (ADN olsonkundig): transparente sobre el hero claro, monocromo. Logo OFICIAL (negro+dorado en
// claro, blanco+dorado en oscuro) + toggle idioma ES/EN + toggle tema + "Iniciar sesión" (login / alta tenant).
export function MinimalNav({ lang, toggleLang, theme, toggleTheme, hidden }: { lang: Lang; toggleLang: () => void; theme: MarketingTheme; toggleTheme: () => void; hidden: boolean }) {
  const es = lang === "es";
  const logo = theme === "dark" ? "/icons/nucleo-logo-dark.svg" : "/icons/nucleo-logo.svg";
  return (
    <header className={`fixed inset-x-0 top-0 z-30 transition-all duration-300 ${hidden ? "pointer-events-none -translate-y-full opacity-0" : ""}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <button type="button" onClick={scrollTop} aria-label="NÚCLEO" className="transition-opacity hover:opacity-70">
          <img src={logo} alt="NÚCLEO" className="h-7 w-auto sm:h-8" />
        </button>
        <div className="flex items-center gap-3 sm:gap-4">
          <button type="button" onClick={toggleLang} aria-label={es ? "Cambiar idioma" : "Change language"} className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground">{es ? "EN" : "ES"}</button>
          <button type="button" onClick={toggleTheme} aria-label={es ? "Cambiar tema" : "Toggle theme"} className="rounded-full p-2 text-foreground transition-opacity hover:opacity-70">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
          <a href="/login" className="inline-flex items-center gap-1 text-sm font-semibold text-foreground transition-opacity hover:opacity-70">{es ? "Iniciar sesión" : "Sign in"}<ArrowUpRight size={16} /></a>
        </div>
      </div>
    </header>
  );
}
