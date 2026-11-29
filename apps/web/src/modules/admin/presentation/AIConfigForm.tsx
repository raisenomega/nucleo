import { useState } from "react";
import { useI18n } from "@shared/i18n";

const MODELS = [
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 — equilibrio (recomendado)" },
  { id: "claude-opus-5-5", label: "Claude Opus 5.5 — máxima capacidad" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 — rápido y económico" },
];

// Formulario BYOK: pega la API key de Anthropic + escoge modelo. onSave devuelve mensaje de error o null.
export function AIConfigForm({ initialModel, canKeepKey, busy, onSave, onCancel }: {
  initialModel?: string | null; canKeepKey?: boolean; busy: boolean; onSave: (key: string, model: string) => Promise<string | null>; onCancel?: () => void;
}) {
  const { locale } = useI18n();
  const es = locale !== "en";
  const [key, setKey] = useState("");
  const [model, setModel] = useState(initialModel ?? "claude-sonnet-5-5");
  const [err, setErr] = useState("");
  const inp = "w-full rounded-lg border border-border bg-background p-2 font-mono text-sm";
  const modelChanged = model !== (initialModel ?? "claude-sonnet-5-5");
  // Con una key ya configurada, se puede guardar SOLO el cambio de modelo (key vacía = mantener la actual).
  const canSave = !busy && (key.trim() !== "" || (!!canKeepKey && modelChanged));
  const submit = async () => { setErr(""); const e = await onSave(key.trim(), model); if (e) setErr(e); };
  return (
    <div className="max-w-md space-y-3">
      <div>
        <label className="mb-1 block text-xs font-bold text-muted-foreground">{es ? "API key de Claude (Anthropic)" : "Claude (Anthropic) API key"}</label>
        <input value={key} onChange={(e) => setKey(e.target.value)} type="password" placeholder="sk-ant-api03-..." className={inp} />
        <p className="mt-1 text-xs text-muted-foreground">{canKeepKey
          ? (es ? "Dejá este campo VACÍO para mantener tu key actual y cambiar solo el modelo. O pegá una nueva para reemplazarla." : "Leave this EMPTY to keep your current key and change only the model. Or paste a new one to replace it.")
          : (es ? "La obtienes en console.anthropic.com → API Keys. Se guarda cifrada y nunca se muestra de vuelta." : "Get it at console.anthropic.com → API Keys. Stored encrypted, never shown back.")}</p>
      </div>
      <div>
        <label className="mb-1 block text-xs font-bold text-muted-foreground">{es ? "Modelo" : "Model"}</label>
        <select value={model} onChange={(e) => setModel(e.target.value)} className="w-full rounded-lg border border-border bg-background p-2 text-sm">
          {MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </select>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="flex gap-2">
        <button type="button" disabled={!canSave} onClick={() => void submit()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">{es ? "Guardar" : "Save"}</button>
        {onCancel && <button type="button" onClick={onCancel} className="rounded-lg bg-secondary px-4 py-2 text-sm font-bold">{es ? "Cancelar" : "Cancel"}</button>}
      </div>
    </div>
  );
}
