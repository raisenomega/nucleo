import { useState } from "react";
import { CreditCard } from "lucide-react";

// DIR-D-Pay-3 · Botón Pagar (cáscara): nace solo con cita aceptada + servicio que cobra.
// Sin Stripe aún → al tocar muestra "Próximamente" (cero dinero real; el pro decide antes de cobrar).
export function BookingPayButton({ amount, label, soon }: { amount: number; label: string; soon: string }) {
  const [clicked, setClicked] = useState(false);
  return (
    <div className="mt-4">
      <button type="button" onClick={() => setClicked(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-green-600 px-3 py-2 text-sm font-bold text-white hover:bg-green-700">
        <CreditCard className="h-4 w-4" />{label} ${amount.toFixed(2)}
      </button>
      {clicked && <p className="mt-2 text-center text-xs text-muted-foreground">{soon}</p>}
    </div>
  );
}
