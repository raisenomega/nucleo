import { useState } from "react";
import { UserCircle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { enterPortal, type ProvisionRef } from "@shared/portal/portal-provision.repository";

// H.2/H.3: panel inline "Creá tu cuenta" tras aceptar una cotización ó colocar una orden. Email precargado
// (solo lectura) + fijar contraseña + Entrar al toque. El respaldo (magic link) ya salió por email en la
// provisión automática. La ref identifica el objeto (cotización ú orden); el Edge resuelve el email server-side.
export function PortalAccountPanel({ provision, email }: { provision: ProvisionRef; email: string }) {
  const { t } = useI18n();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function enter() {
    if (pw.length < 8) { setErr(t("portalAccountWeak")); return; }
    setBusy(true); setErr("");
    const ok = await enterPortal(provision, pw);
    if (!ok) { setBusy(false); setErr(t("portalAccountError")); return; }
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (error) { setBusy(false); setErr(t("portalAccountError")); return; }
    window.location.assign("/portal");
  }

  return (
    <div className="mx-auto max-w-sm space-y-3 rounded-xl border border-border bg-secondary/40 p-4 text-left">
      <div className="flex items-center gap-2"><UserCircle className="h-5 w-5 text-primary" />
        <h3 className="font-bold text-foreground">{t("portalAccountTitle")}</h3></div>
      <p className="text-sm text-muted-foreground">{t("portalAccountMsg", { email })}</p>
      <input type="email" value={email} readOnly aria-label="email"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground" />
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={t("portalAccountPassword")}
        autoComplete="new-password" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      {err && <p className="text-xs font-semibold text-destructive">{err}</p>}
      <button type="button" disabled={busy} onClick={() => void enter()}
        className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
        {busy ? t("portalAccountEntering") : t("portalAccountEnter")}
      </button>
    </div>
  );
}
