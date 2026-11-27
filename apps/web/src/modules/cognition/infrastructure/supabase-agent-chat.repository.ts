import { supabase } from "@shared/lib/supabase";
import type { AgentChatRepo, ChatResult, AgentSession, AgentFolder, ChatMsg } from "@cognition/domain/agent-chat.types";

type SRow = { id: string; title: string | null; last_active_at: string; folder_id: string | null; pinned: boolean };
type MRow = { id: string; role: "user" | "assistant"; content: string | null; feedback: number | null; model: string | null };

export const supabaseAgentChatRepository: AgentChatRepo = {
  async send(agentCode, sessionId, text, doc, mode, search, locale): Promise<ChatResult> {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { agent_code: agentCode, session_id: sessionId, text, doc, mode, search, locale } });
    if (error) {
      // Si la Edge respondió no-2xx, supabase-js guarda el Response en .context: leemos el error real.
      const res = (error as { context?: Response }).context;
      const body = res && typeof res.json === "function" ? await res.json().catch(() => null) : null;
      return { ok: false, error: (body as { error?: string } | null)?.error ?? error.message };
    }
    const d = (data ?? {}) as { session_id?: string; reply?: string; message_id?: string; error?: string };
    if (d.error === "ai_not_configured_tenant") return { ok: false, error: locale === "en"
      ? "The AI Agents aren't set up yet. Connect your own Claude API key in Settings → Payments → AI Agents · Claude to turn them on."
      : "Los Agentes IA aún no están activados. Conecta tu propia API key de Claude en Config → Métodos de pago → Agentes IA · Claude para encenderlos." };
    if (d.error || !d.session_id) return { ok: false, error: d.error ?? "sin respuesta" };
    return { ok: true, sessionId: d.session_id, reply: d.reply ?? "", messageId: d.message_id ?? null };
  },
  async listSessions(agentCode): Promise<AgentSession[]> {
    const { data } = await supabase.from("agent_sessions").select("id,title,last_active_at,folder_id,pinned")
      .eq("agent_code", agentCode).eq("archived", false).order("pinned", { ascending: false }).order("last_active_at", { ascending: false }).limit(50);
    return ((data as SRow[] | null) ?? []).map((r) => ({ id: r.id, title: r.title, lastActiveAt: r.last_active_at, folderId: r.folder_id, pinned: r.pinned }));
  },
  async loadMessages(sessionId): Promise<ChatMsg[]> {
    const { data } = await supabase.from("agent_messages").select("id,role,content,feedback,model")
      .eq("session_id", sessionId).in("role", ["user", "assistant"]).order("created_at");
    return ((data as MRow[] | null) ?? []).map((r) => ({ role: r.role, content: r.content ?? "", id: r.id, feedback: r.feedback, report: r.model === "junta-report" }));
  },
  async renameSession(sessionId, title): Promise<void> { await supabase.rpc("agent_rename_session", { p_session_id: sessionId, p_title: title }); },
  async deleteSession(sessionId): Promise<void> { await supabase.rpc("agent_delete_session", { p_session_id: sessionId }); },
  async togglePin(sessionId, pinned): Promise<void> { await supabase.rpc("agent_toggle_pin", { p_session_id: sessionId, p_pinned: pinned }); },
  async listFolders(agentCode): Promise<AgentFolder[]> {
    const { data } = await supabase.from("agent_folders").select("id,name").eq("agent_code", agentCode).order("name");
    return ((data as AgentFolder[] | null) ?? []);
  },
  async createFolder(agentCode, name): Promise<void> { await supabase.rpc("agent_create_folder", { p_agent_code: agentCode, p_name: name }); },
  async moveSession(sessionId, folderId): Promise<void> { await supabase.rpc("agent_move_session", { p_session_id: sessionId, p_folder_id: folderId }); },
  async feedback(messageId, value): Promise<void> { await supabase.rpc("agent_feedback", { p_message_id: messageId, p_value: value }); },
  async saveBoard(topic, md): Promise<string> {
    // Mesa Colectiva: crea el hilo (RPC sin gate de catálogo) y guarda el documento consolidado como respuesta.
    const { data, error } = await supabase.rpc("board_start_session", { p_topic: topic });
    if (error) { console.error("saveBoard: board_start_session falló:", error.message); return ""; } // no persiste → se ve el porqué
    const sid = String(data ?? "");
    if (sid) await supabase.rpc("agent_record_reply", { p_session_id: sid, p_text: md, p_model: "mesa-board", p_tokens_in: null, p_tokens_out: null, p_cost: null });
    return sid;
  },
  async judgeBoard(sessionId, doc): Promise<string> {
    // COO-Juez de la Mesa (solo-dueño): puntúa el doc en el Edge y persiste el veredicto como mensaje 'mesa-judge'.
    const { data } = await supabase.functions.invoke("agent-chat", { body: { report: "board_judge", text: doc } });
    const v = (data as { reply?: string } | null)?.reply ?? "";
    if (v && sessionId) {
      await supabase.rpc("agent_record_reply", { p_session_id: sessionId, p_text: v, p_model: "mesa-judge", p_tokens_in: null, p_tokens_out: null, p_cost: null });
      let j: { total?: number } | null = null;
      try { j = JSON.parse(v); } catch { j = null; } // también al scorecard solo-dueño (Rendimiento de Agentes)
      if (j) await supabase.rpc("record_board_quality", { p_session_id: sessionId, p_total: Number(j.total) || 0, p_json: j });
    }
    return v;
  },
  async loadBoardJudge(sessionId): Promise<string> {
    const { data } = await supabase.from("agent_messages").select("content").eq("session_id", sessionId).eq("model", "mesa-judge").order("created_at", { ascending: false }).limit(1).maybeSingle();
    return (data as { content?: string } | null)?.content ?? "";
  },
};
