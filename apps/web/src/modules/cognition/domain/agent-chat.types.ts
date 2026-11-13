// Tipos + puerto del chat del Agent Center. domain/ no toca supabase ni la Edge Function.

export interface ChatMsg {
  readonly role: "user" | "assistant";
  readonly content: string;
}

export interface AgentSession {
  readonly id: string;
  readonly title: string | null;
  readonly lastActiveAt: string;
}

export type ChatResult =
  | { ok: true; sessionId: string; reply: string }
  | { ok: false; error: string };

export interface AgentChatRepo {
  // Envía un turno al receptor (Edge Function agent-chat). Nunca lanza.
  send(agentCode: string, sessionId: string | null, text: string): Promise<ChatResult>;
  // Hilos (sesiones) del agente para el tenant actual (RLS).
  listSessions(agentCode: string): Promise<AgentSession[]>;
  // Mensajes de un hilo (para retomarlo).
  loadMessages(sessionId: string): Promise<ChatMsg[]>;
  renameSession(sessionId: string, title: string): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
}
