// DIR-4c · Mensajes de un deal: carga, reload tras enviar, estado de envío.
import { useCallback, useEffect, useState } from "react";
import { listDealMessages, sendDealMessage } from "@shared/directorio/directorio.messages.repository";
import { uploadDealAttachment, sendDealAttachment } from "@shared/directorio/directorio-deal-attachments";
import type { DealMessage } from "@shared/directorio/deal.types";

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
  const [attaching, setAttaching] = useState(false);
  const attach = useCallback(async (file: File): Promise<string | null> => {
    setAttaching(true);
    const up = await uploadDealAttachment(dealId, file);
    if ("error" in up) { setAttaching(false); return up.error; }
    const err = await sendDealAttachment(dealId, "", up.path, up.name);
    setAttaching(false);
    if (!err) await reload();
    return err;
  }, [dealId, reload]);
  return { rows, loading, sending, attaching, send, attach };
}
