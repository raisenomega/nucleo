import { useRef, useState } from "react";
import { X } from "lucide-react";
import { AgentPlusMenu } from "@cognition/presentation/AgentPlusMenu";

// Input multilínea + botón "+" (nuevo chat / adjuntar documento). Documentos de texto se incluyen
// en el mensaje; PDF/imagen se adjuntan pero el agente aún no los procesa (vision = futuro).
export function AgentComposer({ busy, onSend, onNewChat }: { busy: boolean; onSend: (t: string) => void; onNewChat: () => void }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const fi = useRef<HTMLInputElement>(null);
  const grow = () => { const el = ta.current; if (el) { el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 200)}px`; } };
  async function submit() {
    let payload = text.trim();
    if (file) {
      const isText = /\.(md|txt|csv|json)$/i.test(file.name) || file.type.startsWith("text/");
      payload += isText ? `\n\n[Documento: ${file.name}]\n${(await file.text()).slice(0, 20000)}`
        : `\n\n[Documento adjunto: ${file.name} — el agente aún no procesa PDF/imágenes.]`;
      setFile(null);
    }
    if (payload.trim() === "") return;
    setText(""); if (ta.current) ta.current.style.height = "auto"; onSend(payload);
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
        <input ref={fi} type="file" accept=".pdf,.doc,.docx,.md,.txt,.csv,image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
    </div>
  );
}
