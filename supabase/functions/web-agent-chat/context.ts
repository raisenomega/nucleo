// Contexto DETERMINISTA del negocio para el agente público (vendedor_web). Todo se lee EN VIVO de
// las tablas con service role (bypassa RLS; evita las RPC _public_* que no están grant a service_role).
// Nada se inventa: lo que no esté aquí, el agente dice que lo averigua. Lectura pura, sin escritura.
import type { createClient } from "https://esm.sh/@supabase/supabase-js@2";
type Sb = ReturnType<typeof createClient>;
type Row = Record<string, unknown>;

const s = (v: unknown) => String(v ?? "").trim();
// Campo i18n: en inglés usa <base>_en con fallback a <base>.
const L = (r: Row, base: string, loc: string) => (loc === "en" ? s(r[base + "_en"]) || s(r[base]) : s(r[base]));
const money = (p: unknown, c: unknown) => (p != null && s(p) !== "" ? `${s(c) || "USD"} ${p}` : "");

function itemBlock(r: Row, loc: string, kind: string): string {
  const name = L(r, "name", loc) || "(sin nombre)";
  const price = money(r.price, r.currency);
  const cmp = r.compare_at_price ? ` (antes ${money(r.compare_at_price, r.currency)})` : "";
  const unit = s(r.price_unit) ? ` por ${s(r.price_unit)}` : "";
  const ptype = s(r.pricing_type) && s(r.pricing_type) !== "fixed" ? ` [precio: ${s(r.pricing_type)}]` : "";
  const badge = L(r, "badge_label", loc);
  const head = `### [${kind} id:${s(r.id)}] ${name}${price ? ` — ${price}${unit}${cmp}` : ""}${ptype}${badge ? ` · ${badge}` : ""}`;
  const short = L(r, "short_description", loc);
  const long = L(r, "long_description", loc).slice(0, 600);
  const hl = Array.isArray(r.highlights) ? (r.highlights as unknown[]).map(s).filter(Boolean) : [];
  const feats = (loc === "en" ? r.features_list_en : r.features_list) ?? r.features_list;
  const featArr = Array.isArray(feats) ? (feats as unknown[]).map(s).filter(Boolean) : [];
  const lines = [head];
  if (short) lines.push(short);
  if (long && long !== short) lines.push(long);
  for (const h of [...hl, ...featArr]) lines.push(`- ${h}`);
  return lines.join("\n");
}

function catalogText(products: Row[], services: Row[], packages: Row[], loc: string): string {
  const all = [
    ...services.map((r) => itemBlock(r, loc, "servicio")),
    ...products.map((r) => itemBlock(r, loc, "producto")),
    ...packages.map((r) => itemBlock(r, loc, "paquete")),
  ].slice(0, 60);
  return all.join("\n\n") || "(sin catálogo publicado)";
}

function legalText(cfg: Row | null, loc: string): string {
  if (!cfg) return "";
  const pick = (base: string, label: string) => (cfg[base + "_active"] ? `## ${label}\n${(loc === "en" ? s(cfg[base + "_en"]) || s(cfg[base + "_es"]) : s(cfg[base + "_es"])).slice(0, 2500)}` : "");
  return [pick("legal_terms", "Términos y Condiciones"), pick("legal_privacy", "Privacidad"), pick("legal_data", "Tratamiento de datos"), pick("legal_refund", "Política de devolución/reembolso")].filter(Boolean).join("\n\n");
}

function offerText(o: Row | null, services: Row[], loc: string): string {
  if (!o) return "";
  const names = new Map(services.map((x) => [s(x.id), L(x, "name", loc)]));
  const apps = Array.isArray(o.applicable_services) ? (o.applicable_services as unknown[]).map((id) => names.get(s(id))).filter(Boolean) : [];
  const parts = [`Oferta: ${loc === "en" ? s(o.badge_text_en) || s(o.badge_text_es) : s(o.badge_text_es)}`];
  if (o.hook_price != null) parts.push(`Precio gancho: ${money(o.hook_price, "USD")}`);
  if (o.commitment_cycles) parts.push(`Compromiso: ${o.commitment_cycles} ciclos`);
  if (apps.length) parts.push(`Aplica a: ${apps.join(", ")}`);
  const disc = loc === "en" ? s(o.disclosure_en) || s(o.disclosure_es) : s(o.disclosure_es);
  const terms = loc === "en" ? s(o.terms_en) || s(o.terms_es) : s(o.terms_es);
  if (disc) parts.push(`Aclaración: ${disc}`);
  if (terms) parts.push(`Términos de la oferta: ${terms.slice(0, 1500)}`);
  return parts.join("\n");
}

