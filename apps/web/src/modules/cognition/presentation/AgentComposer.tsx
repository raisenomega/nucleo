import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { AgentDoc } from "@cognition/domain/agent-chat.types";
import { AgentPlusMenu } from "@cognition/presentation/AgentPlusMenu";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const toBase64 = (f: File) => new Promise<string>((res) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(",")[1] ?? "");
  r.readAsDataURL(f);
});

// Input multilínea + "+" (nuevo chat / adjuntar documento). Texto (.md/.txt/.csv) va inline;
// el PDF se envía como documento base64 para que el agente lo lea (Claude document block).
export function AgentComposer({ busy, onSend, onNewChat }: { busy: boolean; onSend: (t: string, doc?: AgentDoc) => void; onNewChat: () => void }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const fi = useRef<HTMLInputElement>(null);
  const grow = () => { const el = ta.current; if (el) { el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 200)}px`; } };
  const pick = (f: File | null) => { if (f && f.size > MAX_BYTES) { window.alert("El documento supera 5 MB."); return; } setFile(f); };
  async function submit() {
    let payload = text.trim();
    let doc: AgentDoc | undefined;
    if (file) {
      if (/\.pdf$/i.test(file.name)) { doc = { name: file.name, mediaType: "application/pdf", data: await toBase64(file) }; payload += `\n\n[Documento adjunto: ${file.name}]`; }
      else payload += `\n\n[Documento: ${file.name}]\n${(await file.text()).slice(0, 20000)}`;
      setFile(null);
    }
    if (payload.trim() === "") return;
    setText(""); if (ta.current) ta.current.style.height = "auto"; onSend(payload, doc);
  }
  return (
    <div className="shrink-0 px-4 py-3">
      <div className="mx-auto w-full max-w-3xl">
        {file && <div className="mb-2 flex items-center gap-1 text-xs text-muted-foreground"><span className="truncate rounded border border-border px-2 py-0.5">{file.name}</span><button type="button" onClick={() => setFile(null)}><X className="h-3 w-3" /></button></div>}
        <div className="flex items-end gap-2">
          <AgentPlusMenu onNewChat={onNewChat} onAttach={() => fi.current?.click()} />
          <textarea ref={ta} value={text} rows={1}
            onChange={(e) => { setText(e.target.value); grow(); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(); } }}
            placeholder="Escribí tu mensaje… (Shift+Enter para salto)"
            className="max-h-52 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
          <button type="button" onClick={() => void submit()} disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">Enviar</button>
        </div>
        <input ref={fi} type="file" accept=".pdf,.md,.txt,.csv" className="hidden" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
      </div>
    </div>
  );
}
