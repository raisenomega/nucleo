import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useQbSync } from "@connectors/application/useQbSync.hook";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";
import { ConnectorMapCard } from "@connectors/presentation/ConnectorMapCard";

// QuickBooks conectado: bajar la empresa (snapshot/respaldo) con conteo honesto + desconectar (robusto + mensaje real).
const LABELS: Record<string, { es: string; en: string }> = {
  Customer: { es: "clientes", en: "customers" }, Invoice: { es: "facturas", en: "invoices" }, Item: { es: "ítems", en: "items" },
};

export function QuickBooksConnected() {
  const { locale } = useI18n(); const es = locale === "es";
  const { latest, syncing, err, sync } = useQbSync(es);
  const [busy, setBusy] = useState(false); const [dErr, setDErr] = useState("");
  const disconnect = async () => {
    setBusy(true); setDErr("");
    const { error } = await supabase.functions.invoke("connector-oauth/revoke/quickbooks", { body: {} });
    if (error) {
      const r = await fnErrorMessage(error);
      setDErr(r ? friendlyConnErr(r, es) : (es ? "No se pudo desconectar." : "Could not disconnect."));
      setBusy(false); return;
    }
    window.location.reload();
  };
  const counts = latest?.counts ?? {};
  const label = (k: string) => (es ? LABELS[k]?.es : LABELS[k]?.en) ?? k;
  const summary = Object.entries(counts).map(([k, v]) => `${v} ${label(k)}`).join(" · ");
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-green-600/40 bg-green-600/10 p-3 text-sm text-foreground">✓ {es ? "QuickBooks conectado." : "QuickBooks connected."}</p>
      <div className="rounded-lg border border-border p-3">
        <p className="text-sm font-semibold text-foreground">{es ? "Bajar mi data de QuickBooks" : "Pull my QuickBooks data"}</p>
        <p className="mt-1 text-xs text-muted-foreground">{es ? "Trae clientes, facturas e ítems a tu respaldo de núcleo (snapshot original)." : "Brings customers, invoices and items into your núcleo backup."}</p>
        {latest?.finished_at && <p className="mt-2 text-xs text-muted-foreground">{es ? "Última sync:" : "Last sync:"} {new Date(latest.finished_at).toLocaleString(locale)} · {summary || "—"}{latest.status === "error" ? ` · ⚠️ ${latest.error ?? "error"}` : ""}</p>}
        {err && <p role="alert" className="mt-1 text-xs text-destructive">{err}</p>}
        <button type="button" disabled={syncing} onClick={() => void sync()} aria-busy={syncing}
          className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{syncing ? (es ? "Sincronizando…" : "Syncing…") : (es ? "Sincronizar ahora" : "Sync now")}</button>
      </div>
      <ConnectorMapCard connectorKey="quickbooks" />
      {dErr && <p role="alert" className="text-sm text-destructive">{dErr}</p>}
      <button type="button" disabled={busy} onClick={() => void disconnect()} aria-busy={busy}
        className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-secondary disabled:opacity-50">{busy ? "…" : (es ? "Desconectar" : "Disconnect")}</button>
    </div>
  );
}
