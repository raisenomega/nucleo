// Tipos + puerto del chat del Agent Center. domain/ no toca supabase ni la Edge Function.

export interface ChatMsg {
  readonly role: "user" | "assistant";
  readonly content: string;
}

export interface AgentSession {
  readonly id: string;
  readonly title: string | null;
  readonly lastActiveAt: string;
  readonly folderId: string | null;
}

export interface AgentFolder {
  readonly id: string;
  readonly name: string;
}

export type ChatResult =
  | { ok: true; sessionId: string; reply: string }
  | { ok: false; error: string };

export interface AgentChatRepo {
  send(agentCode: string, sessionId: string | null, text: string): Promise<ChatResult>;
  listSessions(agentCode: string): Promise<AgentSession[]>;
  loadMessages(sessionId: string): Promise<ChatMsg[]>;
  renameSession(sessionId: string, title: string): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
  listFolders(agentCode: string): Promise<AgentFolder[]>;
  createFolder(agentCode: string, name: string): Promise<void>;
  moveSession(sessionId: string, folderId: string | null): Promise<void>;
}
