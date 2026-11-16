// Tipos + puerto del chat del Agent Center. domain/ no toca supabase ni la Edge Function.

export interface ChatMsg {
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly id?: string | null;        // id del mensaje (para feedback)
  readonly feedback?: number | null;  // 1 (👍) / -1 (👎) / null
  readonly report?: boolean;          // true = Informe de Junta persistido (render especial por mesa)
}

export interface AgentSession {
  readonly id: string;
  readonly title: string | null;
  readonly lastActiveAt: string;
  readonly folderId: string | null;
  readonly pinned: boolean;
}

export interface AgentFolder {
  readonly id: string;
  readonly name: string;
}

export interface AgentDoc {
  readonly name: string;
  readonly mediaType: string; // p. ej. application/pdf
  readonly data: string;      // base64 (sin prefijo data:)
}

export type ChatResult =
  | { ok: true; sessionId: string; reply: string; messageId: string | null }
  | { ok: false; error: string };

export interface AgentChatRepo {
  send(agentCode: string, sessionId: string | null, text: string, doc?: AgentDoc, mode?: string, search?: boolean, locale?: string): Promise<ChatResult>;
  saveBoard(topic: string, md: string): Promise<string>; // Mesa Colectiva: persiste el hilo reabrible (board_start_session + reply)
  judgeBoard(sessionId: string, doc: string): Promise<string>; // COO-Juez de la Mesa (solo-dueño): puntúa + persiste 'mesa-judge'
  loadBoardJudge(sessionId: string): Promise<string>;          // último veredicto 'mesa-judge' de la sesión
  listSessions(agentCode: string): Promise<AgentSession[]>;
  loadMessages(sessionId: string): Promise<ChatMsg[]>;
  renameSession(sessionId: string, title: string): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
  togglePin(sessionId: string, pinned: boolean): Promise<void>;
  listFolders(agentCode: string): Promise<AgentFolder[]>;
  createFolder(agentCode: string, name: string): Promise<void>;
  moveSession(sessionId: string, folderId: string | null): Promise<void>;
  feedback(messageId: string, value: number): Promise<void>;
}
