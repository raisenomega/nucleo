import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";

export const Route = createFileRoute("/_authenticated/planes/agentes")({ component: AgentesCatalogo });

// Catálogo de agentes para compra INDIVIDUAL (stub). Rutas + botones primero; Stripe en rebanada posterior.
function AgentesCatalogo() {
  const { can } = useModuleAccess();
  if (!can("planes", "view")) return <Navigate to="/dashboard" />;
  return (
    <div className="min-h-screen bg-white px-5 py-10 text-neutral-900 md:px-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-bold tracking-[0.2em] text-neutral-400">CONTRATAR INDIVIDUAL</p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">Catálogo de agentes<span className="text-amber-500">.</span></h1>
        <p className="mt-3 max-w-2xl text-sm text-neutral-500">Contrata agentes uno por uno, sin pack. El catálogo con precios por agente y el pago se activan en breve.</p>
        <div className="mt-8 rounded-xl bg-neutral-50 p-10 text-center">
          <p className="text-sm font-bold text-neutral-800">Próximamente</p>
          <p className="mt-1 text-xs text-neutral-500">Aquí verás cada agente con su precio individual.</p>
        </div>
        <Link to="/planes" className="mt-8 inline-block rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-bold text-white">Volver a Planes</Link>
      </div>
    </div>
  );
}
