import { supabase } from "@shared/lib/supabase";
import type { AgentAdminRepo } from "@cognition/domain/agent-admin.types";

type Row = { id: string; legalName: string; slug: string; agents: string[] | null; isDemo: boolean | null; webAgentEnabled: boolean | null };

// RPCs admin (SECURITY DEFINER, guard is_superadmin): listar tenants con sus agentes activos + toggles.
export const supabaseAgentAdminRepository: AgentAdminRepo = {
  async listTenants() {
    const { data } = await supabase.rpc("admin_list_tenants");
    return ((data as Row[] | null) ?? []).map((r) => ({ id: r.id, legalName: r.legalName, slug: r.slug, agents: r.agents ?? [], demoEnabled: !!r.isDemo, webAgentEnabled: r.webAgentEnabled !== false }));
  },
  async setEntitlement(tenantId, agentCode, active) {
    await supabase.rpc("admin_set_agent_entitlement", { p_tenant_id: tenantId, p_agent_code: agentCode, p_active: active });
  },
  async setDemo(tenantId, enabled) {
    await supabase.rpc("admin_set_tenant_demo", { p_tenant_id: tenantId, p_enabled: enabled });
  },
  async setWebAgent(tenantId, enabled) {
    await supabase.rpc("admin_set_web_agent", { p_tenant_id: tenantId, p_enabled: enabled });
  },
};
