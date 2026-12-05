import { useState } from "react";
import { Bot, Check, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useAIConfig, type PingRes } from "@admin/application/useAIConfig.hook";
import { AIConfigForm } from "@admin/presentation/AIConfigForm";

// Config → Agentes IA / Claude (BYOK). Cada tenant trae su propia key → su consumo se cobra a su cuenta.
export function AIConfigPanel() {
  const { locale } = useI18n();
  const es = locale !== "en";
  const { config, busy, save, saveModel, clear, ping } = useAIConfig();
  const [editing, setEditing] = useState(false);
  const [pingRes, setPingRes] = useState<PingRes>(null);

  const onSave = async (key: string, model: string): Promise<string | null> => {
    const e = key ? await save(key, model) : await saveModel(model);  // sin key = cambia solo el modelo (mantiene la del Vault)
    if (e) return e;
    setEditing(false);
    return null;
  };
  const onPing = async () => { setPingRes(null); setPingRes(await ping()); };

  if (!config) return <p className="text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>;
  const intro = es
    ? "Conecta tu propia API key de Claude (Anthropic) para activar los Agentes IA. El consumo se cobra a TU cuenta de Anthropic; cada negocio trae su key."
    : "Connect your own Claude (Anthropic) API key to enable the AI Agents. Usage is billed to YOUR Anthropic account; each business brings its key.";

  if (!config.configured || editing) return (
    <div className="space-y-4">
      <div className="flex items-center gap-2"><span className="flex items-center gap-2 font-display font-bold text-foreground"><Bot className="h-5 w-5 text-accent" />{es ? "Agentes IA · Claude" : "AI Agents · Claude"}</span></div>
      <p className="max-w-md text-sm text-muted-foreground">{intro}</p>
      <AIConfigForm initialModel={config.model} canKeepKey={config.configured} busy={busy} onSave={onSave} onCancel={editing ? () => setEditing(false) : undefined} />
    </div>
  );

  const modelLabel = (config.model ?? "").replace("claude-", "Claude ").replace(/-/g, " ");
  return (
    <div className="max-w-md space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-2 font-display font-bold text-foreground"><Bot className="h-5 w-5 text-accent" />{es ? "Agentes IA · Claude" : "AI Agents · Claude"}</span>
        <span className={`rounded border border-current px-1.5 py-0.5 text-xs font-bold ${config.aiEnabled ? "text-green-600" : "text-orange-600"}`}>
          {config.aiEnabled ? (es ? "Conectado" : "Connected") : (es ? "Sin validar" : "Not validated")}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{es ? "Key" : "Key"}: <span className="font-mono">{config.keyHint ?? "—"}</span> · {es ? "Modelo" : "Model"}: <span className="font-mono">{modelLabel || "—"}</span></p>
      {config.validationError && <p className="text-sm text-destructive">{config.validationError}</p>}
      {pingRes && <p className={`flex items-center gap-1.5 text-sm ${pingRes.ok ? "text-green-600" : "text-destructive"}`}>
        {pingRes.ok ? <Check className="h-4 w-4 shrink-0" /> : <X className="h-4 w-4 shrink-0" />}
        {pingRes.ok ? (es ? "Conexión OK — tu key funciona." : "Connection OK — your key works.")
          : (es ? `Falló (${pingRes.status ?? pingRes.error ?? ""}). Revisa la key y el crédito en Anthropic.` : `Failed (${pingRes.status ?? pingRes.error ?? ""}). Check the key and credit in Anthropic.`)}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void onPing()} className="rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold disabled:opacity-50">{es ? "Probar conexión" : "Test connection"}</button>
        <button type="button" onClick={() => setEditing(true)} className="rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold">{es ? "Cambiar key / modelo" : "Change key / model"}</button>
        <button type="button" disabled={busy} onClick={() => void clear()} className="rounded-lg bg-destructive px-3 py-1.5 text-sm font-bold text-white disabled:opacity-50">{es ? "Desconectar" : "Disconnect"}</button>
      </div>
      <p className="text-xs text-muted-foreground">{es ? "La key se guarda cifrada y nunca se muestra de vuelta. Pagas tu propio consumo por token a Anthropic." : "The key is stored encrypted and never shown back. You pay your own per-token usage to Anthropic."}</p>
    </div>
  );
}
