// Edge Function: Send Email Hook de Supabase Auth. Toma los correos de Auth (confirmar/recuperar/magic link)
// y los manda por Resend con la marca del TENANT del destinatario (white-label duro), o neutra de plataforma
// si no hay tenant. Arregla de raíz el cruce de identidad (antes: template global con logo de otro tenant).
//
// Seguridad: Supabase firma el request con el secreto del hook (standardwebhooks), NO con JWT de usuario
// -> verify_jwt=false en config.toml (NUNCA --no-verify-jwt), auth = validar la firma. Calco de stripe-webhook.
// Deploy (Jojo): supabase functions deploy auth-email-hook
// Secretos en Vault: resend_api_key (ya existe) + auth_email_hook_secret (lo pega el dueño en R2b).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";
import { renderAuthEmail, type Brand } from "./render.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

type EmailData = { token_hash: string; redirect_to: string; email_action_type: string; site_url: string };

async function brandFor(sb: ReturnType<typeof createClient>, email: string): Promise<Brand> {
  const { data } = await sb.rpc("auth_email_brand", { p_email: email });
  return (data as Brand | null) ?? { tenant_id: null, name: null, logo_url: null };
}

function actionUrl(d: EmailData): string {
  const base = d.site_url.replace(/\/+$/, "");
  return `${base}/auth/v1/verify?token=${encodeURIComponent(d.token_hash)}&type=${encodeURIComponent(d.email_action_type)}&redirect_to=${encodeURIComponent(d.redirect_to)}`;
}

async function sendResend(key: string, from: string, to: string, subject: string, html: string): Promise<Response> {
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to, subject, html }),
  });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("method", { status: 405 });
  const sb = createClient(SB_URL, SERVICE);
  const { data: secrets } = await sb.rpc("get_auth_email_secrets");
  const resendKey = (secrets as { resend_key?: string } | null)?.resend_key ?? "";
  const hookSecret = (secrets as { hook_secret?: string } | null)?.hook_secret ?? "";
  if (!resendKey) return new Response(JSON.stringify({ error: { message: "resend key missing" } }), { status: 500 });

  const raw = await req.text();
  let email = ""; let data: EmailData; let dryRun = false;

  // Modo debug (solo con la service role en x-debug-key): prueba rendering/resolución sin firma ni activar el hook.
  if (req.headers.get("x-debug-key") === SERVICE && SERVICE) {
    const b = JSON.parse(raw) as { email: string; action_type?: string; dry_run?: boolean };
    email = b.email; dryRun = b.dry_run ?? true;
    data = { token_hash: "DEBUG", redirect_to: `${SB_URL}/debug`, email_action_type: b.action_type ?? "signup", site_url: SB_URL };
  } else {
    // Flujo real: validar la firma del hook de Supabase (standardwebhooks).
    if (!hookSecret) return new Response(JSON.stringify({ error: { message: "hook secret missing" } }), { status: 500 });
    try {
      const wh = new Webhook(hookSecret.startsWith("v1,") ? hookSecret.slice(3) : hookSecret);
      const ev = wh.verify(raw, Object.fromEntries(req.headers)) as { user: { email: string }; email_data: EmailData };
      email = ev.user.email; data = ev.email_data;
    } catch (_e) {
      return new Response(JSON.stringify({ error: { message: "invalid signature" } }), { status: 401 });
    }
  }

  const brand = await brandFor(sb, email);
  const { subject, html } = renderAuthEmail(data.email_action_type, actionUrl(data), brand);
  if (dryRun) return new Response(JSON.stringify({ ok: true, brand, subject, html }), { status: 200, headers: { "content-type": "application/json" } });

  const from = `${brand.name ?? "Cuenta"} <noreply@raisen.agency>`;
  const r = await sendResend(resendKey, from, email, subject, html);
  if (!r.ok) return new Response(JSON.stringify({ error: { message: `resend ${r.status}` } }), { status: 500 });
  return new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
});
