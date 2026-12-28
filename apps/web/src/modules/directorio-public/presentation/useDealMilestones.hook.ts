// DIR-4d · Hitos de un deal: carga + agregar + alternar (hecho/pendiente), con reload.
import { useCallback, useEffect, useState } from "react";
import { listDealMilestones, addDealMilestone, toggleDealMilestone } from "@shared/directorio/directorio.milestones.repository";
import type { DealMilestone } from "@shared/directorio/deal.types";

export function useDealMilestones(dealId: string) {
  const [rows, setRows] = useState<DealMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const reload = useCallback(
    () => listDealMilestones(dealId).then(setRows).catch(() => {}).finally(() => setLoading(false)),
    [dealId],
  );
  useEffect(() => { void reload(); }, [reload]);
  const add = useCallback(async (name: string, due: string | null) => {
    setBusy(true);
    const err = await addDealMilestone(dealId, name, due);
    setBusy(false);
    if (!err) await reload();
    return err;
  }, [dealId, reload]);
  const toggle = useCallback(async (id: string) => {
    const err = await toggleDealMilestone(id);
    if (!err) await reload();
    return err;
  }, [reload]);
  return { rows, loading, busy, add, toggle };
}
