// Agente Web (vendedor_web) — Identidad por tenant. Dominio puro (sin Supabase/React).
export type WebAgentIdentity = {
  displayName: string;
  avatarPath: string | null;
  avatarUrl: string | null;
};

// Autonomía del agente (Fase G.1): supervisado (default) vs autónomo + canales de auto-envío.
export type AutonomyMode = "supervised" | "autonomous";
export type AutonomyChannel = "email" | "whatsapp";
export type WebAgentAutonomy = { mode: AutonomyMode; channels: AutonomyChannel[] };

export interface IWebAgentRepository {
  getIdentity(): Promise<WebAgentIdentity>;
  saveIdentity(displayName: string, avatarPath: string | null): Promise<void>;
  getAutonomy(): Promise<WebAgentAutonomy>;
  saveAutonomy(mode: AutonomyMode, channels: AutonomyChannel[]): Promise<void>;
}
