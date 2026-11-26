import { supabase } from "@shared/lib/supabase";
import { createTtlCache } from "@shared/lib/ttl-cache";
import { TTL_MEDIUM_5M } from "@shared/lib/ttl-cache.constants";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const cache = createTtlCache<PublicBrand>(TTL_MEDIUM_5M);

// Resuelve el tenant público por hostname vía RPC read-only (migr 133). Cache TTL 5min. null si no matchea.
export async function resolvePublicBrand(hostname: string): Promise<PublicBrand | null> {
  const hit = cache.get(hostname);
  if (hit) return hit;
  const { data } = await supabase.rpc("_public_resolve_tenant_by_host", { _hostname: hostname });
  const d = data as Record<string, unknown> | null;
  if (!d || d.status === "error" || !d.tenant_id) return null;
  const s = (d.social_links ?? {}) as Record<string, string | null>;
  const lg = (d.legal ?? {}) as Record<string, boolean>;
  const lx = (d.legal_extra ?? []) as Array<Record<string, unknown>>;
  const brand: PublicBrand = {
    tenantId: d.tenant_id as string, slug: d.slug as string, displayName: d.display_name as string,
    landingEnabled: d.landing_enabled as boolean, stripeEnabled: d.stripe_enabled as boolean,
    defaultLanguage: (d.default_language as string) ?? "es",
    themeVariant: ((d.theme_variant as PublicBrand["themeVariant"]) ?? "auto"),
    primaryColor: d.primary_color as string, accentColor: d.accent_color as string,
    logoUrl: (d.logo_url as string | null) ?? null, faviconUrl: (d.favicon_url as string | null) ?? null,
    contactPhone: (d.contact_phone as string | null) ?? null, contactEmail: (d.contact_email as string | null) ?? null,
    socialLinks: { facebook: s.facebook ?? null, instagram: s.instagram ?? null, youtube: s.youtube ?? null, tiktok: s.tiktok ?? null, linkedin: s.linkedin ?? null, x: s.x ?? null },
    legal: { terms: !!lg.terms, privacy: !!lg.privacy, data: !!lg.data, refund: !!lg.refund },
    legalExtra: lx.map((e) => ({ slug: e.slug as string, titleEs: (e.title_es as string) ?? "", titleEn: (e.title_en as string) ?? "" })),
  };
  cache.set(hostname, brand);
  return brand;
}
