import { useState } from "react";
import { Mail } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMailboxes } from "@connectors/application/useMailboxes.hook";
import { MailboxInbox } from "@connectors/presentation/MailboxInbox";
import { SignatureConfigPage } from "@connectors/presentation/SignatureConfigPage";

// Buzones del usuario en Redes: chips de los buzones conectados/asignados → al elegir uno, su bandeja.
export function RedesMailboxes() {
  const { locale } = useI18n(); const es = locale === "es";
  const { list, loading } = useMailboxes();
  const [sel, setSel] = useState(""); const [cfg, setCfg] = useState(false);
  const connected = list.filter((m) => m.status === "connected");
  if (loading) return <p className="text-sm text-muted-foreground">…</p>;
  if (connected.length === 0) return (
    <div className="rounded-lg border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">{es ? "No tenés buzones conectados o asignados. Conéctalos en Config → Conectores → Correo corporativo." : "No connected or assigned mailboxes. Connect them in Settings → Connectors → Corporate email."}</p>
    </div>
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {connected.map((m) => (
          <button key={m.id} type="button" onClick={() => setSel(sel === m.id ? "" : m.id)}
            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-bold text-foreground ${sel === m.id ? "border-primary bg-primary/10" : "border-border bg-card hover:bg-secondary"}`}>
            <Mail className="h-4 w-4" />{m.label || m.email}
          </button>
        ))}
      </div>
      {sel && (cfg ? <SignatureConfigPage mailboxId={sel} onBack={() => setCfg(false)} /> : <MailboxInbox mailboxId={sel} onConfig={() => setCfg(true)} />)}
    </div>
  );
}
