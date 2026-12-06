import { useNavigate } from "@tanstack/react-router";

// Botón de compra real (CTA). Navega al checkout stub con el SKU. Stripe se cablea en una rebanada posterior.
export function BuyButton({ sku, label = "Activar plan" }: { sku: string; label?: string }) {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => void navigate({ to: "/planes/checkout", search: { sku } })}
      className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-600">
      {label}
    </button>
  );
}
