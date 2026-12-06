import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestUrl } from "@tanstack/react-start/server";
import type { Locale } from "@shared/i18n";

// Locale de la request para el <head> SSR. Clave de la Fase G: el servidor NO tiene localStorage, así que el
// idioma del SEO sale del query `?lang=en` (el mismo que anuncian los hreflang de seo-head.ts). Sin él → 'es'.
// El branch .server() lo elimina el plugin de TanStack Start del bundle de cliente (espejo de host.ts).
export const currentLang = createIsomorphicFn()
  .server((): Locale => {
    try { return getRequestUrl({ xForwardedHost: true }).searchParams.get("lang") === "en" ? "en" : "es"; }
    catch { return "es"; }
  })
  .client((): Locale => {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "es") return q;
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("locale") : null;
    return saved === "en" ? "en" : "es";
  });
