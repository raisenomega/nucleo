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
  runAgent(agentCode: string, count: number, period?: string): Promise<string>; // Edge report:"agent" (count frentes + ventana)
  floor(agentCode: string, period?: string): Promise<string>;       // Edge report:"floor" (piso determinista SIN modelo)
  recordQuality(jobId: string): Promise<void>;                      // RPC record_agent_quality (scorecard determinista persistido)
  judge(agentCode: string, jobId: string): Promise<string>;         // Edge report:"judge" (COO-Juez cualitativo, solo-dueño)
  board(agentCode: string, topic: string, round: number, locale?: string, roster?: string[]): Promise<string>; // Edge report:"board" (pizarrón A2A: aporta plano)
  plan(topic: string, roster: string[], locale?: string): Promise<string[]>; // Edge report:"plan" (COO planifica la ronda 2)
  consolidateMesa(title: string, mesa: string, material: string): Promise<string>; // Edge report:"mesa" (nivel 1)
  close(title: string, material: string): Promise<string>;          // Edge report:"close" (nivel 2, cierre CEO)
  brief(title: string, material: string): Promise<string>;          // Edge report:"brief" (resumen ejecutivo BLUF)
  intel(material: string): Promise<string>;                         // Edge report:"intel" (inteligencia externa, web search)
  businessName(): Promise<string>;                                   // razón social del tenant (portada)
  jurisdiction(): Promise<string>;                                   // país fiscal del tenant (settings.fiscal_country)
  startTurn(sessionId: string | null, userText: string): Promise<string>; // persiste el turno del usuario → session_id
  recordReport(sessionId: string, md: string): Promise<void>;       // persiste el informe como mensaje assistant
}
