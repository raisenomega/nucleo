import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useZohoSync } from "@connectors/application/useZohoSync.hook";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";

const LABELS: Record<string, string> = {
  "books.contact": "contactos", "books.item": "ítems", "books.invoice": "facturas",
  "crm.leads": "leads", "crm.accounts": "cuentas", "crm.deals": "negocios", "crm.contacts": "contactos CRM",
};

// Zoho conectado (Z1): "Sincronizar" baja el respaldo crudo (Books + CRM) a Documentos→Backup. El reparto a
// departamentos llega en Z2 (se mapea contra los payloads reales). Desconectar + borrar datos robustos.
export function ZohoConnected() {
  const { locale } = useI18n(); const es = locale === "es";
  const { latest, mapped, syncing, err, sync } = useZohoSync(es);
  const [busy, setBusy] = useState(false); const [dErr, setDErr] = useState(""); const [pMsg, setPMsg] = useState("");
  const disconnect = async () => {
    setBusy(true); setDErr("");
    const { error } = await supabase.functions.invoke("connector-oauth/revoke/zoho", { body: {} });
    if (error) { const r = await fnErrorMessage(error); setDErr(r ? friendlyConnErr(r, es) : (es ? "No se pudo desconectar." : "Could not disconnect.")); setBusy(false); return; }
    window.location.reload();
  };
  const purge = async () => {
    if (!window.confirm(es ? "¿Borrar los datos importados de Zoho? No se puede deshacer." : "Delete imported Zoho data? Cannot be undone.")) return;
    setPMsg(""); const { data, error } = await supabase.rpc("connector_purge", { p_key: "zoho" });
    if (error) { setPMsg(friendlyConnErr(error.message, es)); return; }
    const r = data as { import_rows?: number } | null;
    setPMsg(es ? `Borrado: ${r?.import_rows ?? 0} registros de respaldo.` : `Deleted: ${r?.import_rows ?? 0} backup rows.`);
  };
  const counts = latest?.counts ?? {};
  const summary = Object.entries(counts).map(([k, v]) => `${v} ${LABELS[k] ?? k}`).join(" · ");
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-green-600/40 bg-green-600/10 p-3 text-sm text-foreground">✓ {es ? "Zoho conectado (Books + CRM)." : "Zoho connected (Books + CRM)."}</p>
      <div className="rounded-lg border border-border p-3">
        <p className="text-sm font-semibold text-foreground">{es ? "Sincronizar mi cuenta de Zoho" : "Sync my Zoho account"}</p>
        <p className="mt-1 text-xs text-muted-foreground">{es ? "Baja el respaldo (CRM) Y reparte: cuentas+contactos → Clientes · leads+negocios → Leads/pipeline (negocios con su monto). Con procedencia." : "Pulls the CRM backup AND distributes: accounts+contacts → Customers · leads+deals → Leads/pipeline. With provenance."}</p>
        {latest?.finished_at && <p className="mt-2 text-xs text-muted-foreground">{es ? "Última sync:" : "Last sync:"} {new Date(latest.finished_at).toLocaleString(locale)} · {summary || "—"}{(latest.status === "error" || latest.status === "partial") ? ` · ⚠️ ${latest.error ?? latest.status}` : ""}</p>}
        {mapped && <p className="mt-1 text-xs font-bold text-green-600">{es ? "Repartido:" : "Distributed:"} +{mapped.accounts ?? 0} {es ? "empresas" : "accounts"} · +{mapped.contacts ?? 0} {es ? "contactos" : "contacts"} · +{mapped.leads ?? 0} leads · +{mapped.deals ?? 0} {es ? "negocios" : "deals"}</p>}
        {err && <p role="alert" className="mt-1 text-xs text-destructive">{err}</p>}
        <button type="button" disabled={syncing} onClick={() => void sync()} aria-busy={syncing} className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{syncing ? (es ? "Sincronizando…" : "Syncing…") : (es ? "Sincronizar ahora" : "Sync now")}</button>
      </div>
      {dErr && <p role="alert" className="text-sm text-destructive">{dErr}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void disconnect()} aria-busy={busy} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-secondary disabled:opacity-50">{busy ? "…" : (es ? "Desconectar" : "Disconnect")}</button>
        <button type="button" onClick={() => void purge()} className="rounded-lg border border-destructive/40 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10">{es ? "Borrar datos importados" : "Delete imported data"}</button>
      </div>
      {pMsg && <p className="text-xs text-muted-foreground">{pMsg}</p>}
    </div>
  );
}
