// Informe de Junta: orquestación async por el frontend (1 agente por llamada al Edge). Puros.
export interface ReportItem {
  readonly agentCode: string;
  readonly mesa: string;
  readonly status: string;        // pending | done | error
  readonly resultMd: string | null;
}

export interface ReportJob {
  readonly id: string;
  readonly title: string;
  readonly status: string;        // running | consolidating | done | error
  readonly items: ReportItem[];
  readonly consolidatedMd: string | null;
}

export interface ReportAgentInput { agent_code: string; mesa: string }

export interface AgentReportRepo {
  start(title: string, mesas: string[], agents: ReportAgentInput[]): Promise<string>;
  patch(id: string, items: ReportItem[], status?: string, consolidatedMd?: string): Promise<void>;
  runAgent(agentCode: string, count: number): Promise<string>;      // Edge report:"agent" (count acciones)
  consolidate(title: string, material: string): Promise<string>;    // Edge report:"consolidate"
}
