import { useState } from "react";
import { CreditCard } from "lucide-react";

// DIR-D-Pay-3 · Botón Pagar (cáscara, inline): nace solo con cita aceptada + servicio que cobra.
// Sin Stripe aún → al tocar muestra "Próximamente" (cero dinero real; el pro decide antes de cobrar).
export function BookingPayButton({ amount, label, soon }: { amount: number; label: string; soon: string }) {
  const [clicked, setClicked] = useState(false);
  return (
    <button type="button" onClick={() => setClicked(true)} disabled={clicked} title={soon}
      className="inline-flex items-center gap-1 rounded-md bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-70">
      <CreditCard className="h-3.5 w-3.5" />{clicked ? soon : `${label} $${amount.toFixed(2)}`}
    </button>
  );
}
