import { useState } from "react";
import { Search } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { Discovered } from "@connectors/application/useMailboxes.hook";

// Presets de host/puerto + autodetección por DNS. Al conectar VERIFICA el login IMAP real y solo guarda si pasa.
const PRESETS: Record<string, { imap: string; smtp: string; ip: number; sp: number }> = {
  hostinger: { imap: "imap.hostinger.com", smtp: "smtp.hostinger.com", ip: 993, sp: 465 },
  gmail: { imap: "imap.gmail.com", smtp: "smtp.gmail.com", ip: 993, sp: 465 },
  outlook: { imap: "outlook.office365.com", smtp: "smtp.office365.com", ip: 993, sp: 587 },
  otro: { imap: "", smtp: "", ip: 993, sp: 465 },
};
const presetOf = (k: string): { imap: string; smtp: string; ip: number; sp: number } => PRESETS[k] ?? { imap: "", smtp: "", ip: 993, sp: 465 };

export function MailboxImapForm({ onConnect, onDiscover, onVerify }: {
  onConnect: (email: string, label: string, password: string, imapHost: string, smtpHost: string, imapPort: number, smtpPort: number) => Promise<boolean>;
  onDiscover: (email: string) => Promise<Discovered | null>;
  onVerify: (email: string, password: string, imapHost: string, imapPort: number) => Promise<{ ok: boolean; error: string }>;
}) {
  const { t, locale } = useI18n(); const es = locale === "es";
  const h0 = presetOf("hostinger");
  const [preset, setPreset] = useState("hostinger");
  const [email, setEmail] = useState(""); const [label, setLabel] = useState(""); const [pass, setPass] = useState("");
  const [imap, setImap] = useState(h0.imap); const [smtp, setSmtp] = useState(h0.smtp);
  const [ip, setIp] = useState("993"); const [sp, setSp] = useState("465");
  const [busy, setBusy] = useState(false); const [finding, setFinding] = useState(false); const [detect, setDetect] = useState<{ ok: boolean; msg: string } | null>(null);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const pick = (k: string) => { setPreset(k); const x = presetOf(k); setImap(x.imap); setSmtp(x.smtp); setIp(String(x.ip)); setSp(String(x.sp)); };
  const find = async () => {
    if (!email.includes("@")) return; setFinding(true); setDetect(null);
    const d = await onDiscover(email.trim()); setFinding(false);
    if (!d) { setDetect({ ok: false, msg: es ? "No se detectó solo — elegí el proveedor o escribí los servidores." : "Not auto-detected — pick the provider or type the servers." }); return; }
    setImap(d.imap_host); setSmtp(d.smtp_host); setIp(String(d.imap_port)); setSp(String(d.smtp_port)); setPreset("auto");
    setDetect(d.source === "guess"
      ? { ok: false, msg: es ? "Sugerencia sin confirmar — revisá los servidores o elegí el proveedor." : "Unconfirmed guess — check the servers or pick the provider." }
      : { ok: true, msg: (es ? "Detectado: " : "Detected: ") + d.provider });
  };
  const go = async () => {
    if (!email.trim() || !pass) return; setBusy(true); setResult(null);
    const v = await onVerify(email.trim(), pass, imap.trim(), Number(ip) || 993);
    if (!v.ok) { setBusy(false); setResult({ ok: false, msg: v.error || (es ? "No se pudo verificar." : "Could not verify.") }); return; }
    const ok = await onConnect(email.trim(), label.trim(), pass, imap.trim(), smtp.trim(), Number(ip) || 993, Number(sp) || 465);
    setBusy(false);
    if (ok) { setResult({ ok: true, msg: es ? "Conectado y verificado ✓" : "Connected and verified ✓" }); setEmail(""); setLabel(""); setPass(""); setDetect(null); }
    else setResult({ ok: false, msg: es ? "Se verificó pero no se pudo guardar." : "Verified but could not save." });
  };
  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-3">
      <div className="flex gap-2">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ventas@tudominio.com" className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-sm" />
        <button type="button" disabled={finding} onClick={() => void find()} className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground disabled:opacity-50"><Search className="h-4 w-4" />{finding ? "…" : (es ? "Buscar" : "Find")}</button>
      </div>
      {detect && <p className={`text-xs ${detect.ok ? "font-bold text-green-600" : "text-muted-foreground"}`}>{detect.ok ? "✓ " : ""}{detect.msg}</p>}
      <select value={preset} onChange={(e) => pick(e.target.value)} className="w-full rounded-lg border border-border bg-background p-2 text-sm">
        {preset === "auto" && <option value="auto">{es ? "Autodetectado" : "Auto-detected"}</option>}
        <option value="hostinger">Hostinger</option><option value="gmail">Gmail</option><option value="outlook">Outlook / Microsoft 365</option><option value="otro">{t("mbxOther")}</option>
      </select>
      <div className="flex gap-2">
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("name")} className="w-32 rounded-lg border border-border bg-background p-2 text-sm" />
        <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder={t("mbxPassword")} className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-sm" />
      </div>
      <div className="flex gap-2">
        <input value={imap} onChange={(e) => setImap(e.target.value)} placeholder="IMAP host" className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-xs" />
        <input value={ip} onChange={(e) => setIp(e.target.value)} placeholder="993" className="w-16 rounded-lg border border-border bg-background p-2 text-xs" />
        <input value={smtp} onChange={(e) => setSmtp(e.target.value)} placeholder="SMTP host" className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2 text-xs" />
        <input value={sp} onChange={(e) => setSp(e.target.value)} placeholder="465" className="w-16 rounded-lg border border-border bg-background p-2 text-xs" />
      </div>
      {result && <p className={`text-xs font-bold ${result.ok ? "text-green-600" : "text-destructive"}`}>{result.msg}</p>}
      <button type="button" disabled={busy} onClick={() => void go()} className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy ? (es ? "Verificando…" : "Verifying…") : t("mbxConnectImap")}</button>
    </div>
  );
}
