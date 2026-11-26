import { supabase } from "@shared/lib/supabase";
import { createTtlCache } from "@shared/lib/ttl-cache";
import { TTL_MEDIUM_5M } from "@shared/lib/ttl-cache.constants";

export interface LegalPageContent { titleEs: string; titleEn: string; contentEs: string; contentEn: string; }
const cache = createTtlCache<LegalPageContent>(TTL_MEDIUM_5M);
const g = (d: Record<string, unknown>, k: string) => (d[k] as string) ?? "";

// Lee un término adicional del tenant por hostname+slug (RPC migr 86). Cache TTL 5min. null si no existe.
export async function resolveLegalPage(hostname: string, slug: string): Promise<LegalPageContent | null> {
  const key = hostname + "|" + slug;
  const hit = cache.get(key);
  if (hit) return hit;
  const { data } = await supabase.rpc("_public_get_legal_page", { _hostname: hostname, _slug: slug });
  const d = data as Record<string, unknown> | null;
  if (!d || d.status !== "valid") return null;
  const page: LegalPageContent = { titleEs: g(d, "title_es"), titleEn: g(d, "title_en"), contentEs: g(d, "content_es"), contentEn: g(d, "content_en") };
  cache.set(key, page);
  return page;
}
