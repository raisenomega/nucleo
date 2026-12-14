// Edge Function: sincroniza la lista blanca de Redirect URLs de Supabase Auth con el /portal de CADA tenant.
//
// Deploy (Jojo): supabase functions deploy sync-portal-redirects --project-ref ultwflbebsdhkphntjkw
// Secreto requerido: SB_MGMT_TOKEN (personal access token de supabase.com/account/tokens). NO puede empezar
// con SUPABASE_ (prefijo reservado por la CLI), por eso SB_MGMT_TOKEN.
//
// Problema: el magic link de activación del portal (H.1b) necesita que `https://<dominio>/portal` esté en la
// lista blanca de Auth, o Supabase rechaza el redirect. Con dominios propios por tenant eso sería manual N
// veces. Esta función lo AUTOMATIZA: UNA llamada lee el primary_domain de TODOS los tenants (desde la BD,
// nunca de input) y hace la UNIÓN con la lista actual (idempotente, NUNCA borra entradas existentes). Se puede
// enganchar al paso donde el tenant configura su dominio propio, o correr desde la página admin de super-admin.
// SEGURIDAD: gateada a super-admin (JWT del que llama → is_superadmin), dominios server-side, token solo en Edge.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const MGMT = Deno.env.get("SB_MGMT_TOKEN") ?? "";

const norm = (d: string | null) => (d ?? "").trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");

Deno.serve(async (req) => {
  const CORS = await corsHeaders(req, "POST, OPTIONS");
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);
    // 1) gate super-admin con el JWT del que llama
    const caller = createClient(SB_URL, ANON, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: isSa } = await caller.rpc("is_superadmin");
    if (isSa !== true) return json({ ok: false, reason: "forbidden" }, 403);
    if (!MGMT) return json({ ok: false, reason: "no_mgmt_token" });

    // 2) dominios desde la BD (service role), NUNCA del input
    const sb = createClient(SB_URL, SERVICE);
    const { data: ts } = await sb.from("tenants").select("primary_domain").not("primary_domain", "is", null);
    // Semilla canónica: /portal (cliente) + /login (invitación de empleado y alta de dueño). El confirm/magic link
    // de signUp usa emailRedirectTo = <host>/login; si ese host no está aquí, Auth lo rechaza y cae al Site URL
    // global (otro tenant) → cruce de identidad. Por eso /login debe estar por cada host de tenant + plataforma.
    const CANON = ["nucleo-blush.vercel.app", "nucleoraisen.com", "app.nucleoraisen.com"];
    const want = new Set<string>(["http://localhost:3000/portal", "http://localhost:3000/login"]);
    for (const h of CANON) { want.add(`https://${h}/portal`); want.add(`https://${h}/login`); }
    for (const t of (ts ?? [])) {
      const bare = norm(t.primary_domain as string | null).replace(/^(app|www)\./, "");
      if (!bare) continue;
      for (const h of [bare, `app.${bare}`]) { want.add(`https://${h}/portal`); want.add(`https://${h}/login`); }
    }

    // 3) Management API: GET actual → unión → PATCH (nunca borra lo existente)
    const ref = new URL(SB_URL).hostname.split(".")[0];
    const base = `https://api.supabase.com/v1/projects/${ref}/config/auth`;
    const cur = await fetch(base, { headers: { Authorization: `Bearer ${MGMT}` } });
    if (!cur.ok) return json({ ok: false, reason: "mgmt_get_failed", status: cur.status });
    const curCfg = await cur.json();
    for (const e of String(curCfg.uri_allow_list ?? "").split(",").map((s: string) => s.trim()).filter(Boolean)) want.add(e);
    const patch = await fetch(base, { method: "PATCH", headers: { Authorization: `Bearer ${MGMT}`, "content-type": "application/json" }, body: JSON.stringify({ uri_allow_list: [...want].join(",") }) });
    if (!patch.ok) return json({ ok: false, reason: "mgmt_patch_failed", status: patch.status });
    return json({ ok: true, total: want.size });
  } catch (e) {
    return json({ ok: false, reason: "exception", detail: String(e) }, 500);
  }
});
