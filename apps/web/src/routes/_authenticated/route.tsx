import { createFileRoute, Navigate, redirect } from "@tanstack/react-router";
import { isDirectorioHost } from "@shared/seo/host";
import { SessionProvider, useSession } from "@shared/providers/SessionProvider";
import { ModuleAccessProvider } from "@shared/providers/ModuleAccessProvider";
import { BrandProvider } from "@shared/providers/BrandProvider";
import { DemoOwnerProvider } from "@shared/providers/DemoOwnerProvider";
import { ToastProvider } from "@shared/providers/ToastProvider";
import { AppLayout } from "@shared/components/AppLayout";
import { BillingGate } from "@shared/components/BillingGate";
import { MfaGate } from "@shared/components/MfaGate";
import { GpsProvider } from "@shared/gps/GpsProvider";

export const Route = createFileRoute("/_authenticated")({
  // Aislamiento de host (SSR-safe, isomórfico): el app de tenant NO vive en el subdominio del Directorio. Sin
  // este gate, rutas como /directorio (_authenticated) renderizaban el dashboard/BillingGate del tenant en
  // directorio.nucleoraisen.com (cruce de contextos). beforeLoad redirige a "/" = la superficie pública del Directorio.
  beforeLoad: () => { if (isDirectorioHost()) throw redirect({ to: "/" }); },
  component: AuthenticatedRoute,
});

// SessionProvider envuelve toda la app autenticada; el Guard lee la sesión de useSession().
function AuthenticatedRoute() {
  return (
    <SessionProvider>
      <Guard />
    </SessionProvider>
  );
}

function Guard() {
  const { session, isLoading } = useSession();
  if (isLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p className="text-muted-foreground font-body">Cargando…</p>
      </main>
    );
  }
  if (!session) return <Navigate to="/login" />;
  if (!session.tenantId && !session.role) return <Navigate to="/portal" />; // customer (sin claims de staff) → portal
  // ToastProvider debe envolver a BrandProvider: el guard cross-tenant (D6) usa useToast.
  return (
    <ToastProvider>
      <BrandProvider>
        <DemoOwnerProvider>
          <ModuleAccessProvider>
            <GpsProvider>
              <MfaGate>
                <BillingGate>
                  <AppLayout />
                </BillingGate>
              </MfaGate>
            </GpsProvider>
          </ModuleAccessProvider>
        </DemoOwnerProvider>
      </BrandProvider>
    </ToastProvider>
  );
}
