// DIR-R11 · Mensajes de una propuesta: carga, reload tras enviar, estado de envío.
import { useCallback, useEffect, useState } from "react";
import { listProposalMessages, sendProposalMessage, type ProposalMessage } from "@shared/directorio/proposal-thread.repository";

export function useProposalThread(proposalId: string) {
  const [rows, setRows] = useState<ProposalMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const reload = useCallback(
    () => listProposalMessages(proposalId).then(setRows).catch(() => {}).finally(() => setLoading(false)),
    [proposalId],
  );
  useEffect(() => { void reload(); }, [reload]);
  const send = useCallback(async (body: string) => {
    setSending(true);
    const err = await sendProposalMessage(proposalId, body);
    setSending(false);
    if (!err) await reload();
    return err;
  }, [proposalId, reload]);
  return { rows, loading, sending, send };
}
