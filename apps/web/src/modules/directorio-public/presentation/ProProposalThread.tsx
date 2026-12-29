import { useEffect, useState } from "react";
import { currentLang } from "@shared/seo/lang";
import { getMyProposalId } from "@shared/directorio/proposal-thread.repository";
import { ProposalThread } from "./ProposalThread";

// DIR-R11 · Lado pro: resuelve el proposal_id del pro para la solicitud y monta el hilo.
export function ProProposalThread({ requestId, counterpart }: { requestId: string; counterpart: string }) {
  const lang = currentLang() === "en" ? "en" : "es";
  const [pid, setPid] = useState<string | null>(null);
  useEffect(() => { void getMyProposalId(requestId).then(setPid); }, [requestId]);
  if (!pid) return null;
  return <ProposalThread lang={lang} proposalId={pid} counterpart={counterpart} />;
}
