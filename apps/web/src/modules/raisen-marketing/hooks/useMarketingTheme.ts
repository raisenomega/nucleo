import { useEffect, useState } from "react";

export type MarketingTheme = "light" | "dark";

// Tema de la landing minimal. Light-first (default) con toggle persistido en localStorage. El default es
// "light" tanto en SSR como en el primer render de cliente (sin hydration mismatch); el efecto re-aplica
// la preferencia guardada tras montar. No usa prefers-color-scheme para no sorprender: el sitio nace claro.
export function useMarketingTheme() {
  const [theme, setTheme] = useState<MarketingTheme>("light");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("rm-theme");
      if (saved === "dark" || saved === "light") setTheme(saved);
    } catch { /* localStorage no disponible */ }
  }, []);
  const toggleTheme = () =>
    setTheme((t) => {
      const next = t === "light" ? "dark" : "light";
      try { localStorage.setItem("rm-theme", next); } catch { /* noop */ }
      return next;
    });
  return { theme, toggleTheme };
}
