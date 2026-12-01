import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useSession } from "@shared/providers/SessionProvider";
import { useConnectors } from "@connectors/application/useConnectors.hook";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";
import { GoogleWorkspaceConnected } from "@connectors/presentation/GoogleWorkspaceConnected";
import { PlatformAppKeysPanel } from "@connectors/presentation/PlatformAppKeysPanel";
import { MailboxesPanel } from "@connectors/presentation/MailboxesPanel";

// Conectar Google Workspace (modo PLATAFORMA): un clic → autoriza acceso read-only a tu Calendar. Superadmin pega llaves.
export function GoogleWorkspacePanel() {
  const { locale } = useI18n(); const es = locale === "es";
  const { session } = useSession();
  const { items } = useConnectors();
  const c = items.find((x) => x.key === "google_workspace");
  const connected = c?.connected ?? false;
  const needsReauth = c?.needs_reauth ?? false;
  const isSuper = session?.role === "superadmin";
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const connect = async () => {
    setBusy(true); setErr("");
    const { data, error: e } = await supabase.functions.invoke("connector-oauth/start/google_workspace", { body: { return_url: window.location.origin } });
    const authUrl = (data as { authorize_url?: string } | null)?.authorize_url;
    if (e || !authUrl) { const reason = await fnErrorMessage(e); setErr(reason ? friendlyConnErr(reason, es) : (es ? "No se pudo iniciar la conexión." : "Could not start the connection.")); setBusy(false); return; }
    window.location.href = authUrl;
  };
  return (
    <div className="space-y-3">
      {isSuper && <PlatformAppKeysPanel connectorKey="google_workspace" />}
      {connected ? <GoogleWorkspaceConnected /> : (<>
        {needsReauth && <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-foreground">⚠️ {es ? "La conexión con Google expiró. Reconectá." : "Your Google connection expired. Reconnect."}</p>}
        <p className="text-sm text-muted-foreground">{es ? "Conectá tu Google Workspace en un clic: acceso de solo-lectura a tu Calendar, Contactos, Drive y Sheets." : "Connect your Google Workspace in one click (read-only Calendar, Contacts, Drive and Sheets access)."}</p>
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        <button type="button" disabled={busy} onClick={() => void connect()} aria-busy={busy} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (needsReauth ? (es ? "Reconectar Google" : "Reconnect Google") : (es ? "Conectar Google" : "Connect Google"))}</button>
      </>)}
      <MailboxesPanel provider="google" />
    </div>
  );
}
