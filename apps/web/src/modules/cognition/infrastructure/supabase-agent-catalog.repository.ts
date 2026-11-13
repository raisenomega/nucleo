import { supabase } from "@shared/lib/supabase";
import type { AgentCatalogRepo } from "@cognition/domain/agent-catalog.port";
import type { CatalogAgent, AgentMesa, AgentTier } from "@cognition/domain/agent-catalog.types";

type Row = { code: string; name_es: string; name_en: string; mesa: AgentMesa; description_es: string; description_en?: string | null; model_tier: AgentTier; pricing_monthly: number; icon: string | null };

// Implementación supabase. RLS filtra: catálogo lectura abierta; entitlements por current_tenant().
// select("*") es tolerante: si description_en aún no existe (migración sin aplicar), cae a la descripción ES.
export const supabaseAgentCatalogRepository: AgentCatalogRepo = {
  async list() {
    const { data } = await supabase.from("agents_catalog").select("*").eq("active", true).order("sort_order");
    return ((data as Row[] | null) ?? []).map((r) => ({
      code: r.code, name: r.name_es, nameEn: r.name_en, mesa: r.mesa,
      description: r.description_es, descriptionEn: r.description_en ?? r.description_es,
      modelTier: r.model_tier, pricingMonthly: Number(r.pricing_monthly), icon: r.icon ?? "Bot",
    }));
  },
  async activeCodes() {
    const { data } = await supabase.from("agent_entitlements").select("agent_code").eq("active", true);
    return ((data as { agent_code: string }[] | null) ?? []).map((r) => r.agent_code);
  },
};
