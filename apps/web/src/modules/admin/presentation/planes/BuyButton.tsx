import { useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useToast } from "@shared/providers/toast-context";

type Res = { checkout_url?: string; error?: string; detail?: string } | null;
// Motivos por los que el checkout no abre (se muestran al usuario en vez de fallar mudo).
const MSG: Record<string, string> = {
  no_tenant: "Entra como usuario de un tenant (no como superadmin) para activar un plan.",
  platform_stripe_not_enabled: "Falta conectar y validar Stripe de plataforma en Mis Ingresos.",
  no_secret: "La clave de Stripe de plataforma no está disponible.",
  unknown_code: "Este ítem todavía no está disponible para cobro.",
  stripe_rejected: "Stripe rechazó la solicitud. Revisa la configuración.",
  stripe_unreachable: "No se pudo contactar a Stripe. Intenta de nuevo.",
};

// Botón de compra. Lanza el Checkout real de plataforma (modo test o live según la key del conector);
// si falla, muestra el motivo exacto en un aviso.
export function BuyButton({ sku, label }: { sku: string; label: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc("platform_subscription_checkout", { p_code: sku, p_return_origin: window.location.origin });
    setBusy(false);
    const res = data as Res;
    if (res?.checkout_url) { window.location.href = res.checkout_url; return; }
    const code = res?.error ?? (error ? "stripe_unreachable" : "unknown_code");
    const base = MSG[code] ?? "No se pudo iniciar el checkout.";
    toast.error(res?.detail ? `${base} (${res.detail})` : base);
  };
  return (
    <button type="button" disabled={busy} onClick={() => void go()}
      className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-600 disabled:opacity-60">
      {label}
    </button>
  );
}
