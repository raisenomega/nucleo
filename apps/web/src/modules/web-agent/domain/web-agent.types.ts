// Agente Web (vendedor_web) — Identidad por tenant. Dominio puro (sin Supabase/React).
export type WebAgentIdentity = {
  displayName: string;
  avatarPath: string | null;
  avatarUrl: string | null;
};

export interface IWebAgentRepository {
  getIdentity(): Promise<WebAgentIdentity>;
  saveIdentity(displayName: string, avatarPath: string | null): Promise<void>;
}
