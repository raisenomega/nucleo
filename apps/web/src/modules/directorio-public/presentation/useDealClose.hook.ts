// DIR-4f · Entrega/cierre del deal + reseña. Carga la reseña y expone las 3 acciones.
// onChanged = recargar el deal (cambia stage); submitReview recarga la reseña local.
import { useCallback, useEffect, useState } from "react";
import { markDealDelivered, confirmDealCompleted, submitDealReview, getDealReview } from "@shared/directorio/directorio.close.repository";
import type { DealReview } from "@shared/directorio/deal.types";

export function useDealClose(dealId: string, onChanged: () => void) {
  const [review, setReview] = useState<DealReview | null>(null);
  const [busy, setBusy] = useState(false);
  const loadReview = useCallback(() => getDealReview(dealId).then(setReview).catch(() => {}), [dealId]);
  useEffect(() => { void loadReview(); }, [loadReview]);
  const run = useCallback(async (fn: () => Promise<string | null>) => {
    setBusy(true);
    const err = await fn();
    setBusy(false);
    if (!err) onChanged();
    return err;
  }, [onChanged]);
  const deliver = useCallback(() => run(() => markDealDelivered(dealId)), [run, dealId]);
  const confirm = useCallback(() => run(() => confirmDealCompleted(dealId)), [run, dealId]);
  const review_ = useCallback(async (rating: number, comment: string) => {
    setBusy(true);
    const err = await submitDealReview(dealId, rating, comment);
    setBusy(false);
    if (!err) await loadReview();
    return err;
  }, [dealId, loadReview]);
  return { review, busy, deliver, confirm, submitReview: review_ };
}
