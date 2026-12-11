import { useState } from "react";
import { CreditCard } from "lucide-react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";

// Pago directo desde /aprobar: dispara el checkout de Stripe con el invoice_token ya creado al ACEPTAR
// (sin pasar por /factura). Ante cualquier error de la RPC (stripe_not_enabled, stripe_rejected, red)
// cae a /factura/$token, que muestra la factura branded + PDF y maneja Stripe deshabilitado con gracia.
export function DirectInvoicePayButton({ token }: { token: string }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  const pay = async () => {
    setBusy(true);
    const { data } = await supabase.rpc("create_stripe_checkout_session", { p_invoice_token: token, p_order_token: null });
    const r = data as { checkout_url?: string } | null;
    window.location.assign(r?.checkout_url ?? `/factura/${token}`);
  };

  return (
    <button type="button" disabled={busy} onClick={() => void pay()}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 font-bold text-white disabled:opacity-50">
      <CreditCard className="h-5 w-5" /> {busy ? t("payProcessing") : t("payWithCardNow")}
    </button>
  );
}
