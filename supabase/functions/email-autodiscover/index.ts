// email-autodiscover · dado un correo, detecta los servidores IMAP/SMTP del dominio por DNS/autoconfig.
// Orden: (1) Thunderbird ISPDB por dominio, (2) MX vía DNS-over-HTTPS + mapa de proveedores, (3) adivinar imap./smtp.
// NO toca secretos ni BD. Lo llama el panel "Correo corporativo" para autollenar el formulario; el usuario solo pone la clave.

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

type Found = { imap_host: string; imap_port: number; smtp_host: string; smtp_port: number; provider: string; source: string };

// Proveedores por patrón en el host MX. SMTP 465 por defecto; Microsoft 365 usa 587 (STARTTLS submission).
const PROVIDERS: { re: RegExp; label: string; imap: string; ip: number; smtp: string; sp: number }[] = [
  { re: /hostinger/, label: "Hostinger", imap: "imap.hostinger.com", ip: 993, smtp: "smtp.hostinger.com", sp: 465 },
  { re: /titan/, label: "Titan Email", imap: "imap.titan.email", ip: 993, smtp: "smtp.titan.email", sp: 465 },
  { re: /zoho/, label: "Zoho Mail", imap: "imap.zoho.com", ip: 993, smtp: "smtp.zoho.com", sp: 465 },
  { re: /(google|googlemail|gmail)/, label: "Google", imap: "imap.gmail.com", ip: 993, smtp: "smtp.gmail.com", sp: 465 },
  { re: /(outlook|office365|protection\.outlook)/, label: "Microsoft 365", imap: "outlook.office365.com", ip: 993, smtp: "smtp.office365.com", sp: 587 },
  { re: /secureserver/, label: "GoDaddy", imap: "imap.secureserver.net", ip: 993, smtp: "smtpout.secureserver.net", sp: 465 },
  { re: /(ionos|1and1|1und1|kundenserver|perfora)/, label: "IONOS", imap: "imap.ionos.com", ip: 993, smtp: "smtp.ionos.com", sp: 465 },
  { re: /yandex/, label: "Yandex", imap: "imap.yandex.com", ip: 993, smtp: "smtp.yandex.com", sp: 465 },
];

const tag = (xml: string, name: string): string => {
  const m = xml.match(new RegExp(`<${name}>([^<]+)</${name}>`, "i"));
  return m && m[1] ? m[1].trim() : "";
};

// (1) Thunderbird ISPDB: config para dominios públicos conocidos (gmail.com, outlook.com, zoho.com, icloud.com…).
async function fromIspdb(domain: string): Promise<Found | null> {
  try {
    const r = await fetch(`https://autoconfig.thunderbird.net/v1.1/${domain}`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const xml = await r.text();
    const inc = xml.match(/<incomingServer type="imap">[\s\S]*?<\/incomingServer>/i)?.[0] ?? "";
    const out = xml.match(/<outgoingServer type="smtp">[\s\S]*?<\/outgoingServer>/i)?.[0] ?? "";
    const ih = tag(inc, "hostname");
    if (!ih) return null;
    return {
      imap_host: ih, imap_port: Number(tag(inc, "port")) || 993,
      smtp_host: tag(out, "hostname") || `smtp.${domain}`, smtp_port: Number(tag(out, "port")) || 465,
      provider: domain, source: "autoconfig",
    };
  } catch { return null; }
}

// (2) MX vía DNS-over-HTTPS (dns.google) → deducir proveedor por patrón del host MX.
async function fromMx(domain: string): Promise<Found | null> {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${domain}&type=MX`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const j = await r.json() as { Answer?: { data: string }[] };
    const hosts = (j.Answer ?? []).map((a) => (a.data.split(/\s+/).pop() ?? "").replace(/\.$/, "").toLowerCase());
    for (const h of hosts) {
      const p = PROVIDERS.find((x) => x.re.test(h));
      if (p) return { imap_host: p.imap, imap_port: p.ip, smtp_host: p.smtp, smtp_port: p.sp, provider: p.label, source: "mx" };
    }
    return null;
  } catch { return null; }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const body = await req.json().catch(() => ({})) as { email?: string };
    const domain = String(body.email ?? "").split("@")[1]?.trim().toLowerCase() ?? "";
    if (!domain || !domain.includes(".")) return json({ error: "email inválido" }, 400);
    const hit: Found = (await fromIspdb(domain)) ?? (await fromMx(domain)) ?? {
      imap_host: `imap.${domain}`, imap_port: 993, smtp_host: `smtp.${domain}`, smtp_port: 465,
      provider: domain, source: "guess",
    };
    return json(hit);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
