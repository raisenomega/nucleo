import { supabase } from "@shared/lib/supabase";
import type { AgentAdminRepo, AdminTenant } from "@cognition/domain/agent-admin.types";

type Row = { id: string; legalName: string; slug: string; agents: string[] | null };

// RPCs admin (SECURITY DEFINER, guard is_superadmin): listar tenants con sus agentes activos + set toggle.
export const supabaseAgentAdminRepository: AgentAdminRepo = {
  async listTenants() {
    const { data } = await supabase.rpc("admin_list_tenants");
    return ((data as Row[] | null) ?? []).map((r) => ({ id: r.id, legalName: r.legalName, slug: r.slug, agents: r.agents ?? [] }));
  },
  async setEntitlement(tenantId, agentCode, active) {
    await supabase.rpc("admin_set_agent_entitlement", { p_tenant_id: tenantId, p_agent_code: agentCode, p_active: active });
  },
};
