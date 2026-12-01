import { useEffect, useState } from "react";
import { Mail, Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMailboxes } from "@connectors/application/useMailboxes.hook";
import { MailboxRow } from "@connectors/presentation/MailboxRow";
import { MailboxImapForm } from "@connectors/presentation/MailboxImapForm";

// Panel admin "Buzones de correo" (Config → Conectores, CEO/admin). Dos vías: IMAP/SMTP (Hostinger…) o Google OAuth.
export function MailboxesPanel() {
  const { t } = useI18n();
  const { list, employees, loading, refresh, connect, connectImap, assignees, assign, remove } = useMailboxes();
  const [mode, setMode] = useState<"imap" | "google">("imap");
  const [email, setEmail] = useState(""); const [label, setLabel] = useState("");
  useEffect(() => { const h = () => void refresh(); window.addEventListener("focus", h); return () => window.removeEventListener("focus", h); }, [refresh]);
  const addGoogle = async () => { if (!email.trim()) return; const ok = await connect(email.trim(), label.trim()); if (ok) { setEmail(""); setLabel(""); } };
  const tab = (k: "imap" | "google", txt: string) => <button type="button" onClick={() => setMode(k)} className={`rounded-lg px-3 py-1.5 text-sm font-bold ${mode === k ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{txt}</button>;
  return (
    <div className="space-y-3 rounded-xl border border-border bg-background p-3">
      <div>
        <p className="text-sm font-bold text-foreground"><Mail className="mr-1 inline h-4 w-4" />{t("mbxTitle")}</p>
        <p className="text-xs text-muted-foreground">{t("mbxHint")}</p>
      </div>
      <div className="flex gap-2">{tab("imap", t("mbxTabImap"))}{tab("google", "Google")}</div>
      {mode === "imap" ? <MailboxImapForm onConnect={connectImap} /> : (
        <div className="flex flex-wrap items-center gap-2">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@gmail.com" className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-sm" />
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("name")} className="w-28 rounded-lg border border-border bg-background p-2 text-sm" />
          <button type="button" onClick={() => void addGoogle()} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" />{t("mbxAdd")}</button>
        </div>
      )}
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : list.length === 0 ? <p className="text-sm text-muted-foreground">{t("mbxNone")}</p>
        : <div className="space-y-2">{list.map((m) => <MailboxRow key={m.id} m={m} employees={employees} loadAssignees={assignees} onAssign={assign} onRemove={remove} />)}</div>}
    </div>
  );
}
