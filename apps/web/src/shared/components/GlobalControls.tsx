import { useLocation } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { ThemeToggle } from "@shared/components/ThemeToggle";
import { useMounted } from "@shared/hooks/useMounted";

const PUBLIC = new Set(["/", "/login", "/registro", "/pin", "/agendar-consulta"]);

// Controles globales — solo en rutas públicas; en autenticadas viven en AppLayout.
export function GlobalControls() {
  const { t, locale, setLocale } = useI18n();
  const { pathname } = useLocation();
  const mounted = useMounted();
  if (!PUBLIC.has(pathname)) return null;
  if (mounted && pathname === "/" && !window.location.hostname.startsWith("app.")) return null; // landing (tenant o Raisen): tiene sus propios toggles en el nav — sin sol/luna global
  return (
    <div className="fixed top-4 right-4 z-50 flex gap-2">
      <ThemeToggle />
      <button type="button" onClick={() => setLocale(locale === "es" ? "en" : "es")} aria-label={t("switchLang")}
        className="bg-secondary text-foreground rounded-lg p-2 font-body">{locale === "es" ? "EN" : "ES"}</button>
    </div>
  );
}
