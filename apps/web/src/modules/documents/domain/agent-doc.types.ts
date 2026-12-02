// Documentos (PDF) generados por los agentes, persistidos en Documentos → vista "Agentes". Puros.
export type AgentDocType = "report" | "artifact" | "metrics";

export interface AgentDocMeta {
  title: string;
  fileName: string;
  docType: AgentDocType;
  mesa?: string | null;      // mesa del agente (null = informe de Junta, cross-agente)
  agentCode?: string | null; // código de agents_catalog (null = consolidado)
}

export interface AgentDoc {
  readonly id: string; readonly title: string; readonly fileName: string;
  readonly docType: AgentDocType; readonly mesa: string | null;
  readonly agentCode: string | null; readonly filePath: string; readonly createdAt: string;
}

export interface IAgentDocRepository {
  save(tenantId: string, blob: Blob, meta: AgentDocMeta): Promise<boolean>;
  list(): Promise<AgentDoc[]>;
  signedUrl(path: string, expiresIn?: number): Promise<string | null>;
}
