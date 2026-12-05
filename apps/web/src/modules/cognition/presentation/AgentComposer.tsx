import { useRef, useState } from "react";
import type { AgentDoc } from "@cognition/domain/agent-chat.types";
import { useI18n } from "@shared/i18n";
import { AgentPlusMenu } from "@cognition/presentation/AgentPlusMenu";
import { AgentAttachChip } from "@cognition/presentation/AgentAttachChip";
import { AgentComposerChips } from "@cognition/presentation/AgentComposerChips";
import { AgentReportChips } from "@cognition/presentation/AgentReportChips";
import type { ReportPreset } from "@cognition/domain/agent-report-preset";
import { AgentGlossaryModal } from "@cognition/presentation/AgentGlossaryModal";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const toBase64 = (f: File) => new Promise<string>((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(",")[1] ?? "");
  r.onerror = () => rej(new Error("read"));
  r.readAsDataURL(f);
});
type Attached = { name: string; kind: "pdf" | "text"; data: string; text: string };

// Input multilínea + "+" (adjuntar) + chips (formato/Websearch/Informe). mode = text|chart|…; search = web.
export function AgentComposer({ busy, onSend, onReport, onNewChat, artifactCapable, searchCapable, agentCode, agentName }: {
  busy: boolean; onSend: (t: string, doc?: AgentDoc, mode?: string, search?: boolean) => void; onReport?: (preset: ReportPreset) => void; onNewChat: () => void; artifactCapable: boolean; searchCapable: boolean; agentCode: string; agentName: string;
}) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [glossary, setGlossary] = useState(false);
  const [att, setAtt] = useState<Attached | null>(null);
  const [loading, setLoading] = useState(false); const [err, setErr] = useState("");
  const [mode, setMode] = useState("text"); const [search, setSearch] = useState(false); const [rep, setRep] = useState<ReportPreset | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const fi = useRef<HTMLInputElement>(null);
  const grow = () => { const el = ta.current; if (el) { el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 200)}px`; } };
  async function pick(f: File | null) {
    setErr(""); setAtt(null); if (!f) return;
    if (f.size > MAX_BYTES) { setErr(`"${f.name}" supera 5 MB.`); return; }
    setLoading(true);
    try {
      if (/\.pdf$/i.test(f.name)) setAtt({ name: f.name, kind: "pdf", data: await toBase64(f), text: "" });
      else setAtt({ name: f.name, kind: "text", data: "", text: (await f.text()).slice(0, 20000) });
    } catch { setErr(`No pude leer "${f.name}".`); }
    setLoading(false);
  }
  function submit() {
    if (loading) return;
    if (rep && onReport) { const p = rep; setRep(null); setText(""); if (ta.current) ta.current.style.height = "auto"; onReport(p); return; }
    let payload = text.trim();
    let doc: AgentDoc | undefined;
    if (att?.kind === "pdf") { doc = { name: att.name, mediaType: "application/pdf", data: att.data }; payload += `\n\n[Documento adjunto: ${att.name}]`; }
    else if (att) payload += `\n\n[Documento: ${att.name}]\n${att.text}`;
    if (payload.trim() === "") return;
    setAtt(null); setText(""); if (ta.current) ta.current.style.height = "auto"; onSend(payload, doc, mode, search);
  }
  return (
    <div className="shrink-0 px-4 py-3">
      <div className="mx-auto w-full max-w-3xl">
        <AgentComposerChips artifact={artifactCapable} search={searchCapable} mode={mode} searchOn={search} onMode={setMode} onSearch={() => setSearch((s) => !s)}
          report={onReport ? <AgentReportChips onPick={(p) => { setText(`Quiero el ${p.label.toLowerCase()} de mi negocio`); setRep(p); setTimeout(() => ta.current?.focus(), 0); }} /> : undefined} />
        <AgentAttachChip name={att?.name ?? null} loading={loading} error={err} onClear={() => setAtt(null)} />
        <div className="flex items-end gap-2 rounded-lg border border-border bg-background px-2 py-1.5">
          <AgentPlusMenu onNewChat={onNewChat} onAttach={() => fi.current?.click()} onGlossary={() => setGlossary(true)} />
          <textarea ref={ta} value={text} rows={1} placeholder={t("agPlaceholder")}
            onChange={(e) => { setText(e.target.value); grow(); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
            className="max-h-52 flex-1 resize-none bg-transparent px-1 py-1 text-sm text-foreground outline-none" />
          <button type="button" onClick={submit} disabled={busy || loading} className="shrink-0 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("agSend")}</button>
        </div>
        <input ref={fi} type="file" accept=".pdf,.md,.txt,.csv" className="hidden" onChange={(e) => { void pick(e.target.files?.[0] ?? null); if (fi.current) fi.current.value = ""; }} />
      </div>
      {glossary && <AgentGlossaryModal code={agentCode} name={agentName} capable={artifactCapable}
        onPick={(q) => { setText(q); setGlossary(false); setTimeout(() => { ta.current?.focus(); grow(); }, 0); }}
        onPickMode={(k) => { setMode(k); setGlossary(false); setTimeout(() => ta.current?.focus(), 0); }}
        onClose={() => setGlossary(false)} />}
    </div>
  );
}
