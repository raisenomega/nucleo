import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useConnectors } from "@connectors/application/useConnectors.hook";
import { QuickBooksConnected } from "@connectors/presentation/QuickBooksConnected";

// Conectar QuickBooks (modo PLATAFORMA): un clic → inicia sesión en SU cuenta → autoriza. Sin keys.
// Ya conectado → delega en QuickBooksConnected (bajar data + desconectar).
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
  if (connected) return <QuickBooksConnected />;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{es ? "Conectá tu QuickBooks en un clic: iniciás sesión en TU cuenta real y autorizás a núcleo. No tenés que crear ni configurar nada." : "Connect your QuickBooks in one click — sign in to your account and authorize."}</p>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button type="button" disabled={busy} onClick={() => void connect()}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (es ? "Conectar QuickBooks" : "Connect QuickBooks")}</button>
    </div>
  );
}
