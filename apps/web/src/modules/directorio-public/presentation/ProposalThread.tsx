import { useState } from "react";
import { Send } from "lucide-react";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { useProposalThread } from "./useProposalThread.hook";

// DIR-R11 · Hilo de la propuesta (reusable tenant↔pro): burbujas (mías a la derecha) + input de envío.
// Reusa el copy de mensajería de la sala (me/msgEmpty/msgPlaceholder/msgSend/loading).
export function ProposalThread({ lang, proposalId, counterpart }: { lang: RoomLang; proposalId: string; counterpart: string }) {
  const c = DIR_ROOM_COPY[lang];
  const { rows, loading, sending, send } = useProposalThread(proposalId);
  const [text, setText] = useState("");
  const submit = () => { const b = text.trim(); if (!b) return; void send(b).then((e) => { if (!e) setText(""); }); };
  return (
    <div className="mt-3 rounded-lg border border-border bg-background p-3">
      <div className="max-h-56 space-y-2 overflow-y-auto">
        {loading ? <p className="text-sm text-muted-foreground">{c.loading}</p>
          : rows.length === 0 ? <p className="text-sm text-muted-foreground">{c.msgEmpty}</p>
          : rows.map((m) => (
            <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-3 py-1.5 text-sm ${m.mine ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                <p className="text-[11px] font-bold opacity-70">{m.mine ? c.me : counterpart}</p>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
              </div>
            </div>
          ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-2 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={c.msgPlaceholder}
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground" />
        <button type="submit" disabled={sending || !text.trim()} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-50">
          <Send className="h-4 w-4" />{c.msgSend}
        </button>
      </form>
    </div>
  );
}
