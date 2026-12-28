// Edge: Send Email Hook de Auth. Resend con marca del TENANT (white-label) o de plataforma NÚCLEO si no hay tenant. Firma standardwebhooks, verify_jwt=false (NUNCA --no-verify-jwt). Deploy: supabase functions deploy auth-email-hook. Vault: resend_api_key + auth_email_hook_secret.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";
import { renderAuthEmail, type Brand } from "./render.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

// Profesional del Directorio: sin tenant -> identidad de plataforma NÚCLEO + aterriza en el subdominio.
const PRO_SOURCE = "professional_directory";
const PRO_LOGIN = "https://directorio.nucleoraisen.com/pro/login";
const PLATFORM_BRAND: Brand = { tenant_id: null, name: "Plataforma NÚCLEO", logo_url: null }; // logo va en TEXTO (render.ts), no img

type EmailData = { token_hash: string; redirect_to: string; email_action_type: string; site_url: string };

async function brandFor(sb: ReturnType<typeof createClient>, email: string): Promise<Brand> {
  const { data } = await sb.rpc("auth_email_brand", { p_email: email });
  return (data as Brand | null) ?? { tenant_id: null, name: null, logo_url: null };
}

function actionUrl(d: EmailData): string { // verify SIEMPRE en SB_URL (site_url ya trae /auth/v1 y duplicaba)
  const base = SB_URL.replace(/\/+$/, "");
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
  let email = ""; let data: EmailData; let dryRun = false; let source = ""; let name = "";

  // Modo debug (solo con la service role en x-debug-key): prueba rendering/resolución sin firma ni activar el hook.
  if (req.headers.get("x-debug-key") === SERVICE && SERVICE) {
    const b = JSON.parse(raw) as { email: string; action_type?: string; dry_run?: boolean; signup_source?: string; display_name?: string };
    email = b.email; dryRun = b.dry_run ?? true; source = b.signup_source ?? ""; name = b.display_name ?? "";
    data = { token_hash: "DEBUG", redirect_to: `${SB_URL}/debug`, email_action_type: b.action_type ?? "signup", site_url: SB_URL };
  } else {
    // Flujo real: validar la firma del hook de Supabase (standardwebhooks).
    if (!hookSecret) return new Response(JSON.stringify({ error: { message: "hook secret missing" } }), { status: 500 });
    try {
      const wh = new Webhook(hookSecret.startsWith("v1,") ? hookSecret.slice(3) : hookSecret);
      const ev = wh.verify(raw, Object.fromEntries(req.headers)) as { user: { email: string; user_metadata?: { signup_source?: string; display_name?: string } }; email_data: EmailData };
      email = ev.user.email; data = ev.email_data;
      source = typeof ev.user.user_metadata?.signup_source === "string" ? ev.user.user_metadata.signup_source : "";
      name = typeof ev.user.user_metadata?.display_name === "string" ? ev.user.user_metadata.display_name : "";
    } catch (_e) {
      return new Response(JSON.stringify({ error: { message: "invalid signature" } }), { status: 401 });
    }
  }

  const isPro = source === PRO_SOURCE; // sin tenant -> plataforma NÚCLEO + redirect al subdominio (ver PRO_SOURCE arriba)
  if (isPro) data = { ...data, redirect_to: PRO_LOGIN };
  const t = isPro ? null : await brandFor(sb, email);
  const brand: Brand = t && t.tenant_id ? t : PLATFORM_BRAND;
  const { subject, html } = renderAuthEmail(data.email_action_type, actionUrl(data), brand, name);
  if (dryRun) return new Response(JSON.stringify({ ok: true, brand, subject, html }), { status: 200, headers: { "content-type": "application/json" } });

  const from = `${brand.name ?? "Cuenta"} <noreply@raisen.agency>`;
  const r = await sendResend(resendKey, from, email, subject, html);
  if (!r.ok) return new Response(JSON.stringify({ error: { message: `resend ${r.status}` } }), { status: 500 });
  return new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
});
