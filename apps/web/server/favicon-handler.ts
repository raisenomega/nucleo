import { defineHandler, getRequestHost, getRequestURL } from "h3";

// Favicon dinámico por HOST (sello duro White-label). /favicon.ico y /favicon.svg se resuelven por dominio:
// favicon del tenant → su logo → favicon GENERADO con su inicial sobre su color (INFO-3) → NÚCLEO (fail-safe).
// Dominio Raisen o sin tenant con landing → el ícono de NÚCLEO. El crawler pide /favicon.ico por convención.
const NUCLEO_SVG = "/icons/nucleo-favicon.svg";
const NUCLEO_ICO = "/icons/nucleo-favicon.ico";
const RAISEN = new Set(["nucleoraisen.com", "www.nucleoraisen.com", "nucleo-blush.vercel.app", "localhost"]);

type Meta = { icon: string | null; name: string; color: string };

// Reusa el RPC de resolución por host (mismo que el manifest): favicon_url + logo_url + display_name + primary_color.
async function tenantMeta(host: string): Promise<Meta | null> {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/_public_resolve_tenant_by_host`, {
      method: "POST", headers: { apikey: key as string, authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ _hostname: host }),
    });
    const d = await res.json() as { status?: string; favicon_url?: string | null; logo_url?: string | null; display_name?: string | null; primary_color?: string | null } | null;
    if (d && !d.status) return { icon: (d.favicon_url?.trim() || d.logo_url?.trim()) || null, name: (d.display_name ?? "").trim(), color: (d.primary_color ?? "").trim() };
    return null;
  } catch { return null; }
}

const redirect = (location: string) => new Response(null, {
  status: 302,
  headers: { location, "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
});

// Favicon generado: inicial del tenant sobre su color de marca (hex validado; si no, neutro). Evita filtrar la "N"
// de NÚCLEO a un dominio de tenant que aún no subió favicon ni logo. Inicial saneada (sin chars que rompan el SVG).
function letterIcon(name: string, color: string): Response | null {
  const letter = ([...name][0] ?? "").toUpperCase().replace(/[<>&"'/]/g, "");
  if (!letter) return null;
  const bg = /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : "#111827";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${bg}"/><text x="32" y="44" font-family="system-ui,-apple-system,sans-serif" font-size="38" font-weight="700" fill="#ffffff" text-anchor="middle">${letter}</text></svg>`;
  return new Response(svg, { status: 200, headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "public, max-age=3600, s-maxage=86400" } });
}

export default defineHandler(async (event) => {
  const raw = (getRequestHost(event) || "").split(":")[0]?.toLowerCase() ?? "";
  const nucleo = getRequestURL(event).pathname.endsWith(".ico") ? NUCLEO_ICO : NUCLEO_SVG;
  if (RAISEN.has(raw) || RAISEN.has(raw.replace(/^www\./, ""))) return redirect(nucleo);
  const meta = await tenantMeta(raw.replace(/^www\./, ""));
  if (!meta) return redirect(nucleo);
  if (meta.icon) return redirect(meta.icon);
  return letterIcon(meta.name, meta.color) ?? redirect(nucleo);
});
