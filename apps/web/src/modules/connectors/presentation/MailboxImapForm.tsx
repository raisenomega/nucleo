import { useState } from "react";
import { useI18n } from "@shared/i18n";

// Presets de host por proveedor (el usuario solo elige y escribe correo + contraseña). "otro" = manual.
const PRESETS: Record<string, { imap: string; smtp: string }> = {
  hostinger: { imap: "imap.hostinger.com", smtp: "smtp.hostinger.com" },
  gmail: { imap: "imap.gmail.com", smtp: "smtp.gmail.com" },
  outlook: { imap: "outlook.office365.com", smtp: "smtp.office365.com" },
  otro: { imap: "", smtp: "" },
};
const presetOf = (k: string): { imap: string; smtp: string } => PRESETS[k] ?? { imap: "", smtp: "" };

export function MailboxImapForm({ onConnect }: {
  onConnect: (email: string, label: string, password: string, imapHost: string, smtpHost: string) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const [preset, setPreset] = useState("hostinger");
  const [email, setEmail] = useState(""); const [label, setLabel] = useState(""); const [pass, setPass] = useState("");
  const [imap, setImap] = useState(presetOf("hostinger").imap); const [smtp, setSmtp] = useState(presetOf("hostinger").smtp);
  const [busy, setBusy] = useState(false);
  const pick = (k: string) => { setPreset(k); const x = presetOf(k); setImap(x.imap); setSmtp(x.smtp); };
  const go = async () => { if (!email.trim() || !pass) return; setBusy(true); const ok = await onConnect(email.trim(), label.trim(), pass, imap.trim(), smtp.trim()); setBusy(false); if (ok) { setEmail(""); setLabel(""); setPass(""); } };
  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-3">
      <select value={preset} onChange={(e) => pick(e.target.value)} className="w-full rounded-lg border border-border bg-background p-2 text-sm">
        <option value="hostinger">Hostinger</option><option value="gmail">Gmail</option><option value="outlook">Outlook / Microsoft 365</option><option value="otro">{t("mbxOther")}</option>
      </select>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ventas@tudominio.com" className="w-full rounded-lg border border-border bg-background p-2 text-sm" />
      <div className="flex gap-2">
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("name")} className="w-32 rounded-lg border border-border bg-background p-2 text-sm" />
        <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder={t("mbxPassword")} className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-sm" />
      </div>
      <div className="flex gap-2">
        <input value={imap} onChange={(e) => setImap(e.target.value)} placeholder="IMAP host" className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-xs" />
        <input value={smtp} onChange={(e) => setSmtp(e.target.value)} placeholder="SMTP host" className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-xs" />
      </div>
      <button type="button" disabled={busy} onClick={() => void go()} className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : t("mbxConnectImap")}</button>
    </div>
  );
}
