// Habilidades (toggles + tope de auto-envío) del Agente Web. Puerto para inyección (application no importa infra).
export type WebAgentSkills = { vision: boolean; quote: boolean; cap: number };

export interface IWebAgentSkillsRepository {
  get(): Promise<WebAgentSkills>;
  save(vision: boolean, quote: boolean): Promise<void>;
  saveCap(cap: number): Promise<void>;
}
