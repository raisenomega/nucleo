import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useConnectorApp } from "@connectors/application/useConnectorApp.hook";

// SUPERADMIN · Llaves de la app de PLATAFORMA (Intuit): una sola para todos los tenants. Se guardan en Vault y el Edge
// las lee con fallback a los secretos de entorno → una rotación de llaves de Supabase ya no rompe conectar/sincronizar.
export function PlatformAppKeysPanel({ connectorKey }: { connectorKey: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { status, saving, msg, save } = useConnectorApp(connectorKey);
  const [id, setId] = useState(""); const [secret, setSecret] = useState(""); const [base, setBase] = useState("");
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const submit = () => { if (id && secret) void save(id.trim(), secret.trim(), base.trim()).then((ok) => { if (ok) { setId(""); setSecret(""); setBase(""); } }); };
  return (
    <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
      <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300"><KeyRound className="h-3.5 w-3.5" />{es ? "Superadmin · Llaves de la app de plataforma (Intuit)" : "Superadmin · Platform app keys (Intuit)"}</p>
      <p className="text-[11px] text-muted-foreground">{status?.configured
        ? (es ? `Configurada (client_id ${status.client_id_hint ?? ""}). Pegalas de nuevo para reemplazar.` : `Configured (client_id ${status.client_id_hint ?? ""}). Paste again to replace.`)
        : (es ? "Faltan. Pegá las llaves de tu app en Intuit Developer → Keys & OAuth. Quedan en Vault (no en el navegador) y sobreviven a rotaciones de Supabase." : "Missing. Paste your Intuit app keys (Keys & OAuth). Stored in Vault, survive Supabase rotations.")}</p>
      <input className={fld} placeholder="Client ID" value={id} onChange={(e) => setId(e.target.value)} autoComplete="off" />
      <input className={fld} type="password" placeholder="Client Secret" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="off" />
      <input className={fld} placeholder={es ? "API base (opcional; vacío = sandbox)" : "API base (optional; empty = sandbox)"} value={base} onChange={(e) => setBase(e.target.value)} />
      <div className="flex items-center gap-2">
        <button type="button" disabled={saving || !id || !secret} onClick={submit} aria-busy={saving}
          className="rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-50">{saving ? "…" : (es ? "Guardar llaves" : "Save keys")}</button>
        {msg === "ok" ? <span className="text-xs font-bold text-green-600">{es ? "Guardado ✓" : "Saved ✓"}</span>
          : msg && <span role="alert" className="text-xs text-destructive">{msg}</span>}
      </div>
    </div>
  );
}
