import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { emptyPilar, type PilarData, type PilarKey, type Pilar } from "@admin/presentation/strategic-plan/pilar.types";
import { normalizePilar } from "@admin/presentation/strategic-plan/pilar.normalize";

type Plan = Record<string, unknown>;

// Carga el plan del tenant y expone la hoja PILARES (clave 'pilares' del mismo registro). Sin migración.
// `set` muta un pilar en vivo (refleja en la pirámide); `save` persiste preservando el resto del plan.
export function usePilarPlan() {
  const [plan, setPlan] = useState<Plan>({});
  const [pilar, setPilar] = useState<PilarData>(emptyPilar());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_strategic_plan").then(({ data, error }) => {
      if (!on) return;
      const p = (!error && data && typeof data === "object" ? (data as Plan) : {}) as Plan;
      setPlan(p);
      setPilar(normalizePilar(p.pilares));
      setLoading(false);
    });
    return () => { on = false; };
  }, []);

  const set = useCallback((k: PilarKey, p: Partial<Pilar>) => setPilar((e) => ({ ...e, [k]: { ...e[k], ...p } })), []);

  const save = useCallback(async () => {
    setSaving(true);
    const next = { ...plan, pilares: pilar };
    const { error } = await supabase.rpc("save_my_strategic_plan", { p_data: next });
    if (!error) setPlan(next);
    setSaving(false);
    return !error;
  }, [plan, pilar]);

  return { pilar, set, save, loading, saving };
}
