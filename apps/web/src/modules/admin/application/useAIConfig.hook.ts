import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// Config de IA del tenant (BYOK). Todo vía RPCs definer: la key se cifra en Vault y NUNCA sale (solo hint).
export interface AIConfig {
  configured: boolean; aiEnabled: boolean; provider: string; model: string | null;
  keyHint: string | null; lastValidatedAt: string | null; validationError: string | null;
}
type SaveRes = { saved?: boolean; error?: string } | null;
export type PingRes = { ok?: boolean; status?: number; error?: string } | null;

export function useAIConfig() {
  const [config, setConfig] = useState<AIConfig | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const { data } = await supabase.rpc("get_ai_config_status");
    const d = (data ?? { configured: false }) as Record<string, unknown>;
    setConfig({
      configured: !!d.configured, aiEnabled: !!d.ai_enabled, provider: String(d.provider ?? "anthropic"),
      model: (d.model as string) ?? null, keyHint: (d.key_hint as string) ?? null,
      lastValidatedAt: (d.last_validated_at as string) ?? null, validationError: (d.validation_error as string) ?? null,
    });
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const save = useCallback(async (key: string, model: string): Promise<string | null> => {
    setBusy(true);
    const { data, error } = await supabase.rpc("save_ai_credentials", { p_api_key: key, p_provider: "anthropic", p_model: model || null });
    setBusy(false);
    const r = data as SaveRes;
    if (error || !r?.saved) return r?.error ?? error?.message ?? "Error";
    await refresh();
    return null;
  }, [refresh]);

  // Cambiar SOLO el modelo (sin re-ingresar la key): mantiene la key cifrada del Vault.
  const saveModel = useCallback(async (model: string): Promise<string | null> => {
    setBusy(true);
    const { data, error } = await supabase.rpc("update_ai_model", { p_model: model });
    setBusy(false);
    const r = data as SaveRes;
    if (error || !r?.saved) return r?.error ?? error?.message ?? "Error";
    await refresh();
    return null;
  }, [refresh]);

  const clear = useCallback(async (): Promise<void> => {
    setBusy(true); await supabase.rpc("clear_ai_credentials"); setBusy(false); await refresh();
  }, [refresh]);

  const ping = useCallback(async (): Promise<PingRes> => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "ping" } });
    setBusy(false);
    if (error) return { ok: false, error: error.message };
    return data as PingRes;
  }, []);

  return { config, busy, save, saveModel, clear, ping };
}
