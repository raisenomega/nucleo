import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useAuth } from "@identity/application/useAuth.hook";
import { supabaseAuthAdapter } from "@identity/infrastructure/supabase-auth.adapter";
import { LoginFields } from "@identity/presentation/LoginFields";
import { ResetPasswordForm } from "@identity/presentation/ResetPasswordForm";
import { supabase } from "@shared/lib/supabase";
import { useHostBrand } from "@shared/providers/HostBrandProvider";

export const Route = createFileRoute("/login")({
  component: Login,
});

// Composition root: aquí se cablea el adapter concreto en el hook (DI).
function Login() {
  const { signIn } = useAuth(supabaseAuthAdapter);
  const hostBrand = useHostBrand();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [sent, setSent] = useState(false);

  // Aterrizaje de link de recuperación: supabase-js dispara PASSWORD_RECOVERY al detectar el token en la URL.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setRecovery(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await signIn(email, password);
    setBusy(false);
    if (result.ok) void navigate({ to: "/dashboard" });
    else setError(result.error.message);
  }

  // Olvidé mi contraseña: mismo motor que "Reenviar acceso", anclado a /login del host actual.
  async function forgot() {
    if (!email) return void setError("Escribe tu correo primero");
    const { error: e } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` });
    setError(e ? e.message : null); setSent(!e);
  }

  if (recovery) return <ResetPasswordForm />;
  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <Link to="/" className="block text-center text-sm text-muted-foreground hover:text-foreground">← Volver al inicio</Link>
        <h1 className="font-display text-3xl font-bold text-foreground text-center">{hostBrand?.display_name ?? ""}</h1>
        <LoginFields email={email} password={password} error={error} setEmail={setEmail} setPassword={setPassword} />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-primary text-primary-foreground p-3 font-body font-bold disabled:opacity-50"
        >
          {busy ? "Entrando…" : "Entrar"}
        </button>
        {sent ? <p className="text-sm text-green-600 text-center">Te enviamos un correo para restablecer tu contraseña</p> : null}
        <button type="button" onClick={() => void forgot()} className="w-full text-center text-xs text-muted-foreground underline">¿Olvidaste tu contraseña?</button>
        <p className="text-sm text-muted-foreground text-center">
          ¿No tienes cuenta?{" "}
          <Link to="/registro" className="text-foreground">Prueba gratis por 7 días</Link>
        </p>
        <p className="text-sm text-muted-foreground text-center">
          ¿Te invitaron? <Link to="/invite" className="text-foreground">Crea tu cuenta</Link>
        </p>
      </form>
    </main>
  );
}
