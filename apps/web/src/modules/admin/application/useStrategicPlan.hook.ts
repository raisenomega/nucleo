import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { emptyEquipo, type EquipoData } from "@admin/presentation/strategic-plan/plan.types";
import { normalizeEquipo } from "@admin/presentation/strategic-plan/plan.normalize";

type Plan = Record<string, unknown>;

// Carga el plan estratégico del tenant (get_my_strategic_plan) y expone la hoja EQUIPO con edición en vivo:
// `patch` muta la copia de trabajo (la hoja de abajo refleja al instante) y `save` persiste (save_my_strategic_plan).
export function useStrategicPlan() {
  const [plan, setPlan] = useState<Plan>({});
  const [equipo, setEquipo] = useState<EquipoData>(emptyEquipo());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_strategic_plan").then(({ data, error }) => {
      if (!on) return;
      const p = (!error && data && typeof data === "object" ? (data as Plan) : {}) as Plan;
      setPlan(p);
      setEquipo(normalizeEquipo(p.equipo));
      setLoading(false);
    });
    return () => { on = false; };
  }, []);

  const patch = useCallback((p: Partial<EquipoData>) => setEquipo((e) => ({ ...e, ...p })), []);

  const save = useCallback(async () => {
    setSaving(true);
    const next = { ...plan, equipo };
    const { error } = await supabase.rpc("save_my_strategic_plan", { p_data: next });
    if (!error) setPlan(next);
    setSaving(false);
    return !error;
  }, [plan, equipo]);

  return { equipo, patch, save, loading, saving };
}
