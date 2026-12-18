import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useToast } from "@shared/providers/toast-context";

type MonthRow = { month: string; hasRun: boolean; unlocked: boolean };
// Primer día del mes corriente en 'YYYY-MM-01' (el mes corriente lo cubre la suscripción, no el catch-up).
const curMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};

// Hook del modal [Activar]: lista los meses ANTERIORES comprables (regla dura §1-bis: solo con paquete
// generado y aún bloqueados) y dispara el Checkout mixto/one-time de plataforma.
export function useForenseActivate(errMsg: string) {
  const toast = useToast();
  const [months, setMonths] = useState<string[]>([]);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const { data } = await supabase.rpc("get_optimizer_months");
      const cur = curMonth();
      const avail = (Array.isArray(data) ? (data as MonthRow[]) : [])
        .filter((m) => m.hasRun && !m.unlocked && m.month < cur)
        .map((m) => m.month);
      if (alive) setMonths(avail);
    })();
    return () => { alive = false; };
  }, []);
  const toggle = (m: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(m)) n.delete(m); else n.add(m);
      return n;
    });
  const pay = async (activateSub: boolean) => {
    setBusy(true);
    const { data, error } = await supabase.rpc("platform_forense_checkout",
      { p_months: [...sel], p_activate_sub: activateSub, p_return_origin: window.location.origin });
    setBusy(false);
    const res = data as { checkout_url?: string; detail?: string } | null;
    if (res?.checkout_url) { window.location.href = res.checkout_url; return; }
    toast.error(res?.detail ?? (error ? errMsg : errMsg));
  };
  return { months, sel, toggle, busy, pay };
}
