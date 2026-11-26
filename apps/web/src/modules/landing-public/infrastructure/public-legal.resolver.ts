import { supabase } from "@shared/lib/supabase";
import { createTtlCache } from "@shared/lib/ttl-cache";
import { TTL_MEDIUM_5M } from "@shared/lib/ttl-cache.constants";
import type { TenantLegal } from "@landing-public/domain/tenant-legal.types";

const cache = createTtlCache<TenantLegal>(TTL_MEDIUM_5M);
const g = (d: Record<string, unknown>, k: string) => (d[k] as string) ?? "";

// Lee las 4 políticas legales (markdown ES/EN) del tenant resuelto por hostname (RPC migr 85). Cache TTL 5min.
export async function resolveTenantLegal(hostname: string): Promise<TenantLegal | null> {
  const hit = cache.get(hostname);
  if (hit) return hit;
  const { data } = await supabase.rpc("_public_get_landing_legal", { _hostname: hostname });
  const d = data as Record<string, unknown> | null;
  if (!d || d.status !== "valid") return null;
  const legal: TenantLegal = {
    termsEs: g(d, "terms_es"), termsEn: g(d, "terms_en"),
    privacyEs: g(d, "privacy_es"), privacyEn: g(d, "privacy_en"),
    dataEs: g(d, "data_es"), dataEn: g(d, "data_en"),
    refundEs: g(d, "refund_es"), refundEn: g(d, "refund_en"),
  };
  cache.set(hostname, legal);
  return legal;
}
