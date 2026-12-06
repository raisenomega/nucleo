import { supabase } from "@shared/lib/supabase";
import { currentHost } from "@shared/seo/host";

// Nombre del ítem (producto/paquete) para el <title>/og del head SSR de /{kind}/$slug. Reusa los RPC anon de
// detalle que ya existen; sólo se lee el nombre. El og:image (identidad del tenant) lo pone tenant-page-head.
export async function fetchLandingProductName(slug: string, lang: "es" | "en" = "es"): Promise<string | null> {
  const { data } = await supabase.rpc("_public_get_landing_product", { _hostname: currentHost(), _product_slug: slug, _lang: lang });
  return (data as { product?: { name?: string } } | null)?.product?.name ?? null;
}

export async function fetchLandingPackageName(slug: string, lang: "es" | "en" = "es"): Promise<string | null> {
  const { data } = await supabase.rpc("_public_get_landing_package", { _hostname: currentHost(), _package_slug: slug, _lang: lang });
  return (data as { pkg?: { name?: string } } | null)?.pkg?.name ?? null;
}
