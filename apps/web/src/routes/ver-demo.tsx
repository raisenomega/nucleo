import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { useMounted } from "@shared/hooks/useMounted";

// Acceso DIRECTO al demo (tenant demo configurado por env): auto-login con la cuenta demo y entra al sistema.
// Público, SOLO demo. NO toca /login ni ninguna contraseña existente — ruta nueva y aislada. Si ya hay sesión
// (usuario real), NO la reemplaza: entra directo a su dashboard. Un usuario real que caiga aquí no es desplazado.
export const Route = createFileRoute("/ver-demo")({ component: VerDemo });

// Credenciales/host/nombre del demo desde env (Vercel/.env.local) — sin literal de cliente en el núcleo.
const EMAIL = (import.meta.env.VITE_DEMO_EMAIL ?? "").trim();
const PASS = import.meta.env.VITE_DEMO_PASS ?? "";
const DEMO_HOST = (import.meta.env.VITE_DEMO_HOST ?? "").trim();
const DEMO_NAME = (import.meta.env.VITE_DEMO_NAME ?? "").trim();

function VerDemo() {
  const nav = useNavigate();
  const mounted = useMounted();
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!mounted) return;
    let off = false;
    // BLINDAJE: el auto-login del demo SOLO corre en el host del demo. En cualquier otro host (p.ej.
    // app.zramos.com) NO auto-loguea — va al login normal. Evita entrar al demo desde el host de otro tenant.
    const host = window.location.hostname;
    const allowed = [DEMO_HOST, "localhost", "127.0.0.1"].filter(Boolean);
    if (!EMAIL || !DEMO_HOST || !allowed.includes(host)) {
      void nav({ to: "/login" }); return;
    }
    void (async () => {
      const { data } = await supabase.auth.getSession();
      let session = data.session;
      if (session) {
        // Sesión del demo ya existe: refrescar re-ejecuta custom_access_token_hook → claims frescos (cura un JWT
        // viejo sin user_role tras una rotación de llaves de Supabase). Si el refresh falla, relogin limpio.
        const { error } = await supabase.auth.refreshSession();
        if (error) { await supabase.auth.signOut(); session = null; }
      }
      if (!session) {
        const { error } = await supabase.auth.signInWithPassword({ email: EMAIL, password: PASS });
        if (error) { if (!off) setErr(error.message); return; }
      }
      if (!off) void nav({ to: "/dashboard" });
    })();
    return () => { off = true; };
  }, [mounted, nav]);
  return (
    <main className="grid min-h-screen place-items-center bg-background p-6 text-center text-foreground">
      <div className="space-y-2">
        {DEMO_NAME && <p className="font-display text-2xl font-bold">{DEMO_NAME}</p>}
        <p className="text-sm text-muted-foreground">{err ?? "Entrando al demo…"}</p>
      </div>
    </main>
  );
}
