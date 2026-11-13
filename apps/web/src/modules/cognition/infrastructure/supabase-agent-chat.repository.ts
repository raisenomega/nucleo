import { supabase } from "@shared/lib/supabase";
import type { AgentChatRepo, ChatResult } from "@cognition/domain/agent-chat.types";

// Invoca la Edge Function agent-chat (lleva el JWT del usuario → RLS). Nunca lanza.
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
};
