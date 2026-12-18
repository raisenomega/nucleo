// Edge Function: webhook de PLATAFORMA (dev@nucleo cobra suscripcion a los TENANTS). Stripe regular, NO Connect.
// A diferencia del webhook BYOK (por-tenant, ?tenant_id= en la URL, secret por tenant), este usa el secret+whsec
// UNICOS de la plataforma (platform_stripe_creds, service_role) y resuelve el tenant desde session.metadata.tenant_id
// (lo setea platform_subscription_checkout). Al recibir checkout.session.completed enciende el plan base en
// tenant_subscription o el flag Forense; pack_21/email quedan registrados sin activar (no fallan).
//
// Deploy (Jojo): supabase functions deploy platform-stripe-webhook   (verify_jwt=false fijado en config.toml; NO usar --no-verify-jwt)
// Endpoint UNICO (sin ?tenant_id=): https://ultwflbebsdhkphntjkw.supabase.co/functions/v1/platform-stripe-webhook
// Evento a suscribir en el dashboard de PLATAFORMA: checkout.session.completed
//
// Fail-closed: firma invalida -> 400; fallo de procesamiento -> 500 para que Stripe reintente; idempotencia real
// por event.id via handleOnce (reusa el molde del webhook BYOK, mismo stripe_webhook_events).
import Stripe from "https://esm.sh/stripe@14?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { handleOnce } from "../stripe-webhook/event-claim.ts";

type Sb = ReturnType<typeof createClient>;

// Traza de plataforma: que un fallo del webhook deje rastro en la base, no solo en los logs de Deno.
async function audit(sb: Sb, tenantId: string | null, action: string, values: Record<string, unknown>, risk = "high") {
  try {
    await sb.from("audit_log").insert({
      tenant_id: tenantId, action, entity_type: "platform_stripe_webhook", new_values: values, risk_level: risk,
    });
  } catch { /* la traza nunca debe tumbar el manejo del evento */ }
}

// checkout.session.completed enciende; subscription.deleted/updated refleja el estado real (cancelar/impago
// bajan status + abren ventana de gracia). El resto (suscrito o no) no tiene handler y no es un fallo.
// Comprueba `error` de forma explicita porque supabase-js no lanza excepciones.
async function process(sb: Sb, stripe: Stripe, tenantId: string, event: Stripe.Event): Promise<string | null> {
  const t = event.type;
  let res: { error: { message?: string } | null } | null = null;
  if (t === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    let payload = session as unknown as Record<string, unknown>;
    // B1: la sesión NO trae current_period_end (vive en la suscripción). Se recupera e inyecta
    // para que el RPC lo persista al activar (determinista, sin depender del orden de eventos).
    if (session.subscription) {
      try {
        const sub = await stripe.subscriptions.retrieve(session.subscription as string);
        payload = { ...payload, current_period_end: sub.current_period_end };
      } catch { /* best-effort: sin fecha ahora, la llena luego customer.subscription.updated */ }
    }
    res = await sb.rpc("process_platform_checkout", { p_tenant_id: tenantId, p_session: payload });
  } else if (t === "customer.subscription.deleted" || t === "customer.subscription.updated")
    res = await sb.rpc("process_platform_subscription_event", { p_tenant_id: tenantId, p_sub: event.data.object });
  else return null;
  return res?.error ? (res.error.message ?? "error desconocido de RPC") : null;
}

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  if (!sig) return new Response("Bad request", { status: 400 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: creds } = await supabase.rpc("platform_stripe_creds");
  if (!creds?.secret_key || !creds?.webhook_secret) return new Response("Platform Stripe not configured", { status: 400 });

  const stripe = new Stripe(creds.secret_key, { apiVersion: "2024-06-20" });
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig, creds.webhook_secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const obj = event.data.object as Record<string, unknown>;
  const meta = (obj.metadata ?? {}) as Record<string, unknown>;
  const tenantId = typeof meta.tenant_id === "string" && meta.tenant_id !== "" ? meta.tenant_id : null;

  // Un checkout.session.completed sin tenant en metadata no se puede activar: fail-closed (400, con traza critica)
  // para que Stripe reintente y no se pierda un cobro. Otros tipos de evento sin tenant simplemente no tienen
  // handler (no es fallo) -> 200.
  if (!tenantId) {
    if (event.type === "checkout.session.completed") {
      await audit(supabase, null, "platform_webhook_no_tenant", { stripe_event_id: event.id }, "critical");
      return new Response("Missing tenant metadata", { status: 400 });
    }
    return new Response("OK", { status: 200 });
  }

  // C2: el id de stripe_webhook_events se namespacea ('plat_') porque la tabla es COMPARTIDA con el webhook
  // BYOK; dos cuentas Stripe distintas podrían (en teoría) emitir el mismo event.id y colisionar la PK.
  // stripe_event_id conserva el id crudo para el rastro de auditoría.
  const reply = await handleOnce(supabase,
    { id: `plat_${event.id}`, tenant_id: tenantId, stripe_event_id: event.id, event_type: event.type, payload: event },
    () => process(supabase, stripe, tenantId, event),
    (what, detail) => audit(supabase, tenantId, `platform_webhook_${what}`,
      { stripe_event_id: event.id, event_type: event.type, ...detail }, what === "in_flight" ? "medium" : "critical"));
  return new Response(reply.body, { status: reply.status });
});
