import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useConnectors } from "@connectors/application/useConnectors.hook";

// Conectar/Desconectar QuickBooks (modo PLATAFORMA): el usuario solo da clic → inicia sesión en SU QuickBooks →
// autoriza. No registra app ni pega keys (la app es una sola de la plataforma; el Edge arma la URL y revoca).
export function QuickBooksPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  const { items } = useConnectors();
  const connected = items.find((c) => c.key === "quickbooks")?.active ?? false;
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const connect = async () => {
    setBusy(true); setErr("");
    const { data, error } = await supabase.functions.invoke("connector-oauth/start/quickbooks", { body: { return_url: window.location.origin } });
    const authUrl = (data as { authorize_url?: string } | null)?.authorize_url;
    if (error || !authUrl) { setErr(es ? "No se pudo iniciar la conexión." : "Could not start."); setBusy(false); return; }
    window.location.href = authUrl;
  };
  const disconnect = async () => {
    setBusy(true); setErr("");
    const { error } = await supabase.functions.invoke("connector-oauth/revoke/quickbooks", { body: {} });
    if (error) { setErr(es ? "No se pudo desconectar." : "Could not disconnect."); setBusy(false); return; }
    window.location.reload();
  };
  return (
    <div className="space-y-3">
      {connected
        ? <>
            <p className="rounded-lg border border-green-600/40 bg-green-600/10 p-3 text-sm text-foreground">✓ {es ? "QuickBooks conectado. Ya podés bajar tu data al CRM." : "QuickBooks connected."}</p>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button type="button" disabled={busy} onClick={() => void disconnect()}
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-secondary disabled:opacity-50">{busy ? "…" : (es ? "Desconectar" : "Disconnect")}</button>
          </>
        : <>
            <p className="text-sm text-muted-foreground">{es ? "Conectá tu QuickBooks en un clic: iniciás sesión en TU cuenta real y autorizás a núcleo. No tenés que crear ni configurar nada." : "Connect your QuickBooks in one click — sign in to your account and authorize."}</p>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button type="button" disabled={busy} onClick={() => void connect()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (es ? "Conectar QuickBooks" : "Connect QuickBooks")}</button>
          </>}
    </div>
  );
}
