import { supabase } from "@shared/lib/supabase";
import type { AgentChatRepo, ChatResult, AgentSession, ChatMsg } from "@cognition/domain/agent-chat.types";

// Invoca la Edge Function + lee hilos/mensajes (RLS por tenant). Nunca lanza.
export const supabaseAgentChatRepository: AgentChatRepo = {
  async send(agentCode, sessionId, text): Promise<ChatResult> {
    const { data, error } = await supabase.functions.invoke("agent-chat", {
      body: { agent_code: agentCode, session_id: sessionId, text },
    });
    if (error) return { ok: false, error: error.message };
    const d = (data ?? {}) as { session_id?: string; reply?: string; error?: string };
    if (d.error || !d.session_id) return { ok: false, error: d.error ?? "sin respuesta" };
    return { ok: true, sessionId: d.session_id, reply: d.reply ?? "" };
  },
  async listSessions(agentCode): Promise<AgentSession[]> {
    const { data } = await supabase.from("agent_sessions").select("id,title,last_active_at")
      .eq("agent_code", agentCode).eq("archived", false).order("last_active_at", { ascending: false }).limit(50);
    return ((data as { id: string; title: string | null; last_active_at: string }[] | null) ?? [])
      .map((r) => ({ id: r.id, title: r.title, lastActiveAt: r.last_active_at }));
  },
  async loadMessages(sessionId): Promise<ChatMsg[]> {
    const { data } = await supabase.from("agent_messages").select("role,content")
      .eq("session_id", sessionId).in("role", ["user", "assistant"]).order("created_at");
    return ((data as { role: "user" | "assistant"; content: string | null }[] | null) ?? [])
      .map((r) => ({ role: r.role, content: r.content ?? "" }));
  },
  async renameSession(sessionId, title): Promise<void> {
    await supabase.rpc("agent_rename_session", { p_session_id: sessionId, p_title: title });
  },
  async deleteSession(sessionId): Promise<void> {
    await supabase.rpc("agent_delete_session", { p_session_id: sessionId });
  },
};
