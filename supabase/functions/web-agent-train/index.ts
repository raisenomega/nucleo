// Edge Function: ENTRENADOR del agente (T.2). AUTENTICADO (JWT del dueño; verify_jwt ON).
//
// Deploy (Jojo): supabase functions deploy web-agent-train --project-ref ultwflbebsdhkphntjkw
//
// Dos modos:
//  - "client": la IA hace de CLIENTE (role-play) para que el dueño practique como vendedor.
//  - "distill": la IA destila el ADN del vendedor (el dueño) de la conversación y lo guarda en el tono.
// RLS: lee/escribe web_agent_tones con el JWT del usuario (wat_read/wat_write gatean por tenant+rol).
// service role SOLO para resolver la clave de IA (BYOK del tenant; demo → plataforma).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { clientPersona, distillPersona } from "./trainer.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const AI_KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
const AI_MODEL = Deno.env.get("ANTHROPIC_MODEL") ?? "";
const API = "https://api.anthropic.com/v1/messages";

type Turn = { from: "client" | "seller"; text: string };
type Usage = { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number };

// Libro Mayor de IA (C.3): el entrenador corre con el JWT del dueño → log_ai_usage usa current_tenant().
function logUsage(sb: ReturnType<typeof createClient>, task: string, model: string, u?: Usage): void {
  void sb.rpc("log_ai_usage", { p_agent_code: "vendedor_web", p_task_type: task, p_model: model,
    p_tokens_in: u?.input_tokens ?? 0, p_tokens_out: u?.output_tokens ?? 0, p_status: "ok", p_cache_read: u?.cache_read_input_tokens ?? 0, p_cache_creation: u?.cache_creation_input_tokens ?? 0 }).then(() => {}, () => {});
}

async function aiKey(svc: ReturnType<typeof createClient>, tenantId: string): Promise<{ key: string; model: string; reason?: string }> {
  const ten = (await svc.from("tenants").select("is_demo_tenant").eq("id", tenantId).maybeSingle()).data as { is_demo_tenant?: boolean } | null;
  const aiCfg = (await svc.from("tenant_ai_config").select("model, ai_enabled").eq("tenant_id", tenantId).maybeSingle()).data as { model?: string; ai_enabled?: boolean } | null;
  let key = "", model = aiCfg?.model || AI_MODEL || "claude-sonnet-5-5";
  if (aiCfg?.ai_enabled === true) key = String((await svc.rpc("get_tenant_ai_key", { p_tenant_id: tenantId })).data ?? "");
  if (!key && ten?.is_demo_tenant === true) key = AI_KEY;
  // Platform+cuota (CERT #12/#15): tenant real sin BYOK → entrena con la key de plataforma, gateado por la
  // MISMA cuota dura del chat (msgs/mes del agente + techo $ de margen). Al cruzar → no gasta la key global.
  if (!key && ten?.is_demo_tenant !== true && AI_KEY) {
    const q = (await svc.rpc("_web_agent_quota_ok", { _tenant_id: tenantId })).data as { ok?: boolean } | null;
    if (q?.ok === true) key = AI_KEY;
    else return { key: "", model, reason: "quota_reached" };
  }
  return { key, model };
}

Deno.serve(async (req) => {
  const CORS = await corsHeaders(req, "POST, OPTIONS");
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const auth = req.headers.get("Authorization") ?? "";
    if (auth === "") return json({ error: "unauthorized" }, 401);
    const body = (await req.json().catch(() => null)) as { toneId?: string; mode?: string; clientType?: string; history?: Turn[]; locale?: string } | null;
    const toneId = (body?.toneId ?? "").trim();
    if (!toneId) return json({ error: "bad_request" }, 400);
    const userSb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: auth } } });
    const tone = (await userSb.from("web_agent_tones").select("name, when_to_use, tenant_id").eq("id", toneId).maybeSingle()).data as { name?: string; when_to_use?: string; tenant_id?: string } | null;
    if (!tone?.tenant_id) return json({ error: "forbidden" }, 403);

    const svc = createClient(SUPABASE_URL, SERVICE);
    const { key, model, reason } = await aiKey(svc, tone.tenant_id);
    if (!key) return json({ error: reason ?? "ai_not_configured" });
    const locale = body?.locale === "en" ? "en" : "es";
    const history = Array.isArray(body?.history) ? body!.history.slice(-20) : [];
    const h = { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" };

    if (body?.mode === "distill") {
      const transcript = history.map((m) => `${m.from === "client" ? "CLIENTE" : "VENDEDOR"}: ${String(m.text ?? "").slice(0, 2000)}`).join("\n");
      if (!transcript.trim()) return json({ error: "empty" });
      const ai = await fetch(API, { method: "POST", headers: h, body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1000, system: distillPersona(locale), messages: [{ role: "user", content: transcript }] }) });
      if (!ai.ok) return json({ error: "ai_unavailable" });
      const data = await ai.json() as { content?: { type: string; text?: string }[]; usage?: Usage };
      logUsage(userSb, "distill", "claude-haiku-5-5", data.usage);
      const adn = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("").trim();
      const upd = await userSb.from("web_agent_tones").update({ adn }).eq("id", toneId);
      if (upd.error) return json({ error: "save_failed" });
      return json({ adn });
    }

    // mode "client": la IA es el cliente → sus turnos son assistant, los del vendedor son user.
    const messages = history.map((m) => ({ role: m.from === "client" ? "assistant" : "user", content: String(m.text ?? "").slice(0, 2000) }));
    const seed = messages.length === 0 ? [{ role: "user", content: "(Comienza la práctica: escribime como cliente tu primer mensaje.)" }] : messages;
    const clientType = String(body?.clientType ?? "").slice(0, 200);
    const ai = await fetch(API, { method: "POST", headers: h, body: JSON.stringify({ model, max_tokens: 500, system: clientPersona(tone.name ?? "", tone.when_to_use ?? "", clientType, locale), messages: seed }) });
    if (!ai.ok) return json({ error: "ai_unavailable" });
    const data = await ai.json() as { content?: { type: string; text?: string }[]; usage?: Usage };
    logUsage(userSb, "practice", model, data.usage);
    const message = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("").trim();
    return json({ message });
  } catch (e) {
    return new Response(JSON.stringify({ error: "exception", detail: String(e) }), { status: 500, headers: { "content-type": "application/json" } });
  }
});
