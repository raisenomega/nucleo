// Edge Function: provisión automática de cuenta de portal del cliente. Fases H.1b / H.2 / H.3.
//
// Deploy (Jojo): supabase functions deploy portal-provision --project-ref ultwflbebsdhkphntjkw
//
// Canal ANÓNIMO: las pantallas públicas /aprobar (cotización) y /orden (orden, H.3) llaman con la ANON key
// (verify_jwt ON, sin --no-verify-jwt), pasando SOLO el token. El email del cliente se lee SERVER-SIDE
// del objeto (cotización aceptada ó orden pública), NUNCA del input (M4/M5). Usa service role para: validar el token, guard anti-staff, crear el usuario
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
    const orderToken = typeof body?.orderToken === "string" ? body.orderToken : "";
    if (!token && !orderToken) return json({ ok: false, reason: "bad_token" });
    // Camino inline (H.2): el cliente fija su propia contraseña en pantalla. El email sigue viniendo
    // server-side del token (NUNCA del input); la contraseña es elección del propio cliente.
    const password = typeof body?.password === "string" && body.password.length >= 8 ? body.password : null;
    const sb = createClient(URL, SERVICE);

    // 1) resolver tenant+email SERVER-SIDE del token (nunca del input).
    //    (a) cotización aceptada (/aprobar) ó (b) orden pública (/orden) — H.3.
    let email = ""; let tenant: string | undefined;
    if (token) {
      const hash = await sha256Hex(token);
      const { data: appr } = await sb.from("quote_approvals").select("quote_id, response").eq("token_hash", hash).maybeSingle();
      if (!appr || appr.response !== "accepted") return json({ ok: false, reason: "not_accepted" });
      const { data: q } = await sb.from("quotes").select("tenant_id, client_email").eq("id", appr.quote_id).maybeSingle();
      email = String(q?.client_email ?? "").toLowerCase().trim();
      tenant = q?.tenant_id as string | undefined;
    } else {
      // H.3: solo sobre VENTA REAL — espejo exacto de _on_order_insert (migr 319):
      // provisionar si NO es Stripe, ó Stripe ya pagado. Una orden Stripe pendiente NO provisiona.
      const { data: ord } = await sb.from("tenant_landing_orders")
        .select("tenant_id, customer_email, payment_method_key, payment_status").eq("public_token", orderToken).maybeSingle();
      if (!ord) return json({ ok: false, reason: "no_order" });
      if (ord.payment_method_key === "stripe" && ord.payment_status !== "paid") return json({ ok: false, reason: "unpaid" });
      email = String(ord.customer_email ?? "").toLowerCase().trim();
      tenant = ord.tenant_id as string | undefined;
    }
    if (!tenant || !email) return json({ ok: false, reason: "no_email" });

    // 2) guard anti-staff: un staff del tenant NO recibe perfil/cuenta de cliente
    const { data: staff } = await sb.from("profiles").select("id").eq("tenant_id", tenant).ilike("email", email).limit(1);
    if (staff && staff.length > 0) return json({ ok: false, reason: "is_staff" });

    // 3) find-or-create usuario CONFIRMADO (idempotente: si existe, createUser falla → fresh=false).
    //    Gap 4 (anti toma de cuenta): la contraseña inline SOLO aplica al CREAR un usuario nuevo. Este es
    //    un canal ANÓNIMO con token COMPARTIBLE; a un usuario EXISTENTE jamás se le sobrescribe la clave
    //    por acá (si no, cualquiera con el link reseteaba la cuenta del cliente). El que regresa entra con
    //    su contraseña real o la recupera en el login del portal.
    const created = await sb.auth.admin.createUser({ email, email_confirm: true,
      ...(password ? { password } : {}), user_metadata: { signup_source: "customer_portal" } });
    const fresh = !created.error;
    let userId = created.data?.user?.id ?? null;

    // 4) magic link (solo si hace falta: resolver el id de un usuario existente, o mandar el email de respaldo)
    let action: string | null = null;
    if (!userId || !password) {
      const { data: tr } = await sb.from("tenants").select("primary_domain").eq("id", tenant).maybeSingle();
      const link = await sb.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo: portalUrl(tr?.primary_domain ?? null) } });
      userId = userId ?? link.data?.user?.id ?? null;
      action = link.data?.properties?.action_link ?? null;
    }
    if (!userId) return json({ ok: false, reason: "no_user" });
    // (Gap 4: ELIMINADO el updateUserById de password para usuario existente — ver nota en el paso 3.)

    // 5) reconciliar customer_profiles ↔ user_id (idempotente)
    await sb.rpc("_portal_link_profile", { _tenant: tenant, _email: email, _user: userId });

    // 6) email de activación SOLO en el camino de respaldo (sin contraseña) y usuario nuevo (anti-spam); fail-safe
    let emailStatus = "skipped";
    if (!password && fresh && action) {
      const sent = await sb.rpc("_portal_send_activation", { _tenant: tenant, _email: email, _link: action });
      emailStatus = (sent.data as string | null) ?? "failed";
    }
    return json({ ok: true, fresh, email: emailStatus });
  } catch (e) {
    return json({ ok: false, reason: "exception", detail: String(e) }, 500);
  }
});
