import { defineHandler, getRequestHost, getRequestURL } from "h3";

// Favicon dinámico por HOST (sello duro White-label). /favicon.ico y /favicon.svg ya no son estáticos: aquí se
// resuelve el tenant por su dominio y se redirige a SU favicon (o logo). Dominio Raisen o sin marca → el de
// NÚCLEO. Esto sella el favicon en navegador, WhatsApp y Google SIN depender del JS de cliente ni de la
// precedencia de <link rel=icon> (el crawler pide /favicon.ico de la raíz por convención, y antes era la "N").
const NUCLEO_SVG = "/icons/nucleo-favicon.svg";
const NUCLEO_ICO = "/icons/nucleo-favicon.ico";
const RAISEN = new Set(["nucleoraisen.com", "www.nucleoraisen.com", "nucleo-blush.vercel.app", "localhost"]);

// Reusa el RPC de resolución por host (mismo que el manifest): devuelve favicon_url + logo_url, sin rate-limit
// agresivo. Sin tenant con landing → null → cae al ícono de NÚCLEO (fail-safe, nunca sin favicon).
async function tenantIcon(host: string): Promise<string | null> {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/_public_resolve_tenant_by_host`, {
      method: "POST", headers: { apikey: key as string, authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ _hostname: host }),
    });
    const d = await res.json() as { status?: string; favicon_url?: string | null; logo_url?: string | null } | null;
    if (d && !d.status) return (d.favicon_url?.trim() || d.logo_url?.trim()) || null;
    return null;
  } catch { return null; }
}

const redirect = (location: string) => new Response(null, {
  status: 302,
  headers: { location, "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
});

export default defineHandler(async (event) => {
  const raw = (getRequestHost(event) || "").split(":")[0]?.toLowerCase() ?? "";
  const nucleo = getRequestURL(event).pathname.endsWith(".ico") ? NUCLEO_ICO : NUCLEO_SVG;
  if (RAISEN.has(raw) || RAISEN.has(raw.replace(/^www\./, ""))) return redirect(nucleo);
  const icon = await tenantIcon(raw.replace(/^www\./, ""));
  return redirect(icon ?? nucleo);
});
