import type { ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { useAuth } from "@identity/application/useAuth.hook";
import { supabaseAuthAdapter } from "@identity/infrastructure/supabase-auth.adapter";

// Gate robusto del subárbol /pro (mismo motor que _authenticated). isLoading evita el flash de contenido;
// Navigate con replace no deja rastro en el historial. require='session' exige sesión (onboarding);
// require='anon' expulsa al ya logueado (login/registro). El hueco de bfcache lo cierra pro/route.tsx.
export function ProAuthGuard({ require, children }: { require: "session" | "anon"; children: ReactNode }) {
  const { session, isLoading } = useAuth(supabaseAuthAdapter);
  const wrap = "flex min-h-screen items-center justify-center bg-background text-foreground";
  if (isLoading) return <main className={wrap}><p className="text-sm text-muted-foreground">…</p></main>;
  if (require === "session" && !session) return <Navigate to="/pro/login" replace />;
  if (require === "anon" && session) return <Navigate to="/pro/unirse" replace />;
  return <>{children}</>;
}
