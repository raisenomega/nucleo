import { useEffect } from "react";
import { useSearch } from "@tanstack/react-router";
import { supabase } from "@shared/lib/supabase";

// CERT #10: al volver del checkout (?checkout=success) la activación la hace el webhook de plataforma
// ASYNC. Sin esto, el bloqueo de BillingGate (trial vencido) seguiría en pie hasta recargar a mano.
// Polleamos la señal autoritativa (tenants.status deja de ser 'trial', o cambia el plan) y recargamos
// UNA vez cuando aterriza. Si el webhook ya corrió al cargar, no detecta cambio y no recarga (estado fresco).
async function snap(): Promise<{ status: string | null; plan: string | null }> {
  const [t, s] = await Promise.all([
    supabase.from("tenants").select("status").maybeSingle(),
    supabase.rpc("get_my_subscription"),
  ]);
  return {
    status: (t.data as { status?: string } | null)?.status ?? null,
    plan: (s.data as { plan_base?: string } | null)?.plan_base ?? null,
  };
}

export function useCheckoutActivation(): void {
  const search = useSearch({ strict: false }) as { checkout?: string };
  useEffect(() => {
    if (search.checkout !== "success") return;
    let stop = false, tries = 0, init: { status: string | null; plan: string | null } | null = null;
    void snap().then((s) => { init = s; });
    const iv = setInterval(() => {
      if (stop) return;
      tries += 1;
      if (tries >= 6) { stop = true; clearInterval(iv); return; } // ~15s techo
      void snap().then((s) => {
        if (!init || stop) return;
        const activated = (init.status === "trial" && s.status !== "trial") || (s.plan !== init.plan && s.plan !== null);
        if (activated) { stop = true; clearInterval(iv); window.location.reload(); }
      });
    }, 2500);
    return () => { stop = true; clearInterval(iv); };
  }, [search.checkout]);
}
