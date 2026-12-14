import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";

// Aterrizaje de recuperación: tras clicar el link, el cliente ya estableció sesión (detectSessionInUrl)
// y /login nos monta en modo recovery. Aquí el usuario fija su contraseña y entra. No crea cuenta nueva.
export function ResetPasswordForm() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const field = "w-full rounded-lg bg-secondary text-foreground p-3 font-body";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pw.length < 8) return void setError(t("minPassword"));
    if (pw !== confirm) return void setError(t("passwordMismatch"));
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (err) return void setError(err.message);
    void navigate({ to: "/dashboard" });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-3">
        <h1 className="text-center font-display text-2xl font-bold text-foreground">{t("setNewPassword")}</h1>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={t("createPassword")} aria-label={t("createPassword")} autoComplete="new-password" className={field} />
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={t("confirmPassword")} aria-label={t("confirmPassword")} autoComplete="new-password" className={field} />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary text-primary-foreground p-3 font-body font-bold disabled:opacity-50">{busy ? "…" : t("setNewPassword")}</button>
      </form>
    </main>
  );
}
