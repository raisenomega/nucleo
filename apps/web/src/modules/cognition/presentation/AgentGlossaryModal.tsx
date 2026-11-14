import { useState } from "react";
import { X, Copy, Check, CornerDownLeft } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { GLOSSARY } from "@cognition/data/agent-glossary";
import { AgentFormatList } from "@cognition/presentation/AgentFormatList";

type Tab = "all" | "basic" | "advanced" | "premium" | "formats";

// Modal grande centrado (desde el "+"): preguntas sugeridas del agente, filtrables por chip (idioma por locale).
// Clic en la pregunta → la mete en el input (menos fricción); el icono copia. El chip "Formatos" lista las
// burbujas de salida (gráfica, reporte, mapa…) con su leyenda; en agentes de análisis el clic fija el formato.
export function AgentGlossaryModal({ code, name, capable, onPick, onPickMode, onClose }: {
  code: string; name: string; capable: boolean; onPick: (q: string) => void; onPickMode: (kind: string) => void; onClose: () => void;
}) {
  const { t, locale } = useI18n();
  const g = GLOSSARY[locale]?.[code];
  const [tab, setTab] = useState<Tab>("all");
  const [copied, setCopied] = useState<string | null>(null);
  if (!g) return null;
  const items = tab === "basic" ? g.basic : tab === "advanced" ? g.advanced : tab === "premium" ? g.premium : [...g.basic, ...g.advanced, ...g.premium];
  const copy = (q: string) => {
    try { void navigator.clipboard.writeText(q); setCopied(q); setTimeout(() => setCopied((c) => (c === q ? null : c)), 1200); } catch { /* sin portapapeles */ }
  };
  const chip = (v: Tab, label: string) => (
    <button type="button" onClick={() => setTab(v)}
      className={`rounded-full px-3 py-1 text-xs font-bold ${tab === v ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:bg-secondary"}`}>{label}</button>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-background shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border p-4">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">{t("agGlossaryTitle", { name })}</h2>
            <p className="text-xs text-muted-foreground">{t(tab === "formats" ? "agFormatsHint" : "agGlossaryHint")}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
          {chip("all", t("agAll"))}{chip("basic", t("agRoutine"))}{chip("advanced", t("agAdvanced"))}{chip("premium", t("agPremium"))}{chip("formats", t("agFormats"))}
        </div>
        {tab === "formats"
          ? <div className="no-scrollbar flex-1 overflow-y-auto"><AgentFormatList capable={capable} onPick={onPickMode} /></div>
          : <ul className="no-scrollbar flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((q) => (
            <li key={q} className="group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary">
              <button type="button" onClick={() => onPick(q)} className="flex-1 text-left text-sm text-foreground">{q}</button>
              <button type="button" onClick={() => copy(q)} title={t("agCopy")} className="shrink-0 rounded p-1 text-muted-foreground hover:text-primary">
                {copied === q ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => onPick(q)} title={t("agUseInChat")} className="shrink-0 rounded p-1 text-muted-foreground hover:text-primary"><CornerDownLeft className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>}
      </div>
    </div>
  );
}
