// Puerto del panel superadmin de acceso a agentes por tenant. domain/ puro (sin supabase).
export interface AdminTenant {
  readonly id: string;
  readonly legalName: string;
  readonly slug: string;
  readonly agents: readonly string[]; // codes de agentes activos
  readonly demoEnabled: boolean; // modo demo (botón "Ver DEMO" del hero) prendido
  readonly webAgentEnabled: boolean; // switch del agente web del landing (vendedor_web) prendido
}

export interface AgentAdminRepo {
  listTenants(): Promise<AdminTenant[]>;
  setEntitlement(tenantId: string, agentCode: string, active: boolean): Promise<void>;
  setDemo(tenantId: string, enabled: boolean): Promise<void>;
  setWebAgent(tenantId: string, enabled: boolean): Promise<void>;
}
