import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type Person = { id: string; name: string };
export type SegData = {
  state: "none" | "locked" | "ok"; canAct: boolean;
  map: Record<string, { personId: string; personName: string }>; people: Person[];
};
type SegRow = { function_code: string; person_id: string | null; person_name: string | null };

const EMPTY: SegData = { state: "none", canAct: false, map: {}, people: [] };

// FF-11d.2 · Asignaciones de la matriz de segregación + personas del negocio (get_company_people) para el
// selector. La plantilla de 14 funciones y las 10 reglas COSO viven en el dominio; aquí solo el estado vivo.
export function useForenseSegregation() {
  const [data, setData] = useState<SegData>(EMPTY);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const [{ data: seg }, { data: ppl }] = await Promise.all([
      supabase.rpc("get_forense_segregation"),
      supabase.rpc("get_company_people"),
    ]);
    const r = seg as { state: string; can_act?: boolean; items?: SegRow[] } | null;
    if (!r || r.state === "none") return setData(EMPTY);
    if (r.state === "locked") return setData({ ...EMPTY, state: "locked" });
    const map: Record<string, { personId: string; personName: string }> = {};
    for (const it of r.items ?? []) if (it.person_id) map[it.function_code] = { personId: it.person_id, personName: it.person_name ?? "" };
    const people = ((ppl as { id: string; full_name: string }[] | null) ?? []).map((p) => ({ id: p.id, name: p.full_name }));
    setData({ state: "ok", canAct: !!r.can_act, map, people });
  }, []);
  useEffect(() => { void load(); }, [load]);
  const assign = useCallback(async (functionCode: string, personId: string | null, personName: string | null) => {
    setBusy(true);
    await supabase.rpc("forense_segregation_set", { p_function_code: functionCode, p_person_id: personId, p_person_name: personName });
    setBusy(false);
    void load();
  }, [load]);
  return { data, busy, assign };
}
