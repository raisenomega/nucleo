import { useCallback, useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export interface PlatformStripeConfig {
  configured: boolean; stripeEnabled?: boolean; publishableKey?: string | null; accountId?: string | null;
  testMode?: boolean; lastValidatedAt?: string | null; validationError?: string | null;
  hasSecret?: boolean; hasWebhook?: boolean;
}
type SaveRes = { saved?: boolean; error?: string } | null;
type ValRes = { valid?: boolean; error?: string; account_id?: string } | null;

// Conector Stripe de PLATAFORMA (R5.1a). Cuenta Stripe de dev@nucleo que cobra a los tenants.
// Todo vía RPCs definer (superadmin); el secret nunca sale del Vault.
export function usePlatformStripeConfig() {
  const [config, setConfig] = useState<PlatformStripeConfig | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    const { data } = await supabase.rpc("get_platform_stripe_config");
    setConfig((data ?? { configured: false }) as PlatformStripeConfig);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const save = useCallback(async (pk: string, sk: string, wh: string): Promise<string | null> => {
    setBusy(true);
    const { data, error } = await supabase.rpc("save_platform_stripe_credentials", { p_publishable_key: pk, p_secret_key: sk, p_webhook_secret: wh || null });
    setBusy(false);
    const r = data as SaveRes;
    if (error || !r?.saved) return r?.error ?? error?.message ?? "Error";
    await refresh();
    return null;
  }, [refresh]);

  const validate = useCallback(async (): Promise<ValRes> => {
    setBusy(true);
    const { data } = await supabase.rpc("validate_platform_stripe_credentials");
    setBusy(false);
    await refresh();
    return data as ValRes;
  }, [refresh]);

  return { config, busy, save, validate };
}
