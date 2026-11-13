// Puerto del panel superadmin de acceso a agentes por tenant. domain/ puro (sin supabase).
export interface AdminTenant {
  readonly id: string;
  readonly legalName: string;
  readonly slug: string;
  readonly agents: readonly string[]; // codes de agentes activos
}

export interface AgentAdminRepo {
  listTenants(): Promise<AdminTenant[]>;
  setEntitlement(tenantId: string, agentCode: string, active: boolean): Promise<void>;
}
