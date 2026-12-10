// Edge Function: provisión automática de cuenta de portal del cliente. Fase H.1b.
//
// Deploy (Jojo): supabase functions deploy portal-provision --project-ref ultwflbebsdhkphntjkw
//
// Canal ANÓNIMO: la pantalla pública /aprobar llama con la ANON key (verify_jwt ON, sin --no-verify-jwt),
// pasando SOLO el token de aprobación. El email del cliente se lee SERVER-SIDE de la cotización aceptada,
// NUNCA del input (M4/M5). Usa service role para: validar el token, guard anti-staff, crear el usuario
// CONFIRMADO (auth.admin), generar el magic link y reconciliar el customer_profiles (RPCs DEFINER).
// Idempotente (si el usuario ya existía no re-manda email), fail-safe (nunca cuenta a medias; la venta ya
// quedó registrada por el accept). Aislado: no toca pipeline ni otros tenants; marca del tenant en el email.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

async function sha256Hex(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function portalUrl(primaryDomain: string | null): string {
  const d = (primaryDomain ?? "").trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return `https://${d || "nucleo-blush.vercel.app"}/portal`;
}

Deno.serve(async (req) => {
  const CORS = await corsHeaders(req, "POST, OPTIONS");
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);
    const body = await req.json().catch(() => ({}));
    const token = typeof body?.token === "string" ? body.token : "";
    if (!token) return json({ ok: false, reason: "bad_token" });
    const sb = createClient(URL, SERVICE);

    // 1) token → aprobación ACEPTADA → cotización (email server-side, nunca del input)
    const hash = await sha256Hex(token);
    const { data: appr } = await sb.from("quote_approvals").select("quote_id, response").eq("token_hash", hash).maybeSingle();
    if (!appr || appr.response !== "accepted") return json({ ok: false, reason: "not_accepted" });
    const { data: q } = await sb.from("quotes").select("tenant_id, client_email, client_name, client_phone").eq("id", appr.quote_id).maybeSingle();
    const email = String(q?.client_email ?? "").toLowerCase().trim();
    const tenant = q?.tenant_id as string | undefined;
    if (!tenant || !email) return json({ ok: false, reason: "no_email" });

    // 2) guard anti-staff: un staff del tenant NO recibe perfil/cuenta de cliente
    const { data: staff } = await sb.from("profiles").select("id").eq("tenant_id", tenant).ilike("email", email).limit(1);
    if (staff && staff.length > 0) return json({ ok: false, reason: "is_staff" });

    // 3) find-or-create usuario CONFIRMADO (idempotente: si existe, createUser falla → fresh=false)
    const created = await sb.auth.admin.createUser({ email, email_confirm: true, user_metadata: { signup_source: "customer_portal" } });
    const fresh = !created.error;

    // 4) magic link al portal del tenant (sirve para nuevo y existente; da el user id autoritativo)
    const { data: tr } = await sb.from("tenants").select("primary_domain").eq("id", tenant).maybeSingle();
    const link = await sb.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo: portalUrl(tr?.primary_domain ?? null) } });
    const userId = created.data?.user?.id ?? link.data?.user?.id ?? null;
    if (!userId) return json({ ok: false, reason: "no_user" });

    // 5) reconciliar customer_profiles ↔ user_id (idempotente)
    await sb.rpc("_portal_link_profile", { _tenant: tenant, _email: email, _user: userId });

    // 6) email de activación SOLO si el usuario es nuevo (evita spam en recargas); fail-safe
    let emailStatus = "skipped";
    const action = link.data?.properties?.action_link ?? null;
    if (fresh && action) {
      const sent = await sb.rpc("_portal_send_activation", { _tenant: tenant, _email: email, _link: action });
      emailStatus = (sent.data as string | null) ?? "failed";
    }
    return json({ ok: true, fresh, email: emailStatus });
  } catch (e) {
    return json({ ok: false, reason: "exception", detail: String(e) }, 500);
  }
});
