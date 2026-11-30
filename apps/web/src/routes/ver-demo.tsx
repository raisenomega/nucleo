import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { useMounted } from "@shared/hooks/useMounted";

// Acceso DIRECTO al demo (marca Wudy): auto-login con la cuenta demo y entra al sistema. Público, SOLO demo.
// NO toca /login ni ninguna contraseña existente — ruta nueva y aislada. Si ya hay sesión (usuario real), NO
// la reemplaza: entra directo a su dashboard. Así un usuario real que caiga aquí no es desplazado al demo.
export const Route = createFileRoute("/ver-demo")({ component: VerDemo });

const EMAIL = "wudy@site.com";
const PASS = "Wudy12345";

function VerDemo() {
  const nav = useNavigate();
  const mounted = useMounted();
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!mounted) return;
    let off = false;
    // BLINDAJE: el auto-login del demo SOLO corre en el host de Wudy. En cualquier otro host (p.ej.
    // app.zramos.com) NO auto-loguea — va al login normal. Evita entrar al demo desde el host de otro tenant.
    const host = window.location.hostname;
    if (host !== "app.wudy.site" && host !== "localhost" && host !== "127.0.0.1") {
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
        <p className="font-display text-2xl font-bold">Wudy Solutions LLC</p>
        <p className="text-sm text-muted-foreground">{err ?? "Entrando al demo…"}</p>
      </div>
    </main>
  );
}
