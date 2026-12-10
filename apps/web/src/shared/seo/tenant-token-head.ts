import { fetchTenantSeo, type TenantSeo } from "@shared/seo/tenant-seo.repository";
import { currentHost } from "@shared/seo/host";
import { currentLang } from "@shared/seo/lang";

// Head SSR de documentos PRIVADOS servidos por token en el dominio del tenant (/aprobar, /orden, /factura).
// Reemplaza a noindexHead, que solo emitía robots y por eso el preview de WhatsApp/Google caía al title "Núcleo"
// + favicon "N" del root. Aquí: NOINDEX + marca del TENANT (title, og:image=logo, favicon). Nunca marca de NÚCLEO.

// Resuelve la marca por host (una página de token SIEMPRE es tenant-facing → sin el guard hostKind de loadTenantSeo).
// En cliente devuelve null: el head ya viajó en el HTML del SSR.
export async function loadTokenSeo(): Promise<TenantSeo | null> {
  if (typeof window !== "undefined") return null;
  return fetchTenantSeo(currentHost(), currentLang());
}

// Sin marca resuelta → solo noindex (fail-safe: no inventa marca ni filtra NÚCLEO).
export function tenantTokenHead(seo?: TenantSeo | null) {
  const meta: Record<string, string>[] = [{ name: "robots", content: "noindex, nofollow" }];
  const links: Record<string, string>[] = [];
  const brand = seo?.title?.trim();
  if (brand) meta.push({ title: brand }, { property: "og:title", content: brand }, { property: "og:site_name", content: brand });
  if (seo?.image) meta.push({ property: "og:image", content: seo.image }, { name: "twitter:image", content: seo.image });
  if (seo?.favicon) links.push({ rel: "icon", href: seo.favicon });
  return { meta, links };
}
