import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { friendlyConnErr } from "@connectors/application/fnError";

// Borrado de datos importados (delete-on-request de Intuit + honra la Privacy Policy "removemos los datos en 30 días").
// CEO+ (connector_purge). Borra el respaldo crudo + la procedencia; los registros ya adoptados por los departamentos
// se conservan (son del tenant). Visible esté conectado o no, porque el borrado se pide normalmente tras desconectar.
export function QuickBooksDataControls() {
  const { locale } = useI18n(); const es = locale === "es";
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState("");
  const purge = async () => {
    if (!window.confirm(es ? "¿Borrar TODOS los datos importados de QuickBooks (respaldo + procedencia)? Los registros ya adoptados por tus departamentos se conservan. No se puede deshacer." : "Delete ALL imported QuickBooks data (backup + provenance)? Records already adopted by your departments are kept. This cannot be undone.")) return;
    setBusy(true); setMsg("");
    const { data, error } = await supabase.rpc("connector_purge", { p_key: "quickbooks" });
    if (error) { setMsg(friendlyConnErr(error.message, es)); setBusy(false); return; }
    const r = data as { import_rows?: number; mapped_rows?: number } | null;
    setMsg(es ? `Borrado: ${r?.import_rows ?? 0} de respaldo · ${r?.mapped_rows ?? 0} de procedencia.` : `Deleted: ${r?.import_rows ?? 0} backup · ${r?.mapped_rows ?? 0} provenance.`);
    setBusy(false);
  };
  return (
    <div className="space-y-1 border-t border-border pt-3">
      <button type="button" disabled={busy} onClick={() => void purge()} aria-busy={busy}
        className="rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50">{busy ? "…" : (es ? "Borrar datos importados de QuickBooks" : "Delete imported QuickBooks data")}</button>
      {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
    </div>
  );
}
