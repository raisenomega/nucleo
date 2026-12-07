import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { emptyProceso, type ProcesoData } from "@admin/presentation/strategic-plan/proceso.types";
import { normalizeProceso } from "@admin/presentation/strategic-plan/proceso.normalize";

type Plan = Record<string, unknown>;

// Carga el plan del tenant y expone la hoja PROCESO (clave 'proceso' del mismo registro que EQUIPO). Misma
// migración, sin cambios de BD. `patch` muta en vivo; `save` persiste preservando el resto del plan (incl. equipo).
export function useProcesoPlan() {
  const [plan, setPlan] = useState<Plan>({});
  const [proceso, setProceso] = useState<ProcesoData>(emptyProceso());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_strategic_plan").then(({ data, error }) => {
      if (!on) return;
      const p = (!error && data && typeof data === "object" ? (data as Plan) : {}) as Plan;
      setPlan(p);
      setProceso(normalizeProceso(p.proceso));
      setLoading(false);
    });
    return () => { on = false; };
  }, []);

  const patch = useCallback((p: Partial<ProcesoData>) => setProceso((e) => ({ ...e, ...p })), []);

  const save = useCallback(async () => {
    setSaving(true);
    const next = { ...plan, proceso };
    const { error } = await supabase.rpc("save_my_strategic_plan", { p_data: next });
    if (!error) setPlan(next);
    setSaving(false);
    return !error;
  }, [plan, proceso]);

  return { proceso, patch, save, loading, saving };
}
