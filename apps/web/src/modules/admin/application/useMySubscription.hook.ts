import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type MembershipStatus = "active" | "paused" | "disabled" | "platform";
export type Subscription = { planBase: string | null; status: MembershipStatus; packCode: string | null; graceUntil: string | null };

// Suscripción del tenant a la plataforma (RPC get_my_subscription, tenant-facing). sub=null => RPC aún
// sin aplicar → la UI degrada con gracia. Con fila o sin ella, el RPC devuelve defaults honestos.
export function useMySubscription() {
  const [sub, setSub] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_subscription").then(({ data, error }) => {
      if (!on) return;
      const d = !error && data && typeof data === "object"
        ? (data as { plan_base?: string | null; status?: string; pack_code?: string | null; grace_until?: string | null }) : null;
      setSub(d ? { planBase: d.plan_base ?? null, status: (d.status as MembershipStatus) ?? "active", packCode: d.pack_code ?? null, graceUntil: d.grace_until ?? null } : null);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);
  return { sub, loading };
}
