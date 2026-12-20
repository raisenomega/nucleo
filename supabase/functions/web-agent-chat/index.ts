// Edge Function: chat PÚBLICO de ventas del landing (vendedor_web). Fase C.1 (read-only).
//
// Deploy (Jojo): supabase functions deploy web-agent-chat --project-ref ultwflbebsdhkphntjkw
//
// Canal ANÓNIMO: el visitante llama con la ANON key (JWT anon válido → verify_jwt ON, sin
// --no-verify-jwt). La función usa service role SOLO para: resolver el tenant POR HOST
// (_landing_resolve_tenant), rate-limit, leer catálogo público + base de conocimiento ACTIVA
// y la key de IA (BYOK del tenant; demo → key de plataforma). NO escribe nada. Aislado: la
// persona no lee pipeline ni convoca a otros agentes. Todo el material es DATO (ver persona.ts).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { webAgentPersona } from "./persona.ts";
import { buildContext } from "./context.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const AI_KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
const AI_MODEL = Deno.env.get("ANTHROPIC_MODEL") ?? "";
const API = "https://api.anthropic.com/v1/messages";
const MAX_TOKENS = 1200;

type Msg = { role: "user" | "assistant"; content: string };
type Row = { kind: string; title: string | null; content: string | null; active: boolean };
type Block = { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown> };
type Resp = { content?: Block[]; stop_reason?: string; usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number } };
// Cotización lista para que el widget la renderice como PDF client-side (Fase E.2). camelCase = shape del tipo Quote.
type QItem = { description: string; quantity: number; unitPrice: number; taxPct: number; discountPct: number; lineTotal: number };
type EdgeQuote = { id: string; quoteNumber: string | null; clientName: string; clientPhone: string | null; clientEmail: string | null; clientAddress: string | null; items: QItem[]; subtotal: number; taxTotal: number; total: number; status: string; validUntil: string | null; notes: string | null; terms: string | null; createdAt: string };
function mapQuote(row: Record<string, unknown>): EdgeQuote {
  const items = Array.isArray(row.items) ? (row.items as Record<string, unknown>[]).map((it) => ({
    description: String(it.description ?? ""), quantity: Number(it.quantity ?? 0), unitPrice: Number(it.unit_price ?? 0),
    taxPct: Number(it.tax_pct ?? 0), discountPct: Number(it.discount_pct ?? 0), lineTotal: Number(it.line_total ?? 0),
  })) : [];
  return {
    id: String(row.id ?? ""), quoteNumber: (row.quote_number as string | null) ?? null, clientName: String(row.client_name ?? ""),
    clientPhone: (row.client_phone as string | null) ?? null, clientEmail: (row.client_email as string | null) ?? null,
    clientAddress: (row.client_address as string | null) ?? null, items,
    subtotal: Number(row.subtotal ?? 0), taxTotal: Number(row.tax_total ?? 0), total: Number(row.total ?? 0),
    status: String(row.status ?? "draft"), validUntil: (row.valid_until as string | null) ?? null,
    notes: (row.notes as string | null) ?? null, terms: (row.terms as string | null) ?? null, createdAt: String(row.created_at ?? ""),
  };
}

// Única tool de ESCRITURA del agente público: registra el interés del cliente. Esquema con
// whitelist estricta (solo estos campos) → el modelo no puede escribir columnas arbitrarias.
const LEAD_TOOL = {
  name: "crear_lead",
  description: "Registra al cliente interesado para que el equipo del negocio lo contacte. Úsalo UNA sola vez por conversación, cuando tengas sus 4 datos requeridos: nombre, dirección, teléfono y email. No inventes ni completes datos: usá solo lo que el cliente te dio.",
  input_schema: {
    type: "object",
    properties: {
      nombre: { type: "string", description: "Nombre del cliente, tal como lo dio." },
      direccion: { type: "string", description: "Dirección del cliente, tal como la dio." },
      telefono: { type: "string", description: "Teléfono del cliente, tal como lo dio." },
      email: { type: "string", description: "Email del cliente, tal como lo dio." },
      nota: { type: "string", description: "Nota adicional opcional que el cliente quiera dejar (p. ej. acceso controlado: qué decir en la caseta de seguridad, horario preferido, o algo que el equipo deba saber)." },
      interes: { type: "string", description: "Resumen breve de qué producto/servicio le interesa." },
    },
    required: ["nombre", "direccion", "telefono", "email"],
  },
};

