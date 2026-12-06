import { createFileRoute, Navigate, Link } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";

export const Route = createFileRoute("/_authenticated/planes/checkout")({
  component: Checkout,
  validateSearch: (s: Record<string, unknown>): { sku?: string } => ({ sku: typeof s.sku === "string" ? s.sku : undefined }),
});

// Checkout stub: el botón de compra ya es real, pero el pago (Stripe) se cablea en una rebanada posterior.
function Checkout() {
  const { can } = useModuleAccess();
  const { sku } = Route.useSearch();
  if (!can("planes", "view")) return <Navigate to="/dashboard" />;
  return (
    <div className="min-h-screen bg-white px-5 py-10 text-neutral-900 md:px-10">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-neutral-400">ACTIVACIÓN</p>
        <h1 className="mt-2 text-3xl font-bold">Activar plan<span className="text-amber-500">.</span></h1>
        <p className="mt-3 text-sm text-neutral-500">Seleccionaste <span className="font-bold text-neutral-800">{sku ?? "—"}</span>. Estamos conectando el pago seguro — pronto podrás completar la activación aquí.</p>
        <Link to="/planes" className="mt-8 inline-block rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-bold text-white">Volver a Planes</Link>
      </div>
    </div>
  );
}
