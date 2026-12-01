import { useEffect, useState } from "react";
import { Mail, Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMailboxes } from "@connectors/application/useMailboxes.hook";
import { MailboxRow } from "@connectors/presentation/MailboxRow";
import { MailboxImapForm } from "@connectors/presentation/MailboxImapForm";

// Buzones de correo por proveedor: "imap" (Correo corporativo · autodetección) o "google" (Google Workspace · OAuth).
export function MailboxesPanel({ provider }: { provider: "google" | "imap" }) {
  const { t } = useI18n();
  const { list, employees, loading, refresh, connect, connectImap, autodiscover, verifyImap, assignees, assign, remove } = useMailboxes();
  const [email, setEmail] = useState(""); const [label, setLabel] = useState("");
  useEffect(() => { const h = () => void refresh(); window.addEventListener("focus", h); return () => window.removeEventListener("focus", h); }, [refresh]);
  const addGoogle = async () => { if (!email.trim()) return; const ok = await connect(email.trim(), label.trim()); if (ok) { setEmail(""); setLabel(""); } };
  const rows = list.filter((m) => (m.provider ?? "google") === provider);
  return (
    <div className="space-y-3 rounded-xl border border-border bg-background p-3">
      <div>
        <p className="text-sm font-bold text-foreground"><Mail className="mr-1 inline h-4 w-4" />{t("mbxTitle")}</p>
        <p className="text-xs text-muted-foreground">{t("mbxHint")}</p>
      </div>
      {provider === "imap" ? <MailboxImapForm onConnect={connectImap} onDiscover={autodiscover} onVerify={verifyImap} /> : (
        <div className="flex flex-wrap items-center gap-2">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@gmail.com" className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-sm" />
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("name")} className="w-28 rounded-lg border border-border bg-background p-2 text-sm" />
          <button type="button" onClick={() => void addGoogle()} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" />{t("mbxAdd")}</button>
        </div>
      )}
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : rows.length === 0 ? <p className="text-sm text-muted-foreground">{t("mbxNone")}</p>
        : <div className="space-y-2">{rows.map((m) => <MailboxRow key={m.id} m={m} employees={employees} loadAssignees={assignees} onAssign={assign} onRemove={remove} />)}</div>}
    </div>
  );
}
