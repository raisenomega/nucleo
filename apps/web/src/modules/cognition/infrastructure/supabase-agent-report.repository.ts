import { supabase } from "@shared/lib/supabase";
import type { AgentReportRepo, ReportItem } from "@cognition/domain/agent-report.types";

const toJson = (i: ReportItem) => ({ agent_code: i.agentCode, mesa: i.mesa, status: i.status, result_md: i.resultMd });
const reply = (data: unknown, error: { message: string } | null): string =>
  error ? `(error: ${error.message})` : ((data as { reply?: string } | null)?.reply ?? "(sin respuesta)");

// start/patch via RPC (guard is_ceo_or_above); runAgent/consolidate via el Edge (modos report).
export const supabaseAgentReportRepository: AgentReportRepo = {
  async start(title, mesas, agents) {
    const { data } = await supabase.rpc("start_agent_report", { p_title: title, p_mesas: mesas, p_agents: agents });
    return String(data ?? "");
  },
  async patch(id, items, status, consolidatedMd) {
    await supabase.rpc("patch_agent_report", {
      p_id: id, p_items: items.map(toJson), p_status: status ?? null, p_consolidated_md: consolidatedMd ?? null,
    });
  },
  async runAgent(agentCode, count, period) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "agent", agent_code: agentCode, count, period } });
    return reply(data, error ? { message: error.message } : null);
  },
  async floor(agentCode, period) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "floor", agent_code: agentCode, period } });
    return reply(data, error ? { message: error.message } : null);
  },
  async recordQuality(jobId) {
    await supabase.rpc("record_agent_quality", { p_job_id: jobId }); // dormant hasta aplicar migr 54; rpc no lanza
  },
  async judge(agentCode, jobId) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "judge", agent_code: agentCode, job_id: jobId } });
    return reply(data, error ? { message: error.message } : null);
  },
  async board(agentCode, topic, round, locale, roster) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "board", agent_code: agentCode, text: topic, count: round, locale, roster } });
    return reply(data, error ? { message: error.message } : null);
  },
  async plan(topic, roster, locale) {
    const { data } = await supabase.functions.invoke("agent-chat", { body: { report: "plan", text: topic, roster, locale } });
    return (((data as { codes?: string[] } | null)?.codes) ?? []) as string[];
  },
  async consolidateMesa(title, mesa, material) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "mesa", title, mesa, text: material } });
    return reply(data, error ? { message: error.message } : null);
  },
  async close(title, material) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "close", title, text: material } });
    return reply(data, error ? { message: error.message } : null);
  },
  async brief(title, material) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "brief", title, text: material } });
    return reply(data, error ? { message: error.message } : null);
  },
  async intel(material) {
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "intel", text: material } });
    return reply(data, error ? { message: error.message } : null);
  },
  async businessName() {
    const { data } = await supabase.from("tenants").select("legal_name").maybeSingle();
    const n = (data as { legal_name?: string } | null)?.legal_name;
    return (typeof n === "string" && n.trim()) || "tu negocio";
  },
  async jurisdiction() {
    const { data } = await supabase.from("settings").select("value").eq("key", "fiscal_country").maybeSingle();
    const v = (data as { value?: unknown } | null)?.value;
    return typeof v === "string" ? v : "PR";
  },
  async startTurn(sessionId, userText) {
    const { data } = await supabase.rpc("agent_start_turn", { p_agent_code: "coo_virtual", p_session_id: sessionId, p_user_text: userText });
    return String((data as { session_id?: string } | null)?.session_id ?? "");
  },
  async recordReport(sessionId, md) {
    await supabase.rpc("agent_record_reply", { p_session_id: sessionId, p_text: md, p_model: "junta-report", p_tokens_in: null, p_tokens_out: null, p_cost: null });
  },
};
