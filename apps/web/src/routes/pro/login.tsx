import { useEffect, useId, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { PasswordInput } from "@shared/components/PasswordInput";
import { currentLang } from "@shared/seo/lang";
import { DIR_COPY } from "@directorio-public/data/copy";
import { signInProfessional } from "@shared/directorio/directorio-auth";

export const Route = createFileRoute("/pro/login")({ component: ProLogin });

// Login del profesional del Directorio. Al entrar va al onboarding (DIR-1d): si ya tiene ficha ve su estado, si no, el formulario.
function ProLogin() {
  const c = DIR_COPY[currentLang() === "en" ? "en" : "es"];
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", pw: "" });
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const uid = useId(); const fld = "w-full rounded-lg bg-secondary p-3 text-foreground"; const lbl = "text-xs font-bold text-muted-foreground";
  // Seguridad: si ya hay sesión, el login no debe ser accesible (ni por back) → fuera con replace.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => { if (data.session) void nav({ to: "/pro/unirse", replace: true }); });
  }, [nav]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    const inErr = await signInProfessional(f.email, f.pw);
    setBusy(false);
    if (inErr) return setErr(inErr);
    void nav({ to: "/pro/unirse", replace: true });
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3">
        <h1 className="text-center font-display text-2xl font-bold">{c.loginTitle}</h1>
        <div className="space-y-1"><label htmlFor={`${uid}-e`} className={lbl}>{c.emailLabel}</label>
          <input id={`${uid}-e`} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder={c.emailLabel} className={fld} /></div>
        <div className="space-y-1"><label htmlFor={`${uid}-p`} className={lbl}>{c.pwLabel}</label>
          <PasswordInput id={`${uid}-p`} value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} placeholder={c.pwLabel} autoComplete="current-password" className={fld} /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary p-3 font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : c.login}</button>
        <p className="text-center text-sm text-muted-foreground">{c.noAccount} <Link to="/pro/register" className="font-bold text-foreground">{c.register}</Link></p>
      </form>
    </main>
  );
}
