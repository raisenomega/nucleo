// Habilidades (toggles) del Agente Web. Contrato de puerto para inyección (application no importa infra).
export type WebAgentSkills = { vision: boolean; quote: boolean };

export interface IWebAgentSkillsRepository {
  get(): Promise<WebAgentSkills>;
  save(vision: boolean, quote: boolean): Promise<void>;
}
