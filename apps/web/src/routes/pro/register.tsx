import { useEffect, useId, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { PasswordInput } from "@shared/components/PasswordInput";
import { currentLang } from "@shared/seo/lang";
import { DIR_COPY } from "@directorio-public/data/copy";
import { signUpProfessional } from "@shared/directorio/directorio-auth";

export const Route = createFileRoute("/pro/register")({ component: ProRegister });

// Registro del profesional del Directorio (DIR-1c). Crea la cuenta con signup_source='professional_directory'
// → el trigger NO crea tenant/trial/rol. El perfil (ficha) se llena en el onboarding (DIR-1d).
function ProRegister() {
  const c = DIR_COPY[currentLang() === "en" ? "en" : "es"];
  const nav = useNavigate();
  // Seguridad: con sesión activa el registro no debe ser accesible (ni por back) → al onboarding con replace.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => { if (data.session) void nav({ to: "/pro/unirse", replace: true }); });
  }, [nav]);
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const uid = useId(); const fld = "w-full rounded-lg bg-secondary p-3 text-foreground"; const lbl = "text-xs font-bold text-muted-foreground";
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null);
    if (f.pw !== f.pw2) return setErr(c.regPwMismatch);
    setBusy(true);
    const up = await signUpProfessional(f.name, f.email, f.pw);
    setBusy(false);
    if (up) return setErr(up === "invalid_input" ? c.regInvalid : up);
    setDone(true);
  };
  if (done) return <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground"><p className="max-w-sm text-center text-sm text-muted-foreground">{c.regDone}</p></main>;
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3">
        <h1 className="text-center font-display text-2xl font-bold">{c.regTitle}</h1>
        <div className="space-y-1"><label htmlFor={`${uid}-n`} className={lbl}>{c.regName}</label>
          <input id={`${uid}-n`} required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder={c.regName} className={fld} /></div>
        <div className="space-y-1"><label htmlFor={`${uid}-e`} className={lbl}>{c.emailLabel}</label>
          <input id={`${uid}-e`} type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder={c.emailLabel} className={fld} /></div>
        <div className="space-y-1"><label htmlFor={`${uid}-p`} className={lbl}>{c.pwLabel}</label>
          <PasswordInput id={`${uid}-p`} value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} placeholder={c.pwLabel} autoComplete="new-password" className={fld} />
          <p className="text-xs text-muted-foreground">{c.regPwRule}</p></div>
        <div className="space-y-1"><label htmlFor={`${uid}-p2`} className={lbl}>{c.regPwConfirm}</label>
          <PasswordInput id={`${uid}-p2`} value={f.pw2} onChange={(e) => setF({ ...f, pw2: e.target.value })} placeholder={c.regPwConfirm} autoComplete="new-password" className={fld} /></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary p-3 font-bold text-primary-foreground disabled:opacity-50">{busy ? "…" : c.regCta}</button>
        <p className="text-center text-sm text-muted-foreground">{c.haveAccount} <Link to="/pro/login" className="font-bold text-foreground">{c.login}</Link></p>
      </form>
    </main>
  );
}
