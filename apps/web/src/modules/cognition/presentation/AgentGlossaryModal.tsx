import { useState } from "react";
import { X, Copy, Check, CornerDownLeft } from "lucide-react";
import { GLOSSARY } from "@cognition/data/agent-glossary";

type Tab = "all" | "basic" | "advanced";

// Modal grande centrado (desde el "+"): preguntas sugeridas del agente, filtrables por chip.
// Clic en la pregunta → la mete en el input (menos fricción); el icono copia al portapapeles.
export function AgentGlossaryModal({ code, name, onPick, onClose }: {
  code: string; name: string; onPick: (q: string) => void; onClose: () => void;
}) {
  const g = GLOSSARY[code];
  const [tab, setTab] = useState<Tab>("all");
  const [copied, setCopied] = useState<string | null>(null);
  if (!g) return null;
  const items = tab === "basic" ? g.basic : tab === "advanced" ? g.advanced : [...g.basic, ...g.advanced];
  const copy = (q: string) => {
    try { void navigator.clipboard.writeText(q); setCopied(q); setTimeout(() => setCopied((c) => (c === q ? null : c)), 1200); } catch { /* sin portapapeles */ }
  };
  const chip = (t: Tab, label: string) => (
    <button type="button" onClick={() => setTab(t)}
      className={`rounded-full px-3 py-1 text-xs font-bold ${tab === t ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-secondary"}`}>{label}</button>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-background shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border p-4">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">Preguntas para {name}</h2>
            <p className="text-xs text-muted-foreground">Clic en una pregunta para usarla en el chat, o copiá con el icono.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex gap-2 border-b border-border px-4 py-3">
          {chip("all", "Todas")}{chip("basic", "Rutina")}{chip("advanced", "Avanzadas")}
        </div>
        <ul className="no-scrollbar flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((q) => (
            <li key={q} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary">
              <button type="button" onClick={() => onPick(q)} className="flex-1 text-left text-sm text-foreground">{q}</button>
              <button type="button" onClick={() => copy(q)} title="Copiar" className="shrink-0 rounded p-1 text-muted-foreground hover:text-primary">
                {copied === q ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => onPick(q)} title="Usar en el chat" className="shrink-0 rounded p-1 text-muted-foreground hover:text-primary"><CornerDownLeft className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
