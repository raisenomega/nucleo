import { useState } from "react";
import { ForenseActivateModal } from "./ForenseActivateModal";

// CTA "Activar" del add-on Forense: abre el modal [Activar] (mes corriente + meses anteriores)
// en vez de ir directo al Checkout. El Checkout lo lanza el modal (platform_forense_checkout).
export function ForenseActivateButton({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className="mt-6 w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-600">
        {label}
      </button>
      {open && <ForenseActivateModal onClose={() => setOpen(false)} />}
    </>
  );
}
