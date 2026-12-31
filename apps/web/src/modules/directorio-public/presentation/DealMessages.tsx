import { useRef, useState } from "react";
import { Send, Paperclip } from "lucide-react";
import { DIR_ROOM_COPY, type RoomLang } from "@directorio-public/data/directorio-room.copy";
import { useDealMessages } from "@directorio-public/presentation/useDealMessages.hook";
import { DealAttachment } from "@directorio-public/presentation/DealAttachment";

// DIR-4c · Mensajería in-house de la sala: burbujas + input. DIR-4e·R2 · clip para adjuntar un archivo a un mensaje.
export function DealMessages({ lang, dealId, counterpart }: { lang: RoomLang; dealId: string; counterpart: string }) {
  const c = DIR_ROOM_COPY[lang];
  const { rows, loading, sending, attaching, send, attach } = useDealMessages(dealId);
  const [text, setText] = useState("");
  const [err, setErr] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const submit = () => {
    const body = text.trim();
    if (!body) return;
    void send(body).then((e) => { if (!e) setText(""); });
  };
  const onFile = (file: File | undefined) => {
    if (!file) return;
    setErr(false);
    void attach(file).then((e) => { if (e) setErr(true); });
  };
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{c.messages}</h2>
      <div className="max-h-80 space-y-2 overflow-y-auto rounded-xl border border-border bg-card p-3">
        {loading ? <p className="text-sm text-muted-foreground">{c.loading}</p>
          : rows.length === 0 ? <p className="text-sm text-muted-foreground">{c.msgEmpty}</p>
          : rows.map((m) => (
            <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${m.mine ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                <p className="text-[11px] font-bold opacity-70">{m.mine ? c.me : counterpart}</p>
                {m.body ? <p className="whitespace-pre-wrap break-words">{m.body}</p> : null}
                {m.attachmentPath && m.attachmentName ? <DealAttachment lang={lang} path={m.attachmentPath} name={m.attachmentName} /> : null}
              </div>
            </div>
          ))}
      </div>
      {err ? <p className="mt-2 text-xs text-destructive">{c.attachFailed}</p> : null}
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-3 flex gap-2">
        <input ref={fileRef} type="file" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={attaching} title={c.attach}
          className="inline-flex shrink-0 items-center rounded-lg border border-border px-3 py-2 text-foreground hover:bg-secondary disabled:opacity-50">
          <Paperclip className="h-4 w-4" />
        </button>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={attaching ? c.attaching : c.msgPlaceholder}
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
        <button type="submit" disabled={sending || !text.trim()} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">
          <Send className="h-4 w-4" />{c.msgSend}
        </button>
      </form>
    </section>
  );
}
