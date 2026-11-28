import { defineHandler, getRequestHost, getRequestHeader } from "h3";
import { trackAiCrawl } from "@shared/analytics/track-server";

const RAISEN = new Set(["nucleoraisen.com", "www.nucleoraisen.com", "nucleo-blush.vercel.app", "localhost"]);
const BASE = "https://www.nucleoraisen.com";

// G8-8: escape XML de la URL (puede traer slugs de catálogo del tenant con & < > " ').
const xmlEsc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c] as string));
const url = (loc: string, freq: string, pri: string, lastmod?: string, alt = false) => {
  const L = xmlEsc(loc);
  return `  <url>\n    <loc>${L}</loc>\n` +
  (alt ? `    <xhtml:link rel="alternate" hreflang="es" href="${L}"/>\n` +
         `    <xhtml:link rel="alternate" hreflang="en" href="${L}?lang=en"/>\n` +
         `    <xhtml:link rel="alternate" hreflang="x-default" href="${L}"/>\n` : "") +
  (lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : "") +
  `    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>`;
};

// Legales activas desde la DB (marketing_legal_pages tiene RLS pública de lectura → basta la anon key).
async function legalUrls(): Promise<string> {
  const base = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  try {
    const res = await fetch(`${base}/rest/v1/marketing_legal_pages?select=slug,updated_at&is_active=eq.true&order=slug`, {
      headers: { apikey: key as string, authorization: `Bearer ${key}` },
    });
    const rows = await res.json() as { slug: string; updated_at: string | null }[];
    if (!Array.isArray(rows)) return "";
    return rows.map((r) => "\n" + url(`${BASE}/legal/${r.slug}`, "yearly", "0.3", r.updated_at?.slice(0, 10))).join("");
  } catch { return ""; } // sin DB, el sitemap sigue siendo válido con las rutas estáticas
}

// Campañas publicadas del SENTINELA (…00a1 = plataforma). RLS pública de lectura solo para publicadas → anon key.
// Sitemap por-tenant se difiere (el tráfico de ads llega por el anuncio, no por búsqueda) — solo el sentinela acá.
async function campaignUrls(): Promise<string> {
  const base = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  try {
    const res = await fetch(`${base}/rest/v1/campaign_pages?select=slug,updated_at&tenant_id=eq.00000000-0000-0000-0000-0000000000a1&is_published=eq.true&order=slug`, {
      headers: { apikey: key as string, authorization: `Bearer ${key}` },
    });
    const rows = await res.json() as { slug: string; updated_at: string | null }[];
    if (!Array.isArray(rows)) return "";
    return rows.map((r) => "\n" + url(`${BASE}/c/${r.slug}`, "monthly", "0.6", r.updated_at?.slice(0, 10))).join("");
  } catch { return ""; }
}

// Sitemap del landing de un TENANT: URLs desde _public_get_landing_sitemap (home + catálogo + FAQ + productos/
// servicios/paquetes activos). Host canónico = www.{dominio}. 404 si el tenant no resuelve o no tiene landing.
async function tenantSitemap(host: string): Promise<Response> {
  const base = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  const canon = `https://www.${host.replace(/^(www\.|app\.)/, "")}`;
  try {
    const res = await fetch(`${base}/rest/v1/rpc/_public_get_landing_sitemap`, {
      method: "POST", headers: { apikey: key as string, authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ _hostname: host }),
    });
    const data = await res.json() as { urls?: { loc: string; priority: number; changefreq: string; lastmod?: string }[] };
    if (!Array.isArray(data?.urls) || !data.urls.length) return new Response("Not found", { status: 404 });
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      data.urls.map((u) => url(`${canon}${u.loc}`, u.changefreq, String(u.priority), u.lastmod?.slice(0, 10))).join("\n") +
      `\n</urlset>\n`;
    return new Response(body, { status: 200, headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400" } });
  } catch { return new Response("Not found", { status: 404 }); }
}

// sitemap.xml: dominio comercial → sitemap de NÚCLEO; dominio de tenant → sitemap propio (migr 323).
export default defineHandler(async (event) => {
  const host = (getRequestHost(event) || "").split(":")[0]?.toLowerCase() ?? "";
  if (!RAISEN.has(host)) {
    void trackAiCrawl({ user_agent: getRequestHeader(event, "user-agent"), host, path: "/sitemap.xml", resource: "sitemap" });
    return tenantSitemap(host);
  }
  void trackAiCrawl({ user_agent: getRequestHeader(event, "user-agent"), host, path: "/sitemap.xml", resource: "sitemap" });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${url(`${BASE}/`, "weekly", "1.0", undefined, true)}
${url(`${BASE}/demo`, "monthly", "0.8")}${await campaignUrls()}${await legalUrls()}
</urlset>
`;
  return new Response(body, {
    status: 200,
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400" },
  });
});
