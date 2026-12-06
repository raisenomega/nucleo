import { supabase } from "@shared/lib/supabase";
import type { ILandingProductsRepository, ProductWithCategory, Result } from "@landing/domain/landing.types";
import { toLandingProduct, fromLandingProductInput, type ProductRow } from "@landing/infrastructure/landing-product.mapper";

const ok = (e: { message: string } | null): Result => (e ? { ok: false, error: e.message } : { ok: true });
const SEL = "id,category_id,slug,sku,name,name_en,short_description,short_description_en,long_description,long_description_en,price,compare_at_price,currency,tax_rate,stripe_price_id,track_inventory,stock_quantity,low_stock_threshold,primary_image_url,gallery_images,video_url,highlights,is_active,is_featured,display_order,attributes,meta_title,meta_title_en,meta_description,meta_description_en,is_published,form_id,cta_label,badge_label,badge_label_en,tenant_landing_categories(name)";

export const supabaseLandingProductsRepository: ILandingProductsRepository = {
  async list(): Promise<ProductWithCategory[]> {
    const { data } = await supabase.from("tenant_landing_products").select(SEL).order("display_order");
    return ((data as ProductRow[] | null) ?? []).map(toLandingProduct);
  },
  async get(id): Promise<ProductWithCategory | null> {
    const { data } = await supabase.from("tenant_landing_products").select(SEL).eq("id", id).maybeSingle();
    return data ? toLandingProduct(data as ProductRow) : null;
  },
  async create(tenantId, input): Promise<Result> {
    return ok((await supabase.from("tenant_landing_products").insert({ tenant_id: tenantId, ...fromLandingProductInput(input) })).error);
  },
  async update(id, input): Promise<Result> {
    return ok((await supabase.from("tenant_landing_products").update(fromLandingProductInput(input)).eq("id", id)).error);
  },
  async remove(id): Promise<Result> {
    return ok((await supabase.from("tenant_landing_products").delete().eq("id", id)).error);
  },
};

// Crea/enlaza un inventory_item con SKU para el producto (idempotente). Devuelve {sku, alreadyLinked} o error.
export async function linkProductToInventory(productId: string): Promise<{ sku: string; alreadyLinked: boolean } | { error: string }> {
  const { data, error } = await supabase.rpc("link_product_to_inventory", { _product_id: productId });
  if (error) return { error: error.message };
  const d = (data ?? {}) as { sku?: string; already_linked?: boolean };
  return { sku: d.sku ?? "", alreadyLinked: d.already_linked === true };
}
