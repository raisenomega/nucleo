import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";
import { useMounted } from "@shared/hooks/useMounted";

// Acceso DIRECTO al demo con login ANÓNIMO (sin credenciales): crea una sesión anónima y la ata al tenant demo
// (demo_join) para entrar al sistema sin registro. Público, SOLO en hosts en modo demo. NO toca /login ni ninguna
// sesión real: si ya hay sesión (usuario real o invitado anterior), NO se reemplaza; entra a su dashboard.
export const Route = createFileRoute("/ver-demo")({ component: VerDemo });

function VerDemo() {
  const nav = useNavigate();
  const mounted = useMounted();
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!mounted) return;
    let off = false;
    void (async () => {
      const { data: s } = await supabase.auth.getSession();
      if (s.session) {
        const { error } = await supabase.auth.refreshSession();
        if (!error) { if (!off) void nav({ to: "/dashboard" }); return; }
        await supabase.auth.signOut();
      }
      const host = window.location.hostname;
      const { data: isDemo } = await supabase.rpc("_public_is_demo_host", { _hostname: host });
      if (!isDemo) { void nav({ to: "/login" }); return; }
      const { error: e1 } = await supabase.auth.signInAnonymously();
      if (e1) { if (!off) setErr(e1.message); return; }
      const { error: e2 } = await supabase.rpc("demo_join", { _hostname: host });
      if (e2) { await supabase.auth.signOut(); if (!off) setErr(e2.message); return; }
      await supabase.auth.refreshSession(); // claims frescos: tenant_id + user_role
      if (!off) void nav({ to: "/dashboard" });
    })();
    return () => { off = true; };
  }, [mounted, nav]);
  return (
    <main className="grid min-h-screen place-items-center bg-background p-6 text-center text-foreground">
      <p className="text-sm text-muted-foreground">{err ?? "Entrando al demo…"}</p>
    </main>
  );
}
