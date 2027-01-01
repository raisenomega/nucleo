import { useCallback, useEffect, useState } from "react";
import { currentLang } from "@shared/seo/lang";
import { getMyProposalId, unreadProposalMessages } from "@shared/directorio/proposal-thread.repository";
import { getProProposalQuote } from "@shared/directorio/directorio.pro-quote-get";
import { ProposalThread } from "./ProposalThread";
import { ProSendToRoomChip } from "./ProSendToRoomChip";
import { ProQuoteChip } from "./ProQuoteChip";
import type { ProQuote } from "@shared/directorio/pro-billing.types";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R16 · Lado pro: fila de una propuesta ya enviada. Resuelve el proposalId, muestra el estado, el botón Responder
// con aviso honesto "N Mensaje" cuando el tenant respondió después de mi último mensaje, y el hilo inline. Espeja a TenantProposalItem.
export function ProProposalRow({ requestId, counterpart, status, c }: { requestId: string; counterpart: string; status: string; c: ProPortalCopy }) {
  const lang = currentLang() === "en" ? "en" : "es";
  const [pid, setPid] = useState<string | null>(null);
  const [chat, setChat] = useState(false);
  const [unread, setUnread] = useState(0);
  const [quote, setQuote] = useState<ProQuote | null>(null);
  const loadQuote = useCallback((id: string) => { void getProProposalQuote(id).then(setQuote).catch(() => setQuote(null)); }, []);
  useEffect(() => { void getMyProposalId(requestId).then(setPid); }, [requestId]);
  useEffect(() => { if (pid) { void unreadProposalMessages(pid).then(setUnread); loadQuote(pid); } }, [pid, loadQuote]);
  const toggleChat = () => { setChat((v) => !v); setUnread(0); };
  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-muted-foreground">{c.status[status] ?? status}</span>
        <button type="button" onClick={toggleChat} className="rounded-lg border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary">{c.chat}</button>
        {unread > 0 ? <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary">{unread} {unread === 1 ? c.msgOne : c.msgMany}</span> : null}
        {pid && (quote || status === "proposed")
          ? <ProQuoteChip proposalId={pid} clientName={counterpart} quote={quote} c={c} onChanged={() => loadQuote(pid)} /> : null}
        {status === "proposed" && pid ? <ProSendToRoomChip proposalId={pid} c={c} /> : null}
      </div>
      {chat && pid ? <ProposalThread lang={lang} proposalId={pid} counterpart={counterpart} /> : null}
    </div>
  );
}
