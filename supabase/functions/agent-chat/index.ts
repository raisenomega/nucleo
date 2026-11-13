// Edge Function: receptor + orquestador del Agent Center (canal: chat web).
//
// Deploy (Jojo):     supabase functions deploy agent-chat
// Secretos (Jojo):   supabase secrets set ANTHROPIC_API_KEY=<tu-key>
//                    supabase secrets set ANTHROPIC_MODEL=<id-del-modelo-vigente>
//   (el ID del modelo NO se congela en código; se fija aquí al desplegar.)
//
// Flujo: corre con el JWT del usuario (RLS → current_tenant()).
//   agent_start_turn (verifica entitlement + inserta el turno del usuario + devuelve
//   persona/modelo/historial) → Anthropic (fetch) → agent_record_reply (inserta la respuesta).
// Gotcha nucleo: supabase-js NO lanza; se revisa `.error` explícito en cada RPC.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const AI_KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
const AI_MODEL = Deno.env.get("ANTHROPIC_MODEL") ?? "";

type Ctx = { session_id: string; name: string; description: string; persona: string; history: { role: string; content: string }[] };

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method !== "POST") return json({ error: "method" }, 405);
    const auth = req.headers.get("Authorization") ?? "";
    if (auth === "") return json({ error: "unauthorized" }, 401);
    if (AI_KEY === "" || AI_MODEL === "") return json({ error: "ai_not_configured" }, 503);

    const body = await req.json().catch(() => null) as { agent_code?: string; session_id?: string; text?: string } | null;
    if (!body?.agent_code || !body.text) return json({ error: "bad_request" }, 400);

    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: auth } } });
    const start = await sb.rpc("agent_start_turn", { p_agent_code: body.agent_code, p_session_id: body.session_id ?? null, p_user_text: body.text });
    if (start.error) return json({ error: start.error.message }, 400);
    const ctx = start.data as Ctx;

    const system = ctx.persona && ctx.persona.length > 0
      ? ctx.persona
      : `Eres ${ctx.name} de NÚCLEO. ${ctx.description} Responde en español, claro y breve. Nunca inventes cifras: si no tienes el dato, dilo.`;
    const ai = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": AI_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: AI_MODEL, max_tokens: 1024, system, messages: ctx.history }),
    });
    if (!ai.ok) return json({ error: `ai_http_${ai.status}`, session_id: ctx.session_id }, 502);
    const data = await ai.json() as { content?: { text?: string }[]; usage?: { input_tokens?: number; output_tokens?: number } };
    const reply = data.content?.[0]?.text ?? "";
    const rec = await sb.rpc("agent_record_reply", {
      p_session_id: ctx.session_id, p_text: reply, p_model: AI_MODEL,
      p_tokens_in: data.usage?.input_tokens ?? 0, p_tokens_out: data.usage?.output_tokens ?? 0, p_cost: 0,
    });
    if (rec.error) return json({ error: rec.error.message, session_id: ctx.session_id }, 500);
    return json({ session_id: ctx.session_id, reply });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "error" }, 500);
  }
});