// Segunda tool de ESCRITURA (Fase E.1): arma una COTIZACIÓN borrador. El agente referencia ítems del
// catálogo por id (NO pone precios); la RPC _public_create_quote resuelve el precio real del catálogo y
// calcula los totales server-side (REGLA DE ORO: cero invento). Whitelist estricta de campos.
const QUOTE_TOOL = {
  name: "crear_cotizacion",
  description: "Arma una COTIZACIÓN borrador para el cliente con ítems del catálogo. Úsala cuando el cliente ya definió qué quiere y tenés sus datos (nombre, email, teléfono, dirección). Referenciá cada ítem por su id del catálogo (lo ves como [tipo id:XXXX] en el contexto) y la cantidad. NO pongas precios: el sistema los toma del catálogo. Úsala UNA sola vez por conversación.",
  input_schema: {
    type: "object",
    properties: {
      nombre: { type: "string", description: "Nombre del cliente, tal como lo dio." },
      email: { type: "string", description: "Email del cliente, tal como lo dio." },
      telefono: { type: "string", description: "Teléfono del cliente, tal como lo dio." },
      direccion: { type: "string", description: "Dirección del cliente, tal como la dio." },
      items: {
        type: "array",
        description: "Ítems a cotizar, cada uno referenciado por su id y tipo del catálogo.",
        items: {
          type: "object",
          properties: {
            id: { type: "string", description: "Id del ítem del catálogo (el UUID que ves en [tipo id:XXXX])." },
            kind: { type: "string", enum: ["servicio", "producto", "paquete"], description: "Tipo del ítem." },
            cantidad: { type: "number", description: "Cantidad, mayor que 0." },
          },
          required: ["id", "kind", "cantidad"],
        },
      },
      nota: { type: "string", description: "Nota opcional para el negocio (contexto de la cotización)." },
    },
    required: ["nombre", "email", "telefono", "direccion", "items"],
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);

// Cuarentena de SALIDA (capa 6): antes de tocar la DB se valida en el Edge (defensa en profundidad
// sobre la validación de _public_create_lead). Reusa la puerta pública → rate-limit, idempotencia y
// notificación al CEO (trigger trg_notify_lead_web). lead_source='web-landing'; marca [Agente Web] en notas.
async function createLead(sb: ReturnType<typeof createClient>, host: string, ip: string, input: Record<string, unknown> | undefined): Promise<{ ok: boolean; msg: string; leadId?: string }> {
  const nombre = clip(input?.nombre, 120);
  const direccion = clip(input?.direccion, 240);
  const telefono = clip(input?.telefono, 40);
  const email = clip(input?.email, 160).toLowerCase();
  const nota = clip(input?.nota, 1000);
  const interes = clip(input?.interes, 1000);
  // Cuarentena de salida: los 4 campos requeridos (determinista, como el form de Cotizaciones).
  if (nombre.length < 2) return { ok: false, msg: "Falta el nombre del cliente." };
  if (direccion.length < 3) return { ok: false, msg: "Falta la dirección del cliente." };
  if (telefono.replace(/\D/g, "").length < 5) return { ok: false, msg: "Falta un teléfono válido del cliente." };
  if (!EMAIL_RE.test(email)) return { ok: false, msg: "Falta un email válido del cliente." };
  // Interés y nota van a las notas del lead, etiquetados; la dirección aterriza en su propio campo (migr ...050).
  const message = `[Agente Web]${interes ? ` Interés: ${interes}.` : ""}${nota ? ` Nota: ${nota}` : ""}`.trim();
  const payload = { form_type: "contact", customer_name: nombre, customer_email: email, customer_phone: telefono, address: direccion, message };
  const r = (await sb.rpc("_public_create_lead", { _hostname: host, _payload: payload, _client_ip: ip })).data as { status?: string; message?: string; lead_id?: string } | null;
  if (!r || r.status !== "ok") return { ok: false, msg: r?.message || "No se pudo registrar ahora mismo." };
  return { ok: true, msg: "Cliente registrado; el equipo lo contactará pronto.", leadId: r.lead_id };
}

// Cuarentena de salida (capa 6) para la COTIZACIÓN: valida datos del cliente e ítems en el Edge antes
// de tocar la DB. Los precios/totales los resuelve _public_create_quote desde el catálogo (no el modelo).
async function createQuote(sb: ReturnType<typeof createClient>, tenantId: string, host: string, ip: string, input: Record<string, unknown> | undefined, leadId: string | undefined): Promise<{ ok: boolean; msg: string; quote?: EdgeQuote; leadId?: string }> {
  const nombre = clip(input?.nombre, 120);
  const email = clip(input?.email, 160).toLowerCase();
  const telefono = clip(input?.telefono, 40);
  const direccion = clip(input?.direccion, 240);
  const nota = clip(input?.nota, 1000);
  if (nombre.length < 2) return { ok: false, msg: "Falta el nombre del cliente." };
  if (!EMAIL_RE.test(email)) return { ok: false, msg: "Falta un email válido del cliente." };
  const raw = Array.isArray(input?.items) ? (input!.items as unknown[]) : [];
  if (raw.length === 0) return { ok: false, msg: "No hay ítems para cotizar." };
  if (raw.length > 20) return { ok: false, msg: "Demasiados ítems en la cotización." };
  const items = raw.slice(0, 20).map((x) => {
    const o = (x ?? {}) as Record<string, unknown>;
    return { id: clip(o.id, 40), kind: clip(o.kind, 16), cantidad: Number(o.cantidad) || 0 };
  });
  // Gap 6 — LEAD-FIRST: toda cotización del agente nace ligada a un lead. Si no hay lead de esta
  // conversación, se crea/reutiliza ahora desde los MISMOS datos del cliente (idempotente 60s en la
  // puerta pública). Si falta algún dato del lead (dirección/teléfono), la cotización no procede.
  let lid = leadId;
  if (!lid) {
    const lr = await createLead(sb, host, ip, input);
    if (!lr.ok) return { ok: false, msg: lr.msg };
    lid = lr.leadId;
  }
  const payload = { client_name: nombre, client_email: email, client_phone: telefono, client_address: direccion, note: nota, lead_id: lid ?? null, items };
  const r = (await sb.rpc("_public_create_quote", { _tenant_id: tenantId, _payload: payload })).data as { status?: string; message?: string; total?: number; quote_id?: string } | null;
  if (!r || r.status !== "ok") return { ok: false, msg: r?.message || "No se pudo armar la cotización ahora mismo." };
  // Releemos el borrador (service role) para devolver al widget los datos del PDF réplica exacta (Fase E.2).
  const row = r.quote_id ? (await sb.from("quotes").select("id, quote_number, client_name, client_phone, client_email, client_address, items, subtotal, tax_total, total, status, valid_until, notes, terms, created_at").eq("id", r.quote_id).maybeSingle()).data as Record<string, unknown> | null : null;
  return { ok: true, msg: `Cotización borrador creada (total ${r.total}); el equipo la revisa y te la envía.`, quote: row ? mapQuote(row) : undefined, leadId: lid };
}

function knowledgeText(rows: Row[]): string {
  const g = (k: string) => rows.filter((r) => r.active && r.kind === k);
  const instr = g("instruction").map((r) => `- ${r.title ? r.title + ": " : ""}${r.content ?? ""}`).join("\n");
  const photos = g("photo").map((r) => `- ${r.content ?? ""}`).join("\n");
  const docs = g("doc").map((r) => `### ${r.title ?? "doc"}\n${(r.content ?? "").slice(0, 8000)}`).join("\n\n");
  const links = g("link").map((r) => `- ${r.title ? r.title + ": " : ""}${r.content ?? ""}`).join("\n");
  const parts: string[] = [];
  if (instr) parts.push(`## Instrucciones del negocio\n${instr}`);
  if (photos) parts.push(`## Guía por fotos (qué hacer al ver algo similar)\n${photos}`);
  if (links) parts.push(`## Links de referencia\n${links}`);
  if (docs) parts.push(`## Documentos del negocio\n${docs}`);
  return parts.join("\n\n");
}

Deno.serve(async (req) => {
  const CORS = await corsHeaders(req, "POST, OPTIONS");
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method !== "POST") return json({ error: "method" }, 405);
    if ((req.headers.get("Authorization") ?? "") === "") return json({ error: "unauthorized" }, 401);
    const body = (await req.json().catch(() => null)) as { host?: string; text?: string; history?: Msg[]; locale?: string; probe?: boolean; image?: { media_type?: string; data?: string } } | null;
    const host = (body?.host ?? "").trim();
    if (!host) return json({ error: "bad_request" }, 400);
    const sb = createClient(SUPABASE_URL, SERVICE);
    const tenantId = String((await sb.rpc("_landing_resolve_tenant", { _hostname: host })).data ?? "");
    if (!tenantId) return json({ enabled: false });
    const cfg = (await sb.from("web_agent_config").select("display_name, avatar_path, enabled, autonomy_mode, autonomy_channels, vision_enabled, quote_enabled").eq("tenant_id", tenantId).maybeSingle()).data as { display_name?: string; avatar_path?: string; enabled?: boolean; autonomy_mode?: string; autonomy_channels?: string[]; vision_enabled?: boolean; quote_enabled?: boolean } | null;
    const ten = (await sb.from("tenants").select("is_demo_tenant, display_name, legal_name").eq("id", tenantId).maybeSingle()).data as { is_demo_tenant?: boolean; display_name?: string; legal_name?: string } | null;
    if (cfg?.enabled === false) return json({ enabled: false }); // switch super-admin apagado → agente off
    // Nace LISTO sin config (Starter $199 lo promete): si el tenant aun no le puso nombre propio al agente,
    // usa el del negocio (display_name -> legal_name -> "Asistente"). El widget ya NO se oculta por falta de nombre.
    const name = (cfg?.display_name ?? "").trim() || (ten?.display_name ?? "").trim() || (ten?.legal_name ?? "").trim() || "Asistente";
    let avatarUrl: string | null = null;
    if (cfg?.avatar_path) avatarUrl = sb.storage.from("brand").getPublicUrl(cfg.avatar_path).data.publicUrl ?? null;
    if (body?.probe) return json({ enabled: true, name, avatarUrl });

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
    const rl = await sb.rpc("_landing_rl", { _key: `webchat:${host}:${ip}`, _limit: 30 });
    if (!rl.error && rl.data === false) return json({ error: "rate_limited" }, 429);
    const text = (body?.text ?? "").slice(0, 2000).trim();
    // Visión (Fase D): el cliente adjunta UNA foto. Va EN BASE64 directo a Anthropic y se descarta —
    // NO se almacena (no abre upload público, no necesita AV scanner). Validación estricta de tipo/tamaño.
    // Habilidad Visión (WEBAG-SKILLS-1): si el tenant la apagó, se ignora la foto (ahorra tokens BYOK).
    const img = cfg?.vision_enabled === false ? undefined : body?.image;
    let imgBlock: Record<string, unknown> | null = null;
    if (img && typeof img.data === "string" && img.data.length > 0) {
      const mt = String(img.media_type ?? "");
      if (!/^image\/(jpeg|png|webp|gif)$/.test(mt)) return json({ error: "bad_image" }, 200);
      if (img.data.length > 7_000_000) return json({ error: "image_too_large" }, 200); // ~5 MB en base64
      imgBlock = { type: "image", source: { type: "base64", media_type: mt, data: img.data } };
    }
    if (!text && !imgBlock) return json({ error: "bad_request" }, 400);

    // Clave de IA: BYOK del tenant; demo → key de plataforma; tenant real sin BYOK → platform-pay con CUOTA.
    // (ten ya resuelto arriba: is_demo + nombre del negocio para el fallback del nombre del agente.)
    const aiCfg = (await sb.from("tenant_ai_config").select("model, ai_enabled").eq("tenant_id", tenantId).maybeSingle()).data as { model?: string; ai_enabled?: boolean } | null;
    let key = "", model = aiCfg?.model || AI_MODEL || "claude-sonnet-5-5";
    if (aiCfg?.ai_enabled === true) key = String((await sb.rpc("get_tenant_ai_key", { p_tenant_id: tenantId })).data ?? "");
    if (!key && ten?.is_demo_tenant === true) { key = AI_KEY; model = model || AI_MODEL; }
    // Platform+cuota (CERT #12/#15): tenant real sin BYOK → paga la plataforma, gateado por cuota dura
    // (msgs/mes del agente + techo $ de margen). Al cruzar cualquiera NO se gasta la key global: el chat
    // degrada con un cierre amable que invita a dejar datos por el formulario de contacto del sitio.
    if (!key && ten?.is_demo_tenant !== true && AI_KEY) {
      const q = (await sb.rpc("_web_agent_quota_ok", { _tenant_id: tenantId })).data as { ok?: boolean } | null;
      if (q?.ok === true) { key = AI_KEY; model = model || AI_MODEL; }
      else return json({ reply: body?.locale === "en"
          ? "Thanks for reaching out! I can't chat right now, but please leave your name, phone and email in the site's contact form and the team will get back to you shortly."
          : "¡Gracias por escribir! En este momento no puedo atenderte por chat, pero dejá tu nombre, teléfono y email en el formulario de contacto del sitio y el equipo te responde enseguida.",
        name, avatarUrl, leadCreated: false, quoteCreated: false });
    }
    if (!key) return json({ error: "ai_not_configured" });

    const locale = body?.locale === "en" ? "en" : "es";
    // Contexto determinista del negocio (catálogo rico + negocio + legal + oferta), leído EN VIVO.
    const ctx = await buildContext(sb, tenantId, locale);
    const kb = (await sb.from("web_agent_knowledge").select("kind, title, content, active").eq("tenant_id", tenantId).eq("active", true)).data as Row[] | null;
    const system = webAgentPersona({
      name, biz: ctx.bizName, locale,
      catalog: ctx.catalog, business: ctx.business, legal: ctx.legal, offer: ctx.offer, tones: ctx.tones,
      knowledge: knowledgeText(kb ?? []),
    });

    const history = Array.isArray(body?.history) ? body!.history.slice(-10).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content ?? "").slice(0, 2000) })) : [];
    const h = { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" };
    const userContent = imgBlock
      ? [...(text ? [{ type: "text", text }] : [{ type: "text", text: "(foto adjunta)" }]), imgBlock]
      : text;
    const messages: { role: string; content: unknown }[] = [...history, { role: "user", content: userContent }];
    let reply = "", leadDone = false, quoteDone = false, tin = 0, tout = 0, cread = 0, ccreate = 0;
    let quoteData: EdgeQuote | undefined;
    let leadId: string | undefined; // Gap 6: id del lead captado (lead-first para ligar la cotización).
    // Bucle tool-use ACOTADO (máx 4 rondas). Una ronda final SIN tools fuerza la respuesta al cliente.
    // Un lead y una cotización por request: tras usarse, la tool se retira y toda llamada extra se rechaza.
    for (let i = 0; i < 4; i++) {
      const payload: Record<string, unknown> = { model, max_tokens: MAX_TOKENS, system, messages };
      // Habilidad Crear cotización (WEBAG-SKILLS-1): si el tenant la apagó, se retira la tool → solo capta leads.
      const tools = [...(leadDone ? [] : [LEAD_TOOL]), ...((quoteDone || cfg?.quote_enabled === false) ? [] : [QUOTE_TOOL])];
      if (tools.length && i < 3) payload.tools = tools;
      const ai = await fetch(API, { method: "POST", headers: h, body: JSON.stringify(payload) });
      if (!ai.ok) {
        if (tin > 0 || tout > 0) void sb.rpc("log_ai_usage_for", { p_tenant_id: tenantId, p_agent_code: "vendedor_web", p_task_type: "chat", p_model: model, p_tokens_in: tin, p_tokens_out: tout, p_status: "failed", p_cache_read: cread, p_cache_creation: ccreate }).then(() => {}, () => {});  // no perder los tokens ya gastados en rondas previas
        return json({ error: "ai_unavailable" }, 200);
      }
      const data = await ai.json() as Resp;
      tin += data.usage?.input_tokens ?? 0;
      tout += data.usage?.output_tokens ?? 0;
      cread += data.usage?.cache_read_input_tokens ?? 0;
      ccreate += data.usage?.cache_creation_input_tokens ?? 0;
      reply = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("").trim();
      if (data.stop_reason !== "tool_use") break;
      messages.push({ role: "assistant", content: data.content });
      const results: { type: string; tool_use_id?: string; content: string }[] = [];
      for (const b of data.content ?? []) {
        if (b.type !== "tool_use") continue;
        let out: { ok: boolean; msg: string; quote?: EdgeQuote; leadId?: string };
        if (b.name === "crear_lead") out = leadDone ? { ok: false, msg: "El cliente ya quedó registrado; no hace falta de nuevo." } : await createLead(sb, host, ip, b.input);
        else if (b.name === "crear_cotizacion") out = quoteDone ? { ok: false, msg: "La cotización ya se creó; no la repitas." } : await createQuote(sb, tenantId, host, ip, b.input, leadId);
        else out = { ok: false, msg: "Acción no disponible." };
        if (out.ok && b.name === "crear_lead") { leadDone = true; leadId = out.leadId; }
        if (out.ok && b.name === "crear_cotizacion") { quoteDone = true; quoteData = out.quote; leadId = out.leadId ?? leadId; if (leadId) leadDone = true; }
        // El modelo solo necesita el ok/msg (los datos del PDF no van al LLM → menos tokens y nada que filtrar).
        results.push({ type: "tool_result", tool_use_id: b.id, content: JSON.stringify({ ok: out.ok, msg: out.msg }) });
      }
      messages.push({ role: "user", content: results });
    }
    // Modo AUTÓNOMO (G.2): si el tenant activó autónomo + canal 'email', tras crear la cotización el Edge
    // acuña el token y manda el correo con el link /aprobar/<token> (variante pública de send_quote).
    let quoteApprovalUrl: string | null = null;
    const autoEmail = cfg?.autonomy_mode === "autonomous" && Array.isArray(cfg?.autonomy_channels) && cfg.autonomy_channels.includes("email");
    if (quoteDone && quoteData && autoEmail) {
      const sr = (await sb.rpc("_public_send_quote", { _tenant_id: tenantId, _quote_id: quoteData.id })).data as { status?: string; approval_url?: string } | null;
      if (sr?.status === "ok") quoteApprovalUrl = sr.approval_url ?? null;
    }
    // Libro Mayor de IA (C.3): registra el consumo del agente web con tenant explícito (canal anónimo).
    void sb.rpc("log_ai_usage_for", { p_tenant_id: tenantId, p_agent_code: "vendedor_web", p_task_type: "chat", p_model: model, p_tokens_in: tin, p_tokens_out: tout, p_status: "ok", p_cache_read: cread, p_cache_creation: ccreate }).then(() => {}, () => {});
    return json({ reply, name, avatarUrl, leadCreated: leadDone, quoteCreated: quoteDone, quote: quoteData, quoteApprovalUrl });
  } catch (e) {
    return new Response(JSON.stringify({ error: "exception", detail: String(e) }), { status: 500, headers: { "content-type": "application/json" } });
  }
});
