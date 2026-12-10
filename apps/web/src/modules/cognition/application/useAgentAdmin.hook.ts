import { useCallback, useEffect, useState } from "react";
import type { AgentAdminRepo, AdminTenant } from "@cognition/domain/agent-admin.types";
import type { AgentCatalogRepo } from "@cognition/domain/agent-catalog.port";
import type { CatalogAgent } from "@cognition/domain/agent-catalog.types";

// Carga tenants (con sus agentes activos) + el catálogo (21). setEnt togglea y refresca. Superadmin.
export function useAgentAdmin(repo: AgentAdminRepo, catalog: AgentCatalogRepo) {
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [agents, setAgents] = useState<CatalogAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(() => { void repo.listTenants().then(setTenants); }, [repo]);
  useEffect(() => {
    let on = true;
    void Promise.all([repo.listTenants(), catalog.list()]).then(([t, a]) => {
      if (!on) return; setTenants(t); setAgents(a); setLoading(false);
    });
    return () => { on = false; };
  }, [repo, catalog]);
  const setEnt = async (tenantId: string, code: string, active: boolean) => {
    await repo.setEntitlement(tenantId, code, active); refresh();
  };
  const setDemo = async (tenantId: string, enabled: boolean) => {
    await repo.setDemo(tenantId, enabled); refresh();
  };
  const setWeb = async (tenantId: string, enabled: boolean) => {
    await repo.setWebAgent(tenantId, enabled); refresh();
  };
  return { tenants, agents, loading, setEnt, setDemo, setWeb };
}
