import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHost } from "@tanstack/react-start/server";

// Hosts donde vive la landing COMERCIAL de NÚCLEO. Fuera de esta lista el host es de un tenant (white-label):
// ahí NO se emite ningún meta de NÚCLEO — un canonical a nucleoraisen.com desindexaría el sitio del tenant.
const RAISEN_HOSTS = new Set(["nucleoraisen.com", "www.nucleoraisen.com", "nucleo-blush.vercel.app", "localhost"]);

// Host de la request. En SSR sale de la cabecera (x-forwarded-host en Vercel); en cliente, de location.
// El branch .server() lo elimina el plugin de TanStack Start del bundle de cliente.
export const currentHost = createIsomorphicFn()
  .server((): string => {
    try { return getRequestHost({ xForwardedHost: true }); } catch { return ""; }
  })
  .client((): string => window.location.hostname);

const norm = (): string => (currentHost() || "").split(":")[0]?.toLowerCase() ?? "";

// true solo en los dominios de la landing comercial. Ante duda (host vacío) devuelve false: es el lado seguro,
// porque el fallo se degrada a "sin meta" en vez de a "meta de NÚCLEO en el dominio de un tenant".
export function isRaisenSeoHost(): boolean {
  return RAISEN_HOSTS.has(norm());
}

// Origen canónico de la PLATAFORMA (NÚCLEO). platformUrl() mantiene un link dentro de la plataforma y nunca en
// el host de un tenant: si ya estás en un host NÚCLEO (incl. localhost/vercel) queda relativo; si no, absoluto a
// www.nucleoraisen.com. Útil para links neutros (ej. preview de estilos) que no deben citar el dominio del tenant.
export const PLATFORM_ORIGIN = "https://www.nucleoraisen.com";
export function platformUrl(path: string): string {
  return isRaisenSeoHost() ? path : `${PLATFORM_ORIGIN}${path}`;
}

// Subdominio del Directorio (marketplace de profesionales): superficie propia servida por el MISMO app.
// Server/cliente la detectan por host; en dev se fuerza con ?scope=directorio (solo cliente). Se evalúa en el
// loader de "/" ANTES de hostKind, para que directorio.nucleoraisen.com no caiga a la rama tenant (fallback).
export function isDirectorioHost(): boolean {
  if (norm() === "directorio.nucleoraisen.com") return true;
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("scope") === "directorio") return true;
  return false;
}

// Qué debe servir la ruta "/" según el host. Se resuelve en el LOADER para que servidor y primer render de
// cliente coincidan: así la landing comercial puede renderizarse en SSR sin provocar hydration mismatch.
//   raisen → landing comercial de NÚCLEO · panel → app.{tenant} (redirige a /login) · tenant → landing white-label
export type HostKind = "raisen" | "panel" | "tenant";
export function hostKind(): HostKind {
  const h = norm();
  if (RAISEN_HOSTS.has(h)) return "raisen";
  return h.startsWith("app.") ? "panel" : "tenant";
}
