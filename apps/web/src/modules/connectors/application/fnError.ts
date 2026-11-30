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
