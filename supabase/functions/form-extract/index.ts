// FF-11a.2a · Extractor de la ESTRUCTURA de un formulario oficial desde su PDF (tooling super-admin de plataforma).
// Flujo: el super-admin sube el PDF en /official-forms → este Edge lo pasa a la IA (key de PLATAFORMA, NO BYOK:
// es tooling de plataforma, no un workload de tenant) → devuelve el arreglo de líneas PROPUESTO en JSON. La IA
// PROPONE; el humano REVISA y publica (legal-first). verify_jwt ON; dentro se exige is_superadmin(). No persiste
// el PDF (transitorio a la llamada de IA). No toca el motor sellado. Secreto: ANTHROPIC_API_KEY (ya existe).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { aiFetch, textOf, INJECTION_GUARD, type Resp } from "../_shared/ai-core.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const AI_KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
const AI_MODEL = Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5";

const SYSTEM = `Eres un extractor PRECISO de la estructura de formularios fiscales oficiales (Hacienda PR / IRS).
Te doy el PDF de un formulario. Devuelve EXCLUSIVAMENTE un arreglo JSON (sin texto antes/después, sin markdown, sin \`\`\`),
una entrada por cada línea o casilla NUMERADA de la planilla principal, EN ORDEN de aparición. No incluyas los Anejos de
detalle. NO inventes líneas que no estén impresas; extrae solo lo que aparece literal en el documento.
Cada entrada:
{"parte": "sección/parte a la que pertenece (ej '2' o 'II')",
 "line_no": "número de la línea/casilla EXACTO como aparece (ej '2(d)', '1(a)', '15')",
 "label": "la etiqueta oficial de esa línea, texto literal en español",
 "block": "subbloque/columna si aplica, o null",
 "kind": "una de income|tax|computed|base|credit|cogs|deduction|otherdirect|null (ventas/ingreso=income, contribución/impuesto=tax, total o línea '='=computed, importación/autoconsumo/compra=base, crédito/pago/ajuste=credit, costo=cogs; si dudas null)",
 "sort": entero incremental que preserve el orden (101,102,...),
 "requires_aup": true solo si la línea exige estado financiero auditado o AUP (si no, false),
 "requires_informativa": true solo si exige declaración informativa (si no, false)}` + INJECTION_GUARD;

Deno.serve(async (req) => {
  const CORS = await corsHeaders(req, "POST, OPTIONS");
  const reply = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const auth = req.headers.get("Authorization") ?? "";
    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: auth } } });
    const { data: isSA } = await sb.rpc("is_superadmin");
    if (isSA !== true) return reply({ error: "not_authorized" }, 403);
    if (!AI_KEY) return reply({ error: "ai_not_configured" }, 200);

    const body = (await req.json()) as { pdf_base64?: string; form_code?: string };
    const pdf = (body.pdf_base64 ?? "").replace(/^data:application\/pdf;base64,/, "");
    if (!pdf) return reply({ error: "missing_pdf" }, 200);

    const headers = { "x-api-key": AI_KEY, "anthropic-version": "2023-06-01", "Content-Type": "application/json" };
    const payload = JSON.stringify({
      model: AI_MODEL, max_tokens: 16000, system: SYSTEM,
      messages: [{ role: "user", content: [
        { type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf } },
        { type: "text", text: `Extrae la estructura de líneas de este formulario${body.form_code ? ` (${body.form_code})` : ""}. Devuelve SOLO el arreglo JSON.` },
      ] }],
    });
    const r = await aiFetch(headers, payload);
    if (!r.ok) return reply({ error: "ai_error", status: r.status }, 200);
    const data = (await r.json()) as Resp;
    // Libro Mayor: tooling de PLATAFORMA (task 'form_extract'); se registra para que NINGÚN costo de IA quede invisible.
    void sb.rpc("log_ai_usage", { p_agent_code: "", p_task_type: "form_extract", p_model: AI_MODEL, p_tokens_in: data.usage?.input_tokens ?? 0, p_tokens_out: data.usage?.output_tokens ?? 0, p_status: "ok", p_cache_read: data.usage?.cache_read_input_tokens ?? 0, p_cache_creation: data.usage?.cache_creation_input_tokens ?? 0 }).then(() => {}, () => {});
    const raw = textOf(data.content).trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
    let lines: unknown;
    try { lines = JSON.parse(raw); } catch { return reply({ error: "parse_failed", raw }, 200); }
    if (!Array.isArray(lines)) return reply({ error: "not_array", raw }, 200);
    return reply({ lines });
  } catch (e) {
    return reply({ error: String((e as Error)?.message ?? e) }, 200);
  }
});