function businessText(t: Row | null, cfg: Row | null, areas: Row[], forms: Row[], loc: string): string {
  const parts: string[] = [];
  const phone = s(cfg?.public_phone) || s(t?.contact_phone);
  const email = s(cfg?.public_email);
  if (phone) parts.push(`Teléfono: ${phone}`);
  if (email) parts.push(`Email: ${email}`);
  const socials = ["social_facebook", "social_instagram", "social_youtube", "social_tiktok", "social_linkedin", "social_x"].map((k) => s(cfg?.[k])).filter(Boolean);
  if (socials.length) parts.push(`Redes: ${socials.join(" · ")}`);
  if (areas.length) parts.push(`Áreas de servicio: ${areas.map((a) => `${L(a, "name", loc)}${a.extra_charge ? ` (cargo extra ${money(a.extra_charge, "USD")})` : ""}`).filter(Boolean).join(", ")}`);
  const formTerms = forms.map((f) => (loc === "en" ? s(f.terms_en) || s(f.terms_es) : s(f.terms_es))).filter(Boolean);
  if (formTerms.length) parts.push(`Términos de contratación: ${formTerms.join(" | ").slice(0, 1500)}`);
  return parts.join("\n");
}

function tonesText(rows: Row[]): string {
  const act = rows.filter((r) => r.active);
  if (!act.length) return "";
  return act.map((r) => {
    const when = s(r.when_to_use) ? ` — cuándo: ${s(r.when_to_use)}` : "";
    const adn = s(r.adn) ? `\n  ${s(r.adn)}` : "";
    return `- ${s(r.name)}${when}${adn}`;
  }).join("\n");
}

export async function buildContext(sb: Sb, tenantId: string, loc: string): Promise<{ bizName: string; business: string; catalog: string; legal: string; offer: string; tones: string }> {
  const pub = { tenant_id: tenantId, is_active: true } as const;
  const [t, cfg, prod, serv, pack, areas, forms, offer, tones] = await Promise.all([
    sb.from("tenants").select("display_name, legal_name, contact_phone").eq("id", tenantId).maybeSingle(),
    sb.from("tenant_landing_config").select("*").eq("tenant_id", tenantId).maybeSingle(),
    sb.from("tenant_landing_products").select("*").match({ ...pub, is_published: true }),
    sb.from("tenant_landing_services").select("*").match({ ...pub, is_published: true }),
    sb.from("tenant_landing_packages").select("*").match({ ...pub, is_published: true }),
    sb.from("tenant_landing_service_areas").select("*").match(pub),
    sb.from("tenant_order_forms").select("terms_es, terms_en").eq("tenant_id", tenantId),
    sb.from("tenant_landing_offers").select("*").eq("tenant_id", tenantId).eq("is_active", true)
      .or("valid_from.is.null,valid_from.lte." + new Date().toISOString())
      .or("valid_until.is.null,valid_until.gte." + new Date().toISOString())
      .order("display_order").limit(1).maybeSingle(),
    sb.from("web_agent_tones").select("name, when_to_use, adn, active").eq("tenant_id", tenantId).eq("active", true),
  ]);
  const services = (serv.data ?? []) as Row[];
  const tRow = (t.data ?? null) as Row | null;
  return {
    bizName: s(tRow?.display_name) || s(tRow?.legal_name) || "el negocio",
    business: businessText(tRow, (cfg.data ?? null) as Row | null, (areas.data ?? []) as Row[], (forms.data ?? []) as Row[], loc),
    catalog: catalogText((prod.data ?? []) as Row[], services, (pack.data ?? []) as Row[], loc),
    legal: legalText((cfg.data ?? null) as Row | null, loc),
    offer: offerText((offer.data ?? null) as Row | null, services, loc),
    tones: tonesText((tones.data ?? []) as Row[]),
  };
}
