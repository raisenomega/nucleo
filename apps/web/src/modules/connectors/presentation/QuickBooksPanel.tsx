import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { useSession } from "@shared/providers/SessionProvider";
import { useConnectors } from "@connectors/application/useConnectors.hook";
import { fnErrorMessage, friendlyConnErr } from "@connectors/application/fnError";
import { QuickBooksConnected } from "@connectors/presentation/QuickBooksConnected";
import { QuickBooksDataControls } from "@connectors/presentation/QuickBooksDataControls";
import { PlatformAppKeysPanel } from "@connectors/presentation/PlatformAppKeysPanel";

// Conectar QuickBooks (modo PLATAFORMA): un clic → inicia sesión en SU cuenta → autoriza. Superadmin ve además las
// llaves de la app de plataforma (por UI). "Conectado" se deriva del estado REAL del OAuth, no solo del entitlement.
export function QuickBooksPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  const { session } = useSession();
  const { items, loading, error } = useConnectors();
  const c = items.find((x) => x.key === "quickbooks");
  const connected = c?.connected ?? c?.active ?? false; // connected (OAuth real) con fallback al entitlement
  const needsReauth = c?.needs_reauth ?? false; // token muerto → ofrecer Reconectar (no mentir "conectado")
  const isSuper = session?.role === "superadmin";
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const connect = async () => {
    setBusy(true); setErr("");
    const { data, error: e } = await supabase.functions.invoke("connector-oauth/start/quickbooks", { body: { return_url: window.location.origin } });
    const authUrl = (data as { authorize_url?: string } | null)?.authorize_url;
    if (e || !authUrl) {
      const reason = await fnErrorMessage(e);
      setErr(reason ? friendlyConnErr(reason, es) : (es ? "No se pudo iniciar la conexión." : "Could not start the connection."));
      setBusy(false); return;
    }
    window.location.href = authUrl;
  };
  return (
    <div className="space-y-3">
      {isSuper && <PlatformAppKeysPanel connectorKey="quickbooks" />}
      {loading ? <p className="text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>
        : connected ? <QuickBooksConnected />
        : (<>
            {needsReauth && <p role="alert" className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-foreground">⚠️ {es ? "La conexión con QuickBooks expiró (token caducado). Reconectá para seguir sincronizando." : "Your QuickBooks connection expired (token). Reconnect to keep syncing."}</p>}
            <p className="text-sm text-muted-foreground">{es ? "Conectá tu QuickBooks en un clic: iniciás sesión en TU cuenta real y autorizás a núcleo. No tenés que crear ni configurar nada." : "Connect your QuickBooks in one click — sign in to your account and authorize."}</p>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
            <button type="button" disabled={busy} onClick={() => void connect()} aria-busy={busy}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (needsReauth ? (es ? "Reconectar QuickBooks" : "Reconnect QuickBooks") : (es ? "Conectar QuickBooks" : "Connect QuickBooks"))}</button>
          </>)}
      {c && <QuickBooksDataControls />}
    </div>
  );
}
