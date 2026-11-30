import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { useOAuthConnect } from "@connectors/application/useOAuthConnect.hook";
import { useConnectors } from "@connectors/application/useConnectors.hook";

// Conectar QuickBooks (R3a): pegar Client ID + Secret → Vault + consentimiento OAuth. Estado desde el entitlement.
export function QuickBooksPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  const { start } = useOAuthConnect();
  const { items } = useConnectors();
  const connected = items.find((c) => c.key === "quickbooks")?.active ?? false;
  const [id, setId] = useState(""); const [secret, setSecret] = useState(""); const [busy, setBusy] = useState(false);
  const connect = async () => { if (!id.trim() || !secret.trim()) return; setBusy(true); const ok = await start("quickbooks", id.trim(), secret.trim()); if (!ok) setBusy(false); };
  const inp = "w-full rounded border border-border bg-background p-2 text-sm text-foreground";
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <span className="font-display font-bold text-foreground">📘 QuickBooks Online</span>
        {connected && <span className="rounded bg-green-600/15 px-2 py-0.5 text-xs font-bold text-green-600">{es ? "Conectado" : "Connected"}</span>}
      </div>
      <p className="text-sm text-muted-foreground">{es ? "Conectá QuickBooks (sandbox o real) para bajar tus clientes/facturas a núcleo. El secret se cifra en el Vault." : "Connect QuickBooks to import your data. The secret is encrypted in the Vault."}</p>
      {!connected && <>
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="Client ID" className={inp} />
        <input value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Client Secret" type="password" className={inp} />
        <button type="button" disabled={busy || !id.trim() || !secret.trim()} onClick={() => void connect()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : (es ? "Conectar" : "Connect")}</button>
      </>}
    </div>
  );
}
