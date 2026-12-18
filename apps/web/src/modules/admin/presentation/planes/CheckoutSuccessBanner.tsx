import { useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { CheckCircle2, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { PLANES_COPY } from "./planes.copy";

// D3: aviso de retorno del checkout (/planes?checkout=success). Descartable. La activación real
// la hace el webhook de plataforma; este banner solo confirma el pago al usuario que vuelve de Stripe.
export function CheckoutSuccessBanner() {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const search = useSearch({ strict: false }) as { checkout?: string };
  const [show, setShow] = useState(search.checkout === "success");
  if (!show) return null;
  return (
    <div className="mx-auto mb-8 flex max-w-5xl items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
      <div className="min-w-0 flex-1">
        <p className="font-bold text-emerald-900">{c.checkoutSuccessTitle}</p>
        <p className="mt-0.5 text-sm text-emerald-800">{c.checkoutSuccessBody}</p>
      </div>
      <button type="button" onClick={() => setShow(false)} aria-label={c.dismiss} className="shrink-0 text-emerald-700 hover:text-emerald-900">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
