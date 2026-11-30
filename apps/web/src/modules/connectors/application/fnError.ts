// Lee el motivo REAL de un fallo de supabase.functions.invoke: en 4xx/5xx del Edge, supabase-js deja el cuerpo en
// error.context (un Response), NO en data. Devuelve el string `error` que mandó el Edge, o "" si no hay.
// (Las RPC —supabase.rpc— traen el motivo en error.message, no por esta vía.)
export async function fnErrorMessage(error: unknown): Promise<string> {
  const ctx = (error as { context?: Response } | null)?.context;
  if (ctx && typeof ctx.json === "function") {
    try { const b = (await ctx.json()) as { error?: string }; if (b?.error) return b.error; } catch { /* sin cuerpo JSON */ }
  }
  return "";
}

// Traduce el código/mensaje del Edge a una instrucción ACCIONABLE y nativa (sin SQL). Devuelve el mismo texto si no matchea.
export function friendlyConnErr(reason: string, es: boolean): string {
  const r = reason.toLowerCase();
  if (r.includes("no autorizado") || r.includes("no_autorizado"))
    return es ? "Tu sesión perdió el rol de administrador. Cerrá sesión y volvé a entrar para reactivarlo." : "Your session lost its admin role. Log out and back in.";
  if (r.includes("app_global_no_configurada") || r.includes("faltan las llaves"))
    return es ? "Faltan las llaves de la app de QuickBooks (cargalas en el panel de superadmin, arriba)." : "The platform QuickBooks app keys are missing.";
  if (r.includes("conector no activo"))
    return es ? "El conector no está activo para este negocio." : "The connector is not active.";
  if (r.includes("invalid_grant") || r.includes("refresh_") || r.includes("sin token"))
    return es ? "La conexión con QuickBooks expiró o cambió. Desconectá y volvé a conectar." : "The QuickBooks connection expired. Disconnect and reconnect.";
  return reason;
}
