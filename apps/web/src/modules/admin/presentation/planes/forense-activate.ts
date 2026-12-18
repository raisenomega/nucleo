import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { useToast } from "@shared/providers/toast-context";

export type MonthRow = { month: string; hasRun: boolean; unlocked: boolean };

// Hook del modal [Activar]: trae TODOS los meses del GL (get_optimizer_months) para pintar el
// calendario por año, y dispara el Checkout mixto/one-time de plataforma con los meses elegidos.
export function useForenseActivate(errMsg: string) {
  const toast = useToast();
  const [rows, setRows] = useState<MonthRow[]>([]);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const { data } = await supabase.rpc("get_optimizer_months");
      if (alive && Array.isArray(data)) setRows(data as MonthRow[]);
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
    toast.error(res?.detail ?? errMsg);
    void error;
  };
  return { rows, sel, toggle, busy, pay };
}
