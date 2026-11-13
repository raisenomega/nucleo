import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";

// Puerto del catálogo. domain/ no toca supabase; la implementación vive en infrastructure/.
export interface AgentCatalogRepo {
  list(): Promise<CatalogAgent[]>; // los 21 agentes activos (RLS: lectura abierta del catálogo)
  activeCodes(): Promise<string[]>; // agent_code con entitlement activo para el tenant actual
}
