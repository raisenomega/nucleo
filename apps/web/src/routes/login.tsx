import { useState, useEffect, useRef } from "react";
import { createFileRoute, useNavigate, Navigate, Link } from "@tanstack/react-router";
import { useAuth } from "@identity/application/useAuth.hook";
import { supabaseAuthAdapter } from "@identity/infrastructure/supabase-auth.adapter";
import type { AuthResult } from "@identity/domain/auth.types";
import { LoginFields } from "@identity/presentation/LoginFields";
import { ResetPasswordForm } from "@identity/presentation/ResetPasswordForm";
import { supabase } from "@shared/lib/supabase";
import { useBfcacheReload } from "@shared/lib/useBfcacheReload";
import { useHostBrand } from "@shared/providers/HostBrandProvider";

export const Route = createFileRoute("/login")({ component: Login });

const Centered = ({ children }: { children: React.ReactNode }) => (
  <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">{children}</main>
);

// Composition root + guard. Sesión activa (no de recuperación) no debe ver el login → al dashboard con replace.
function Login() {
  useBfcacheReload();
  const { session, isLoading, signIn } = useAuth(supabaseAuthAdapter);
  const [recovery, setRecovery] = useState(false);
  // El link de recuperación acuña una sesión; se detecta por el hash ANTES de que supabase-js lo consuma.
  const recoveryLink = useRef(typeof window !== "undefined" && window.location.hash.includes("type=recovery"));
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setRecovery(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  if (recovery) return <ResetPasswordForm />;
  if (isLoading) return <Centered><p className="text-sm text-muted-foreground">…</p></Centered>;
  if (session && !recoveryLink.current) return <Navigate to="/dashboard" replace />;
  return <LoginForm signIn={signIn} />;
}

function LoginForm({ signIn }: { signIn: (email: string, password: string) => Promise<AuthResult> }) {
  const hostBrand = useHostBrand();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const result = await signIn(email, password);
    setBusy(false);
    if (result.ok) void navigate({ to: "/dashboard", replace: true });
    else setError(result.error.message);
  }
  async function forgot() {
    if (!email) return void setError("Escribe tu correo primero");
    const { error: e } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` });
    setError(e ? e.message : null); setSent(!e);
  }
  return (
    <Centered>
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <Link to="/" className="block text-center text-sm text-muted-foreground hover:text-foreground">← Volver al inicio</Link>
        <h1 className="font-display text-3xl font-bold text-foreground text-center">{hostBrand?.display_name ?? ""}</h1>
        <LoginFields email={email} password={password} error={error} setEmail={setEmail} setPassword={setPassword} />
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary text-primary-foreground p-3 font-body font-bold disabled:opacity-50">{busy ? "Entrando…" : "Entrar"}</button>
        {sent ? <p className="text-sm text-green-600 text-center">Te enviamos un correo para restablecer tu contraseña</p> : null}
        <button type="button" onClick={() => void forgot()} className="w-full text-center text-xs text-muted-foreground underline">¿Olvidaste tu contraseña?</button>
        <p className="text-sm text-muted-foreground text-center">¿No tienes cuenta? <Link to="/registro" className="text-foreground">Prueba gratis por 7 días</Link></p>
        <p className="text-sm text-muted-foreground text-center">¿Te invitaron? <Link to="/invite" className="text-foreground">Crea tu cuenta</Link></p>
      </form>
    </Centered>
  );
}
