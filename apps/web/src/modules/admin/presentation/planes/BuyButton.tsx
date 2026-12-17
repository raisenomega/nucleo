import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";

// Botón de compra. Intenta un Checkout real de plataforma (modo test o live según la key del
// conector); si el conector no está listo o el código no está en el catálogo, cae al stub.
export function BuyButton({ sku, label }: { sku: string; label: string }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    const { data } = await supabase.rpc("platform_subscription_checkout", { p_code: sku, p_return_origin: window.location.origin });
    setBusy(false);
    const url = (data as { checkout_url?: string } | null)?.checkout_url;
    if (url) { window.location.href = url; return; }
    void navigate({ to: "/planes/checkout", search: { sku } });
  };
  return (
    <button type="button" disabled={busy} onClick={() => void go()}
      className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-600 disabled:opacity-60">
      {label}
    </button>
  );
}
