// Tipos + puerto del chat del Agent Center. domain/ no toca supabase ni la Edge Function.

export interface ChatMsg {
  readonly role: "user" | "assistant";
  readonly content: string;
}

export type ChatResult =
  | { ok: true; sessionId: string; reply: string }
  | { ok: false; error: string };

export interface AgentChatRepo {
  // Envía un turno al receptor (Edge Function agent-chat). Nunca lanza: devuelve ChatResult.
  send(agentCode: string, sessionId: string | null, text: string): Promise<ChatResult>;
}
