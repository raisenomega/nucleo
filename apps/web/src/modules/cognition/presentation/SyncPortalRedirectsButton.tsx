import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { supabase } from "@shared/lib/supabase";
import { useToast } from "@shared/providers/toast-context";

// Super-admin: sincroniza la lista blanca de Redirect URLs de Auth con el /portal de cada tenant (Edge
// sync-portal-redirects). UNA acción cubre a todos los tenants; idempotente (nunca borra). Reemplaza el
// alta manual tenant por tenant del magic link del portal.
export function SyncPortalRedirectsButton() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("sync-portal-redirects", { body: {} });
    setBusy(false);
    const r = data as { ok?: boolean; total?: number; reason?: string } | null;
    if (error || !r?.ok) { toast.error(`No se pudo sincronizar${r?.reason ? ": " + r.reason : ""}`); return; }
    toast.success(`Accesos sincronizados: portal + invitaciones (${r.total}).`);
  }
  return (
    <button type="button" disabled={busy} onClick={() => void run()}
      className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground disabled:opacity-50">
      <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> {busy ? "Sincronizando…" : "Sincronizar accesos (portal + invitaciones)"}
    </button>
  );
}
