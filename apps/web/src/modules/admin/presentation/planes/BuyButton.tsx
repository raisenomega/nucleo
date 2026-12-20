import { usePlatformCheckout } from "./use-platform-checkout";

// Botón de compra. Lanza el Checkout real de plataforma vía el hook compartido; si falla, avisa el motivo.
export function BuyButton({ sku, label }: { sku: string; label: string }) {
  const { busy, start } = usePlatformCheckout();
  return (
    <button type="button" disabled={busy} onClick={() => void start(sku)}
      className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-600 disabled:opacity-60">
      {label}
    </button>
  );
}
