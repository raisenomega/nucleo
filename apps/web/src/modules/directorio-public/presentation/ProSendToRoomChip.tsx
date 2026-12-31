import { useState } from "react";
import { Handshake } from "lucide-react";
import { sendToDealRoom } from "@shared/directorio/directorio.deals.repository";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-4e·R1 · Chip "Enviar a Deal Room" en una propuesta ya enviada: el pro crea el deal manualmente
// (pro-initiated) desde esa propuesta. El RPC es idempotente; al éxito el chip queda sellado "En Deal Room".
export function ProSendToRoomChip({ proposalId, c }: { proposalId: string; c: ProPortalCopy }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState(false);
  const onSend = () => {
    setState("busy");
    setErr(false);
    void sendToDealRoom(proposalId).then((e) => {
      if (e) { setErr(true); setState("idle"); } else { setState("done"); }
    });
  };
  if (state === "done") {
    return <span className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{c.sendToRoomDone}</span>;
  }
  return (
    <>
      <button type="button" onClick={onSend} disabled={state === "busy"}
        className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50">
        <Handshake className="h-3.5 w-3.5" />{state === "busy" ? c.sendToRoomBusy : c.sendToRoom}
      </button>
      {err ? <span className="text-xs text-destructive">{c.sendToRoomErr}</span> : null}
    </>
  );
}
