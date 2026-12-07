import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { emptyDominio, type DominioData } from "@admin/presentation/strategic-plan/dominio.types";
import { normalizeDominio } from "@admin/presentation/strategic-plan/dominio.normalize";

type Plan = Record<string, unknown>;

// Carga el plan del tenant y expone la hoja VARIABLES DE DOMINIO (clave 'dominio' del mismo registro). Sin migración.
// `patch` muta en vivo (refleja en el triángulo); `save` persiste preservando el resto del plan (equipo + proceso).
export function useDominioPlan() {
  const [plan, setPlan] = useState<Plan>({});
  const [dominio, setDominio] = useState<DominioData>(emptyDominio());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_strategic_plan").then(({ data, error }) => {
      if (!on) return;
      const p = (!error && data && typeof data === "object" ? (data as Plan) : {}) as Plan;
      setPlan(p);
      setDominio(normalizeDominio(p.dominio));
      setLoading(false);
    });
    return () => { on = false; };
  }, []);

  const patch = useCallback((p: Partial<DominioData>) => setDominio((e) => ({ ...e, ...p })), []);

  const save = useCallback(async () => {
    setSaving(true);
    const next = { ...plan, dominio };
    const { error } = await supabase.rpc("save_my_strategic_plan", { p_data: next });
    if (!error) setPlan(next);
    setSaving(false);
    return !error;
  }, [plan, dominio]);

  return { dominio, patch, save, loading, saving };
}
