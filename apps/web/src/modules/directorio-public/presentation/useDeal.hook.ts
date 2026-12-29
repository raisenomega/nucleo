// DIR-4b · Trae un deal por id (RPC get_deal, gateada a las partes). null = no existe / no autorizado.
// reload (DIR-4f) = refresca tras un cambio de etapa (entrega/cierre).
import { useCallback, useEffect, useState } from "react";
import { getDeal } from "@shared/directorio/directorio.room.repository";
import type { DealDetail } from "@shared/directorio/deal.types";

export function useDeal(dealId: string) {
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(() => {
    setLoading(true);
    return getDeal(dealId).then(setDeal).finally(() => setLoading(false));
  }, [dealId]);
  useEffect(() => { void reload(); }, [reload]);
  return { deal, loading, reload };
}
