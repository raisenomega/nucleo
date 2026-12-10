import { useRef, useState } from "react";
import { FileText, Paperclip, Send, UserCircle, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { readChatImage, type ChatImage, type ChatMsg } from "@web-agent/public/webAgentChat.api";
import { QuoteDownloadButton } from "@web-agent/public/QuoteDownloadButton";

type Props = { name: string; avatarUrl: string | null; messages: ChatMsg[]; busy: boolean; onSend: (t: string, img?: ChatImage) => void };

const MAX = 5 * 1024 * 1024; // 5 MB

// Cuerpo del chat: identidad, mensajes (con fotos del cliente) e input con clip para adjuntar UNA foto.
export function WebAgentPanel({ name, avatarUrl, messages, busy, onSend }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const [img, setImg] = useState<ChatImage | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pick = async (f: File | undefined) => {
    setErr(null);
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr(t("webAgentChatImgType")); return; }
    if (f.size > MAX) { setErr(t("webAgentChatImgTooLarge")); return; }
    try { setImg(await readChatImage(f)); } catch { setErr(t("webAgentChatError")); }
  };
  const submit = () => { if ((!draft.trim() && !img) || busy) return; onSend(draft.trim(), img ?? undefined); setDraft(""); setImg(null); };
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border p-4">
        {avatarUrl ? <img src={avatarUrl} alt={name} className="h-9 w-9 rounded-full object-cover" /> : <UserCircle className="h-9 w-9 text-muted-foreground" />}
        <span className="font-body font-bold text-foreground">{name}</span>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && <p className="text-sm text-muted-foreground">{t("webAgentChatGreeting")}</p>}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <span className={`max-w-[85%] space-y-1.5 rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
              {m.img && <img src={m.img} alt="" className="max-h-40 rounded-lg object-cover" />}
              <span className="block whitespace-pre-wrap">{m.content}</span>
              {m.quote && <QuoteDownloadButton quote={m.quote} />}
              {m.approvalUrl && (
                <span className="block space-y-1">
                  <a href={m.approvalUrl} target="_blank" rel="noopener" className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold text-foreground">
                    <FileText className="h-3.5 w-3.5" />{t("webAgentChatViewRespondQuote")}
                  </a>
                  <span className="block text-xs text-muted-foreground">{t("webAgentChatQuoteSentEmail")}</span>
                </span>
              )}
            </span>
          </div>
        ))}
        {busy && <p className="text-sm text-muted-foreground">{t("webAgentChatTyping")}</p>}
      </div>
      {(img || err) && (
        <div className="flex items-center gap-2 border-t border-border px-3 pt-2">
          {img && <img src={img.dataUrl} alt="" className="h-10 w-10 rounded object-cover" />}
          {err ? <span className="text-xs text-destructive">{err}</span> : <span className="flex-1 truncate text-xs text-muted-foreground">{t("webAgentChatPhoto")}</span>}
          {img && <button type="button" onClick={() => setImg(null)} aria-label={t("webAgentChatRemoveImg")} className="rounded p-1 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>}
        </div>
      )}
      <div className="flex items-center gap-2 border-t border-border p-3">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} aria-label={t("webAgentChatAttach")} className="rounded-lg p-2 text-muted-foreground hover:text-foreground disabled:opacity-50"><Paperclip className="h-4 w-4" /></button>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder={t("webAgentChatPlaceholder")} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
        <button type="button" onClick={submit} disabled={busy} aria-label={t("webAgentChatSend")}
          className="rounded-lg bg-primary p-2 text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
