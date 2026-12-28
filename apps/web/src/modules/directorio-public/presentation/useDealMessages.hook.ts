// DIR-4c · Mensajes de un deal: carga, reload tras enviar, estado de envío.
import { useCallback, useEffect, useState } from "react";
import { listDealMessages, sendDealMessage } from "@shared/directorio/directorio.messages.repository";
import type { DealMessage } from "@shared/directorio/professional.types";

export function useDealMessages(dealId: string) {
  const [rows, setRows] = useState<DealMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const reload = useCallback(
    () => listDealMessages(dealId).then(setRows).catch(() => {}).finally(() => setLoading(false)),
    [dealId],
  );
  useEffect(() => { void reload(); }, [reload]);
  const send = useCallback(async (body: string) => {
    setSending(true);
    const err = await sendDealMessage(dealId, body);
    setSending(false);
    if (!err) await reload();
    return err;
  }, [dealId, reload]);
  return { rows, loading, sending, send };
}
