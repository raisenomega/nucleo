import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { emptyDestino, type DestinoData, type BlockKey, type Mark } from "@admin/presentation/strategic-plan/destino.types";
import { normalizeDestino } from "@admin/presentation/strategic-plan/destino.normalize";

type Plan = Record<string, unknown>;

// Carga el plan del tenant y expone la sesión DESTINO (clave 'destino' del mismo registro). Sin migración.
// `mark` fija la comprensión de un bloque; `setField` escribe un input; `save` persiste preservando el resto del plan.
export function useDestinoPlan() {
  const [plan, setPlan] = useState<Plan>({});
  const [data, setData] = useState<DestinoData>(emptyDestino());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_strategic_plan").then(({ data: d, error }) => {
      if (!on) return;
      const p = (!error && d && typeof d === "object" ? (d as Plan) : {}) as Plan;
      setPlan(p);
      setData(normalizeDestino(p.destino));
      setLoading(false);
    });
    return () => { on = false; };
  }, []);

  const mark = useCallback((k: BlockKey, m: Mark) => setData((e) => ({ ...e, reads: { ...e.reads, [k]: m } })), []);
  const setField = useCallback((key: string, v: string) => setData((e) => ({ ...e, fields: { ...e.fields, [key]: v } })), []);

  const save = useCallback(async () => {
    setSaving(true);
    const next = { ...plan, destino: data };
    const { error } = await supabase.rpc("save_my_strategic_plan", { p_data: next });
    if (!error) setPlan(next);
    setSaving(false);
    return !error;
  }, [plan, data]);

  return { data, mark, setField, save, loading, saving };
}
