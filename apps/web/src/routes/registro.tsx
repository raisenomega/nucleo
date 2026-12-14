import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { signUpErrorMessage } from "@shared/lib/signup-error";
import { PasswordInput } from "@shared/components/PasswordInput";
import { isRaisenHost } from "@shared/lib/brand-host";
import { useRaisenGuard } from "@shared/hooks/useRaisenGuard";
import { useMounted } from "@shared/hooks/useMounted";

export const Route = createFileRoute("/registro")({
  component: Registro,
});

function Registro() {
  const [form, setForm] = useState({ name: "", email: "", password: "", business_name: "", phone: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  useRaisenGuard();
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />; // SSR/1er render: placeholder neutro
  if (!isRaisenHost()) return null; // D2: producto Raisen solo en dominios operacionales

  function set(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    // handle_new_user (migr 111) crea tenant+profile+role server-side desde estos metadatos.
    // emailRedirectTo al host actual → al confirmar vuelve a /login, nunca al Site URL de otro tenant (cruce).
    const redir = typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
    const signUp = await supabase.auth.signUp({ email: form.email, password: form.password,
      options: { emailRedirectTo: redir, data: { full_name: form.name, business_name: form.business_name, phone: form.phone } } });
    if (signUp.data.session) await supabase.auth.signOut({ scope: "local" }); // autoconfirm: igual que /invite
    setBusy(false);
    const msg = signUp.error ? signUpErrorMessage(signUp.error) : null; // nunca el texto crudo
    if (msg) return void setError(msg);
    setDone(true); // alta nueva y email ya registrado: misma pantalla
  }

  const field = "w-full rounded-lg bg-secondary text-foreground p-3 font-body";
  if (done) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="max-w-sm text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-foreground">¡Cuenta creada!</h1>
          <p className="font-body text-muted-foreground">
            Revisa tu correo para confirmar tu email. Después podrás iniciar sesión.
          </p>
          <Link to="/login" className="inline-block text-foreground font-body font-bold">Ir a iniciar sesión</Link>
        </div>
      </main>
    );
  }
  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-3">
        <h1 className="font-display text-3xl font-bold text-foreground text-center">Prueba NÚCLEO gratis</h1>
        <input value={form.name} onChange={set("name")} placeholder="tu nombre" aria-label="tu nombre" autoComplete="name" className={field} />
        <input type="email" value={form.email} onChange={set("email")} placeholder="correo" aria-label="correo" autoComplete="email" className={field} />
        <PasswordInput value={form.password} onChange={set("password")} placeholder="contraseña" autoComplete="new-password" className={field} />
        <input value={form.business_name} onChange={set("business_name")} placeholder="nombre del negocio" aria-label="nombre del negocio" className={field} />
        <input value={form.phone} onChange={set("phone")} placeholder="teléfono" aria-label="teléfono" autoComplete="tel" className={field} />
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <button type="submit" disabled={busy} className="w-full rounded-lg bg-primary text-primary-foreground p-3 font-body font-bold disabled:opacity-50">
          {busy ? "Creando tu prueba…" : "Empezar 7 días gratis"}
        </button>
        <p className="text-sm text-muted-foreground text-center">
          ¿Ya tienes cuenta? <Link to="/login" className="text-foreground">Inicia sesión</Link>
        </p>
      </form>
    </main>
  );
}
