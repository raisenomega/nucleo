// DIR-4b · Trae un deal por id (RPC get_deal, gateada a las partes). null = no existe / no autorizado.
import { useEffect, useState } from "react";
import { getDeal } from "@shared/directorio/directorio.room.repository";
import type { DealDetail } from "@shared/directorio/professional.types";

export function useDeal(dealId: string) {
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    void getDeal(dealId).then(setDeal).finally(() => setLoading(false));
  }, [dealId]);
  return { deal, loading };
}
